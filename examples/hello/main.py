# hello: the smallest real GBA game - no assets, just shapes.
# The screen is 240x160. Colors are PICO-8-style indices 0-15
# (0 black, 1 dark-blue, 10 yellow, 14 pink).
import pygame

pygame.init()
screen = pygame.display.set_mode((240, 160))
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
