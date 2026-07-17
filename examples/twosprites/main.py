import pygame
pygame.init()
screen = pygame.display.set_mode((240, 160))
clock = pygame.time.Clock()

hero = pygame.image.load("blob.png")
coin = pygame.image.load("coin.png")

running = True
while running:
    cls(1)
    screen.blit(hero, (60, 76))
    screen.blit(coin, (160, 76))
    clock.tick(60)
