#!/usr/bin/env node
// gbapython CLI - build and run pygame-flavored Python for the Game Boy Advance.
import path from "node:path";
import { statSync } from "node:fs";
import { buildGba } from "../compiler/build-gba.mjs";
import { compile, formatDiagnostics } from "pycretro";

const [cmd, ...rest] = process.argv.slice(2);
const fail = (m) => { console.error(m); process.exit(1); };
const flag = (name) => { const i = rest.indexOf(name); return i >= 0 ? rest[i + 1] : undefined; };

if (cmd === "build") {
  const entry = rest.find((a) => !a.startsWith("-"));
  if (!entry) fail("usage: gbapython build <main.py> [-o game.gba]");
  const oi = rest.indexOf("-o");
  const out = oi >= 0 ? rest[oi + 1] : path.join(path.dirname(entry), "game.gba");
  try {
    const r = await buildGba(entry, out, {});
    console.log(`${r.outPath} (${statSync(r.outPath).size} bytes)`);
  } catch (e) { fail(String(e.message ?? e)); }
} else if (cmd === "run") {
  const target = rest.find((a) => !a.startsWith("-"));
  if (!target) fail("usage: gbapython run <main.py|game.gba>");
  let rom = target;
  if (target.endsWith(".py")) {
    const out = path.join(path.dirname(target), "game.gba");
    await buildGba(target, out, {});
    rom = out;
  }
  const { runRom } = await import("./gbapython-run.mjs");
  await runRom(rom);
} else if (cmd === "c") {
  const entry = rest.find((a) => !a.startsWith("-"));
  if (!entry) fail("usage: gbapython c <main.py>");
  const { readFileSync } = await import("node:fs");
  const res = compile(readFileSync(entry, "utf8"), path.basename(entry), { target: "gba" });
  if (!res.ok) fail(formatDiagnostics(res.diagnostics.filter((d) => d.severity === "error")));
  process.stdout.write(res.c + "\n");
} else {
  fail("usage: gbapython build <main.py> [-o game.gba]\n" +
       "       gbapython run   <main.py|game.gba>\n" +
       "       gbapython c     <main.py>   (print generated C)");
}
