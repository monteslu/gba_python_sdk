// gba_pycretro.c - pycretro runtime shims (see gba_pycretro.h).
#include "gba_pycretro.h"
#include "gba_api.h"
#include "gba_math.h"

// 16.16 floor-modulo: a - floor(a/b)*b, matching Python's % sign convention.
long gba_fmod(long a, long b) {
  if (b == 0) return 0;
  long q = gba_fdiv(a, b);       // 16.16 quotient
  long fq = q & ~0xFFFFL;        // floor toward -inf for the integer part
  if (q < 0 && (q & 0xFFFFL)) fq -= 0x10000L;
  return a - gba_fmul(fq, b);
}

// assert trap: paint the screen red and print the failing line, then spin. In a
// release build the emitter omits assert calls, so this only runs in debug.
void gba_assert_fail(int line) {
  for (;;) {
    gba_cls(8);                  // red backdrop
    gba_print("ASSERT FAILED line:", 8, 60, 7);
    gba_print_int(line, 160, 60, 7);
    gba_vsync();
    gba_endframe();
  }
}
