# gbapython

Write **Game Boy Advance** games in a pygame-flavored **Python** that compiles
to native ARM. Part of the pycretro console-Python family (with **mdpython** for
Sega Genesis and **gtpython** for the GameTank).

**Native resolution: 240 × 160.** Colors are PICO-8-style indices 0–15
(0 black, 1 dark blue, 7 white, 10 yellow, 14 pink). Numbers are 16.16 fixed
point. Familiar, not compatible — see `DIFFERENCES.md`.

## Your first game

```python
import pygame

pygame.init()
screen = pygame.display.set_mode((240, 160))   # MUST be 240x160 (native)
clock = pygame.time.Clock()

running = True
while running:
    cls(1)                              # dark blue background

    print("hello python", 92, 24, 14)   # title, pink, near the top

    # a smiley face, drawn entirely with shapes
    circfill(120, 92, 44, 10)           # head: a big yellow circle
    rectfill(104, 74, 112, 88, 0)       # left eye
    rectfill(128, 74, 136, 88, 0)       # right eye
    circfill(120, 106, 13, 0)           # mouth

    clock.tick(60)
```

```sh
gbapython build examples/hello/main.py -o hello.gba
gbapython run   examples/hello/main.py     # opens an mGBA window
```

That exact code produces this — `gbapython run` shows:

![gbapython hello](docs/img/hello.png)
*The hello example: shapes + text, drawn by the code above (examples/hello).*


`npm install` brings the whole ARM gcc + libtonc WASM toolchain and the mGBA
core — nothing else to install. The compiler front-end is the `pycretro`
package.

## More examples

![font rendering](docs/img/font.png)
*font.render + f-strings (examples/font)*

![sprite.Group starfield](docs/img/stars.png)
*a falling starfield built with sprite.Group (examples/stars)*

## What you can do

- **Draw:** `cls`, `screen.fill((r,g,b))`, `rectfill/rect/circfill/circ/line/
  pset`, `print(text, x, y, color)` (f-strings work).
- **Sprites:** `img = pygame.image.load("hero.png")` then
  `screen.blit(img, (x, y))` — a real hardware OAM sprite. Sprites are 16×16;
  128 on screen at once.
- **Input:** `keys = pygame.key.get_pressed()` then
  `keys[pygame.K_LEFT / K_RIGHT / K_UP / K_DOWN / K_z / K_x / K_RETURN]`.
- **Rects:** `pygame.Rect(x, y, w, h)` with `.colliderect()`, `.collidepoint()`,
  anchors (`.centerx`, `.right`, …).
- **Classes & groups:** `class Player(pygame.sprite.Sprite)`, and fixed-capacity
  `pygame.sprite.Group(Player, 32)` pools with `add/update/draw`.
- **Audio:** `pygame.mixer.music.play(-1)` (built-in chiptune, or load a
  `.xm`/`.mod`/`.it`/`.s3m`). `mixer.Sound` compiles but `.wav` baking isn't
  wired yet - see `docs/ASSETS.md`.
- **Fonts:** `font = pygame.font.Font(None, 8)`, `font.render(text, True, color)`,
  then `screen.blit(surf, pos)`.

## Examples

`examples/`: hello, player, move, sprite, twosprites, collide, comp, stars,
music, font. Build any with `gbapython build examples/<name>/main.py`.

See `docs/CHEATSHEET.md` for the full API, `docs/ASSETS.md` for image/music
formats, and `DIFFERENCES.md` for how this differs from desktop Python/pygame.

---
*Screenshots are the raw framebuffer at 3× integer scale (pixel-perfect
native). Note: GBA pixels display at the hardware's native aspect on real
hardware; these images preserve exact pixels rather than resampling to a TV
aspect.*
