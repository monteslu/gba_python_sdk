player = pygame.Rect(100, 80, 16, 16)
enemy = pygame.Rect(50, 80, 16, 16)
vx = 2
running = True
while running:
    player.x += vx
    if player.x > 220:
        vx = -2
    if player.x < 8:
        vx = 2
    cls(1)
    if player.colliderect(enemy):
        rectfill(player.x, player.y, player.x + 16, player.y + 16, 8)
    else:
        rectfill(player.x, player.y, player.x + 16, player.y + 16, 11)
    rectfill(enemy.x, enemy.y, enemy.x + 16, enemy.y + 16, 12)
    clock.tick(60)
