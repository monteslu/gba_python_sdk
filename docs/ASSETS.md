# gbapython asset formats

How images and audio get from files on disk into a GBA ROM. All asset paths
are resolved **relative to your `main.py`**, and every filename must be a
**constant string** (assets are baked at build time; there is no filesystem on
a cartridge).

## Images (`pygame.image.load`)

```python
hero = pygame.image.load("hero.png")
screen.blit(hero, (x, y))          # a hardware OAM sprite
```

- **Format: PNG.** Decoded by the SDK's own pure-JS reader (indexed or RGBA).
- **Size: 16 x 16 pixels per image** (the current sprite cell size). Every
  `image.load` claims one 16x16 sprite cell; a 64x16 strip loads but only the
  first 16x16 block is shown by a plain `blit` today.
- **Colors: 15 + transparent.** Images convert to GBA 4bpp. **The FIRST loaded
  image's palette becomes the shared sprite palette for ALL sprites** (one
  16-color OBJ palbank). Later images are packed with their pixel indices but
  display through that shared palette, so draw your sprites from one shared
  color set for correct results.
- **Transparency:** palette index 0 / fully transparent alpha = transparent.
- **Packing:** each distinct path gets its own cell in load order; loading the
  same path twice shares one cell (no double-baking).

## Music (`pygame.mixer.music`)

```python
pygame.mixer.music.load("song.xm")   # bank slot n, in load order
pygame.mixer.music.play(-1)          # -1 = loop forever, 0 = play once
pygame.mixer.music.stop()
```

- **Formats: `.xm`, `.mod`, `.it`, `.s3m`** (FastTracker/ProTracker-family
  modules — export from MilkyTracker, OpenMPT, etc.). They are compiled into a
  maxmod soundbank at build time (pure-JS mmutil port, byte-identical banks).
- **No `music.load` at all?** `music.play(-1)` still works: a built-in CC0
  chiptune ships as track 0 so sound Just Works out of the box.
- Multiple `load` calls = multiple tracks; the runtime's `music(n)` plays bank
  order n (the pygame surface currently plays track 0).

## Sound effects (`pygame.mixer.Sound`)

```python
blip = pygame.mixer.Sound("blip.wav")
blip.play()
```

**Not fully wired yet on GBA:** the call compiles and routes to the maxmod
effect channel, but `.wav` samples are not yet baked into the soundbank, so it
currently plays silence. Use `mixer.music` for audio today; WAV effect baking
is a planned addition. (This is documented rather than hidden on purpose.)

## Colors (no image involved)

The GBA hardware is 15-bit color (32,768 colors), but this SDK's runtime
draws from a fixed 16-color program palette (the PICO-8 16) plus each
image's own 16-color palette. So `(r, g, b)` tuples quantize at compile
time to the nearest of the 16 program-palette colors; plain integers 0-15
are PICO-8 indices directly (0 black, 1 dark blue, 7 white, 8 red,
10 yellow, 11 green, 12 blue, 14 pink).

## Quick reference

| asset | formats | constraint |
|---|---|---|
| sprite image | PNG | 16x16, ≤16 colors, first image's palette is shared |
| music | .xm .mod .it .s3m | baked to a maxmod soundbank; built-in default track |
| sound effect | .wav | **not baked yet** - compiles, currently silent |
| colors | (r,g,b) or 0-15 | quantized to the PICO-8 16 at compile time |
