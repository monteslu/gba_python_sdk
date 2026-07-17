# comp: a list comprehension builds a table of squares at compile time.
import pygame

pygame.init()
screen = pygame.display.set_mode((240, 160))
clock = pygame.time.Clock()

squares = [i * i for i in range(8)]

running = True
while running:
    total = 0
    for i in range(8):
        total += squares[i]

    cls(1)
    print(f"sum of squares 0..7 = {total}", 40, 76, 10)
    clock.tick(60)
