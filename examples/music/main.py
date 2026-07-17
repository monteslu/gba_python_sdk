import pygame
pygame.init()
screen = pygame.display.set_mode((240, 160))
clock = pygame.time.Clock()

pygame.mixer.music.play(-1)   # built-in chiptune, looped

running = True
while running:
    cls(1)
    print("music playing", 80, 76, 10)
    clock.tick(60)
