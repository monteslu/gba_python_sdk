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
