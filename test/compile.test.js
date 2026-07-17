import { test } from "node:test";
import assert from "node:assert";
import { compile } from "pycretro";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dir = path.dirname(fileURLToPath(import.meta.url));

test("hello example compiles to GBA C with a main() and the frame loop", () => {
  const src = readFileSync(path.join(dir, "..", "examples", "hello", "main.py"), "utf8");
  const r = compile(src, "main.py", { target: "gba" });
  assert.ok(r.ok, "compile should succeed");
  assert.match(r.c, /int main\(void\)/);
  assert.match(r.c, /gba_init\(\)/);
  assert.match(r.c, /gba_vsync\(\)/);       // clock.tick(60) lowering
  assert.match(r.c, /gba_cls/);
  assert.match(r.c, /gba_rectfill/);
});

test("import of a non-pygame module is refused with a pointer", () => {
  const r = compile("import numpy\n", "m.py", { target: "gba" });
  assert.ok(!r.ok);
  assert.match(r.diagnostics[0].message, /import isn't available/);
});

test("truthiness is refused (no `while count:`)", () => {
  const r = compile("x = 5\nwhile x:\n    x -= 1\n", "m.py", { target: "gba" });
  assert.ok(!r.ok);
  assert.match(r.diagnostics.map(d=>d.message).join("\n"), /truthiness|comparison/);
});

test("image.load + blit, mixer, and sprite.Group all compile for gba", () => {
  const src = `import pygame\npygame.init()\nscreen = pygame.display.set_mode((240,160))\nclock = pygame.time.Clock()\nimg = pygame.image.load("s.png")\nsnd = pygame.mixer.Sound("b.wav")\nclass E(pygame.sprite.Sprite):\n    def __init__(self):\n        self.x = 0\n        self.y = 0\n    def update(self):\n        self.y += 1\ngrp = pygame.sprite.Group(E, 8)\npygame.mixer.music.play(-1)\nrunning = True\nwhile running:\n    grp.update()\n    if btn(4):\n        snd.play()\n    cls(1)\n    screen.blit(img, (10, 20))\n    grp.draw(screen)\n    clock.tick(60)\n`;
  const r = compile(src, "main.py", { target: "gba" });
  assert.ok(r.ok, r.diagnostics.map(d=>d.message).join("\n"));
  assert.match(r.c, /gba_spr/);
  assert.match(r.c, /gba_sfx/);
  assert.match(r.c, /gba_music/);
  assert.match(r.c, /E_update/);
});
