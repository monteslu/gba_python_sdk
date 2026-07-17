# stars: a falling starfield built with a sprite.Group (a fixed pool).
import pygame

pygame.init()
screen = pygame.display.set_mode((240, 160))
clock = pygame.time.Clock()

star = pygame.image.load("blob.png")

# a global seed the stars read as they spawn, so they spread across the screen
spawn_x = 8
spawn_y = 0


class Star(pygame.sprite.Sprite):
    def __init__(self):
        global spawn_x, spawn_y
        self.x = spawn_x
        self.y = spawn_y
        spawn_x += 28
        spawn_y += 14

    def update(self):
        self.y += 2
        if self.y > 152:
            self.y = 0


stars = pygame.sprite.Group(Star, 8)
i = 0
while i < 8:
    stars.add()
    i += 1

running = True
while running:
    stars.update()
    cls(1)
    stars.draw(screen)
    clock.tick(60)
