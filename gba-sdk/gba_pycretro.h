// gba_pycretro.h - the small runtime shims pycretro's emitter references that
// aren't part of the base gbalua runtime: 16.16 fixed modulo and the assert
// trap (assert lowers to this in debug builds). Kept tiny and header-only-ish;
// the implementation is in gba_pycretro.c.
#ifndef GBA_PYCRETRO_H
#define GBA_PYCRETRO_H

long gba_fmod(long a, long b);   // 16.16 fixed-point a % b (floor-mod)
void gba_assert_fail(int line);  // assert failed on this source line

#endif
