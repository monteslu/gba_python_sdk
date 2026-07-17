# gbapython: differences from Python (and pygame)

gbapython compiles a **static subset** of Python to a real Game Boy Advance ROM.
Your code runs as native ARM, not on a Python interpreter, so some Python you
know isn't available. Every unsupported feature is a compile error that tells
you what to write instead. This page explains the why.

## Native resolution: 240 x 160

`pygame.display.set_mode((240, 160))` **must** use exactly this — the GBA
screen is a fixed size. Draw and sprites cover the whole screen.

## Numbers are 16.16 fixed point

There are no big integers and no IEEE floats. A number is either a machine
`int` or a 16.16 fixed-point value (about +-32767, steps of 1/65536). The
compiler infers which; `x = 5` is an int, `x = 0.5` is fixed. This is plenty
for game math (positions, velocities, angles) and it's fast. Integer overflow
wraps at 16 bits.

## Conditions are booleans (no truthiness)

`while running:` works because `running` holds `True`/`False`. But `while
count:` is an error - there's no "0 is falsey" rule. Write `while count > 0:`.

## No dicts with runtime keys

`{"x": 0, "y": 0}` needs a hash table, which needs a heap; the GBA has no heap
for you. Use a **class** with fields (that's the pygame idiom anyway):

```python
class Player:
    def __init__(self, x, y):
        self.x = x
        self.y = y
```

## No exceptions

There's no exception runtime. Use `assert cond, "message"` to check
invariants; in a debug build a failed assert shows a crash screen with the
line number.

## The frame loop is yours, and it's real

Keep pygame's `while running:` loop. `clock.tick(60)` compiles to the GBA's
vblank wait - it really does pace your game to 60 fps. Do one frame of work per
iteration and call `tick`/`flip` once.

## What pygame surface exists

The honest parts of pygame map to GBA hardware: `pygame.draw.*` (the GBA has a
bitmap mode), `image.load` + `blit` (hardware sprites), `Rect` + `colliderect`,
`key.get_pressed`, `mixer` (music/sound). The parts that don't map to fixed
hardware are refused: per-pixel Surface access, runtime Surface construction,
per-pixel alpha, TrueType fonts. (Full surface lands as gbapython grows.)
