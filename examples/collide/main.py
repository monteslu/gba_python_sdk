# collide: two Rects; the moving one flashes red when they overlap.
import pygame

pygame.init()
screen = pygame.display.set_mode((240, 160))
clock = pygame.time.Clock()

player = pygame.Rect(180, 72, 16, 16)
enemy = pygame.Rect(112, 72, 16, 16)
vx = -1

running = True
while running:
    player.x += vx
    if player.x > 216:
        vx = -1
    if player.x < 8:
        vx = 1

    cls(1)
    print("rects collide", 76, 30, 7)
    rectfill(enemy.x, enemy.y, enemy.x + 16, enemy.y + 16, 12)
    if player.colliderect(enemy):
        rectfill(player.x, player.y, player.x + 16, player.y + 16, 8)   # red
    else:
        rectfill(player.x, player.y, player.x + 16, player.y + 16, 11)  # green
    clock.tick(60)
