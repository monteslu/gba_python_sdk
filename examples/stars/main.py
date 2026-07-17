import pygame
pygame.init()
screen = pygame.display.set_mode((240, 160))
clock = pygame.time.Clock()
img = pygame.image.load("blob.png")

class Star(pygame.sprite.Sprite):
    def __init__(self):
        self.x = flr(rnd(240))
        self.y = flr(rnd(160))
    def update(self):
        self.y += 2
        if self.y > 160:
            self.y = 0
            self.x = flr(rnd(240))

stars = pygame.sprite.Group(Star, 12)
i = 0
while i < 12:
    stars.add()
    i += 1

running = True
while running:
    stars.update()
    cls(1)
    stars.draw(screen)
    clock.tick(60)
