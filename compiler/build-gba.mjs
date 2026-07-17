// build-gba.mjs - build a gbapython (Python) game to a .gba ROM.
//
// Pipeline: Python --(pycretro)--> GBA C, bundled with the gba_api.c runtime,
// then compiled/linked to a .gba by the romdev GBA toolchain (arm-none-eabi-gcc
// + libtonc, all WASM: cc1-arm -> as -> ld -> objcopy). The C->ROM step is
// romdev-platform-gba's public buildGbaC entry - byte-identical to the mdlua/
// gbalua path since it's the same toolchain driver.

import { readFile, writeFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { compile, formatDiagnostics } from "pycretro";
import { alienAssetsHeader, mapStubHeader, mode7StubHeader, sheetAssetsHeader } from "./asset-headers.mjs";
import { pngToSheet } from "./png-tiles.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SDK_DIR = path.resolve(__dirname, "..", "gba-sdk");

// the runtime translation units linked into every ROM (M0 subset: the core
// api + math + text + the pycretro shims; the asset/sound/fx units join in M2).
const RUNTIME_C = ["gba_api.c", "gba_math.c", "gba_text.c", "gba_bg.c", "gba_fx.c",
                   "gba_mode7.c", "gba_win.c", "gba_anim.c", "gba_hw.c", "gba_more.c",
                   "gba_pycretro.c"];  // gba_sound.c added only when audio is used
const RUNTIME_H = ["gba_api.h", "gba_math.h", "gba_pycretro.h", "alien_sprite.h",
                   "gba_sintab.h", "gba_atantab.h", "gba_font.h"];

const rd = (name) => readFile(path.join(SDK_DIR, name), "utf8");

/**
 * Build a Python entry file to a .gba ROM.
 * @param {string} entryPy path to main.py
 * @param {string} outPath path to write the .gba
 * @param {object} [opts]
 */
export async function buildGba(entryPy, outPath, opts = {}) {
  const src = await readFile(entryPy, "utf8");
  const res = compile(src, path.basename(entryPy), { target: "gba" });
  if (!res.ok) {
    const msg = formatDiagnostics(res.diagnostics.filter((d) => d.severity === "error"));
    throw new Error(msg);
  }

  const wantsAudio = /\bgba_music\b|\bgba_sfx\b/.test(res.c);

  const sources = { "main.c": res.c };
  for (const f of RUNTIME_C) sources[f] = await rd(f);
  if (wantsAudio) sources["gba_sound.c"] = await rd("gba_sound.c");
  const headers = {};
  for (const h of RUNTIME_H) headers[h] = await rd(h);

  // per-build feature-flag header (every TU includes gba_api.h -> gba_config.h).
  // GBA_HAVE_SOUND gates the maxmod code in gba_api.c + gba_sound.c.
  headers["gba_config.h"] = `#ifndef GBA_CONFIG_H\n#define GBA_CONFIG_H\n${wantsAudio ? "#define GBA_HAVE_SOUND 1\n" : ""}#endif\n`;
  // Sheet asset: bake the images the program loads (pygame.image.load) into the
  // sprite sheet, in cell order. Concatenate their tiles so gba_spr(cell, ...)
  // indexes them. No images -> the built-in alien fallback.
  const entryDir = path.dirname(path.resolve(entryPy));
  if (res.images && res.images.length) {
    // Pack every loaded PNG into ONE sprite sheet, in cell (load) order. Each
    // 16x16 image is a sprite block (4 tiles = 32 words, block-reordered for
    // OBJ_1D); gba_spr(cell,...) uses cell as the sprite-block index. The first
    // image's palette drives the shared OBJ palbank. Deduped by path so loading
    // the same file twice doesn't double-bake.
    const seen = new Map();
    const words = [];
    let pal = null;
    for (const img of res.images) {
      let w = seen.get(img.path);
      if (!w) {
        const s = pngToSheet(await readFile(path.join(entryDir, img.path)));
        if (!pal) pal = s.pal;
        w = Array.from(s.words);
        seen.set(img.path, w);
      }
      words.push(...w);
    }
    let h = "// pycretro sprite sheet: packed from pygame.image.load() calls\n";
    h += "#ifndef GBA_ASSETS_H\n#define GBA_ASSETS_H\n";
    h += `static const unsigned int sheet_tiles[${words.length}] = {${words.map((x) => x >>> 0).join(",")}};\n`;
    h += `static const unsigned short sheet_pal[16] = {${Array.from(pal).join(",")}};\n`;
    h += "#define GBA_SHEET_TILES sheet_tiles\n#define GBA_SHEET_TILES_WORDS " + words.length + "\n";
    h += "#define GBA_SHEET_PAL sheet_pal\n#define GBA_SHEET_HAS_PAL 1\n#endif\n";
    headers["gba_assets.h"] = h;
  } else {
    headers["gba_assets.h"] = alienAssetsHeader();
  }
  headers["gba_map_asset.h"] = mapStubHeader();
  headers["gba_mode7_asset.h"] = mode7StubHeader();

  // Audio: bake the mixer.music modules (.xm/.mod/.it/.s3m) into a maxmod
  // soundbank; music(n) plays module n. mixer.Sound samples ride the same bank.
  // No music -> the default CC0 chiptune soundbank so music(0) works out of box.
  const binaryIncludes = {};
  let maxmod = false;
  if (wantsAudio) {
    maxmod = true;
    if ((res.music ?? []).length) {
      const { buildSoundbank } = await import("./soundbank.mjs");
      const modules = [];
      for (const m of res.music) modules.push({ name: m.path, bytes: new Uint8Array(await readFile(path.join(entryDir, m.path))) });
      binaryIncludes["soundbank.bin"] = buildSoundbank(modules);
    } else {
      // default CC0 chiptune soundbank so music(0) Just Works
      binaryIncludes["soundbank.bin"] = new Uint8Array(await readFile(path.resolve(__dirname, "..", "assets", "soundbank.bin")));
    }
  }

  const { buildGbaC, parseBuildLog } = await import("romdev-platform-gba");
  const r = await buildGbaC({ sources, headers, binaryIncludes, runtime: "libtonc", maxmod });
  const log = (r.log || "").slice(-4000);
  if (!r.ok || !r.binary) {
    const issues = parseBuildLog?.(r.log || "") ?? [];
    throw new Error(`GBA build failed:\n${log}\n${JSON.stringify(issues, null, 1)}`);
  }
  const abs = path.resolve(outPath);
  await mkdir(path.dirname(abs), { recursive: true });
  await writeFile(abs, r.binary);
  return { outPath: abs, c: res.c, log };
}
