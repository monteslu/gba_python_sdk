# gbapy

Write **Game Boy Advance** games in a pygame-flavored **Python** that compiles
to native ARM. Part of the pycretro console-Python family (with mdpy for
Genesis and gtpy for GameTank).

```python
import pygame

pygame.init()
screen = pygame.display.set_mode((240, 160))
clock = pygame.time.Clock()

x = 100
running = True
while running:
    if btn(1): x += 2
    cls(1)
    rectfill(x, 80, x + 16, 96, 10)
    clock.tick(60)
```

```sh
gbapy build examples/hello/main.py -o hello.gba
gbapy run examples/hello/main.py
```

No toolchain to install: `npm install` brings the ARM gcc + libtonc WASM
toolchain and the mGBA core. The compiler front-end is `pycretro`.

Familiar, not compatible — see `DIFFERENCES.md` (what pygame surface exists
and why). Status: early bring-up (0.0.x).
