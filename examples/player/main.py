class Player:
    def __init__(self, x, y):
        self.x = x
        self.y = y
        self.hp = 3

    def move(self, dx):
        self.x += dx

p = Player(120, 80)

running = True
while running:
    p.move(2)
    cls(0)
    rectfill(p.x, p.y, p.x + 8, p.y + 8, 11)
    clock.tick(60)
