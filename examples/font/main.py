import pygame
pygame.init()
screen = pygame.display.set_mode((240, 160))
clock = pygame.time.Clock()
font = pygame.font.Font(None, 8)

score = 0
running = True
while running:
    score += 1
    title = font.render("PYCRETRO FONTS", True, (255, 236, 39))
    hud = font.render(f"score {score}", True, (255, 255, 255))
    cls(1)
    screen.blit(title, (60, 40))
    screen.blit(hud, (8, 8))
    clock.tick(60)
