squares = [i * i for i in range(8)]
total = 0
running = True
while running:
    cls(0)
    total = 0
    for i in range(8):
        total += squares[i]
    print(f"sum {total}", 8, 8, 7)
    clock.tick(60)
