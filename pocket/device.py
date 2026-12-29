
def run():
    import analogio, board, busio, digitalio, displayio
    display = board.DISPLAY
    old = display.root_group
    palette = displayio.Palette(len(PAL))
    for i,c in enumerate(PAL):
        palette[i] = c
    palette.make_transparent(0)
    art = {}
    for name, rows in SPRITES.items():
        img = displayio.Bitmap(len(rows[0]),len(rows),len(PAL))
        for y,row in enumerate(rows):
            for x,ch in enumerate(row):
                if ch != '.':
                    img[x,y] = int(ch, 36)
        art[name] = img
    bg = displayio.Bitmap(160,120,len(PAL))
    town(bg)
    group = displayio.Group(scale=2)
    group.append(displayio.TileGrid(bg, pixel_shader=palette))
    # One tile grid per moving object. Reuse it between frames.
    pool = {}
    def put(key,x,y):
        data = pool[key]
        bmp = art[key]
        if data[0] == len(data)-1:
            tile = displayio.TileGrid(bmp,pixel_shader=palette)
            data.append(tile)
            group.append(tile)
        data[0] += 1
        tile = data[data[0]]
        tile.x = x - bmp.width//2
        tile.y = y - bmp.height//2
        tile.hidden = False
    for key in art:
        pool[key]=[0]
    sensor = analogio.AnalogIn(board.LIGHT)
    keys = []
    for pin in (board.BUTTON_1,board.BUTTON_2,board.BUTTON_3):
        key = digitalio.DigitalInOut(pin)
        key.switch_to_input(pull=digitalio.Pull.UP)
        keys.append(key)
    bus = busio.I2C(board.GYROSCOPE_SCL,board.GYROSCOPE_SDA,frequency=100000)
    if not bus.try_lock():
        raise RuntimeError('Accelerometer bus busy')
    try:
        imu = Motion(bus)
        hand = Hand(sensor.value >> 6,imu.x() or 0)
        g = Shores()
        rested = armed = False
        was_a = was_b = False
        display.root_group = group
        while True:
            start = time.monotonic()
            a,b,c = not keys[0].value, not keys[1].value, not keys[2].value
            if b and not was_b:
                armed = False
                rested = True
                g = Shores()
            state,cover,axis,raw = hand.sample(sensor.value>>6,imu.x(),False,b,c and rested)
            if state == 3:
                rested = armed = False
            elif state == 0 and rested:
                state = 4
            if state == 1:
                if g.step==6 and a and not was_a:
                    g = Shores(g.route+1)
                # Do not start a round with the calibration gesture.
                if c or b:
                    armed = False
                elif not armed:
                    armed = not axis and not cover
                    if not armed:
                        state = 5
                else:
                    g.tick(axis,cover)
            was_b,was_a=b,a
            for bucket in pool.values():
                bucket[0]=0
            scene(g,state,put)
            for bucket in pool.values():
                for i in range(bucket[0]+1,len(bucket)):
                    bucket[i].hidden=True
            time.sleep(max(0,.05-(time.monotonic()-start)))
    finally:
        display.root_group=old
        bus.unlock()
        bus.deinit()
        sensor.deinit()
        for key in keys:
            key.deinit()


if __name__ == '__main__':
    run()
