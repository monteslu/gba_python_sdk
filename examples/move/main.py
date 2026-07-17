# move: drive a Rect around the screen with the d-pad.
import pygame

pygame.init()
screen = pygame.display.set_mode((240, 160))
clock = pygame.time.Clock()

player = pygame.Rect(112, 72, 16, 16)

running = True
while running:
    keys = pygame.key.get_pressed()
    if keys[pygame.K_LEFT]:
        player.x -= 2
    if keys[pygame.K_RIGHT]:
        player.x += 2
    if keys[pygame.K_UP]:
        player.y -= 2
    if keys[pygame.K_DOWN]:
        player.y += 2

    cls(1)
    rectfill(player.x, player.y, player.x + 16, player.y + 16, 10)
    clock.tick(60)
