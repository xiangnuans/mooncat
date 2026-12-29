"""Spare Wio Terminal running CircuitPython. See docs/CIRCUITPY.md.
Use as code.py on a backed-up, restorable board. Built-in modules only.
"""
import time


class Hand:
    def __init__(self, a, x):
        self.bright = self.light = a
        self.zero = x
        self.tilt = self.gap = 0
        self.ready = self.cover = self.b = self.c = False
        self.sign = 1
        self.shade = 0

    def sample(self, light, x, a, b, c):
        if x is None:
            self.ready = False
            return 3, 0, 0, light
        if b and not self.b:
            self.__init__(light, x)
        elif c and not self.c:
            self.gap = self.bright - light
            self.sign = -1 if x < self.zero else 1
            self.ready = abs(x - self.zero) > 95
        self.b, self.c = b, c
        self.light = (self.light + light * 3) // 4
        if abs(self.gap) >= 30:
            self.shade = max(0, min(100, int(100 * (self.bright - self.light) / self.gap)))
            if self.shade >= 65:
                self.cover = True
            elif self.shade <= 35:
                self.cover = False
        self.tilt = int((self.tilt * 2 + self.sign * (x - self.zero)) / 3)
        axis = int(self.tilt > 95) - int(self.tilt < -95)
        if not self.ready:
            return 0, 0, 0, light
        return (1 if abs(self.gap) >= 30 else 2), int(self.cover or a), axis, light


class Motion:
    def __init__(self, bus):
        self.bus = bus
        self.raw = bytearray(2)
        self.addr = None
        for addr in bus.scan():
            if addr not in (0x18, 0x19):
                continue
            bus.writeto_then_readfrom(addr, b'\x0f', self.raw, in_end=1)
            if self.raw[0] == 0x33:
                self.addr = addr
                bus.writeto(addr, b'\x23\x88')  # BDU, high resolution, +/- 2g
                bus.writeto(addr, b'\x20\x47')  # 50 Hz XYZ
                time.sleep(.1)
                break

    def x(self):
        if self.addr is None:
            return None
        try:
            self.bus.writeto_then_readfrom(self.addr, b'\xa8', self.raw)
        except OSError:
            return None
        value = (self.raw[1] << 8) | self.raw[0]
        return (value if value < 32768 else value - 65536) >> 4


def face(bitmap, state, shade, axis):
    # Only redraw on an input change. Eyes point where the board leans.
    bitmap.fill(0)
    def rect(x, y, w, h, col):
        for j in range(y, y+h):
            for i in range(x, x+w):
                bitmap[i, j] = col
    for s in (-1, 1):
        x = 40 + 16*s
        for i in range(10):
            rect(x+5*s-i, 6+i, i*2+1, 1, 1)
        rect(x-12, 16, 24, 23, 1)
        height = max(1, 11-shade//9)
        rect(x-7, 27-height//2, 14, height, 2)
        if height > 3:
            rect(x-2+axis*4, 27-height//2, 4, height, 1)
    rect(33, 16, 14, 23, 1)
    rect(38, 32, 4, 2, 3)
    rect(9, 47, 62, 3, 1)
    rect(28, 47, 24, 3, 4)
    rect(9+shade*60//100, 45, 3, 7, 2 if state == 1 else 3)


def run():
    import analogio, board, busio, digitalio, supervisor
    sensor = analogio.AnalogIn(board.LIGHT)
    keys = []
    for pin in (board.BUTTON_1, board.BUTTON_2, board.BUTTON_3):
        key = digitalio.DigitalInOut(pin)
        key.switch_to_input(pull=digitalio.Pull.UP)
        keys.append(key)
    bus = busio.I2C(board.GYROSCOPE_SCL, board.GYROSCOPE_SDA, frequency=100000)
    if not bus.try_lock():
        raise RuntimeError('Accelerometer bus busy')
    screen = None
    try:
        imu = Motion(bus)
        hand = Hand(sensor.value >> 6, imu.x() or 0)
        try:
            import displayio
            bmp = displayio.Bitmap(80, 60, 5)
            palette = displayio.Palette(5)
            for i, c in enumerate((0x183453, 0x0A101F, 0xFFD67D, 0xFF846F, 0x46C6AE)):
                palette[i] = c
            group = displayio.Group(scale=4)
            group.append(displayio.TileGrid(bmp, pixel_shader=palette))
            previous = board.DISPLAY.root_group
            board.DISPLAY.root_group = group
            screen = board.DISPLAY
        except (AttributeError, ImportError, ValueError, RuntimeError):
            pass  # Older display APIs can still send serial input.
        last, redraw = None, 0
        while True:
            now = time.monotonic()
            state, cover, axis, raw = hand.sample(sensor.value >> 6, imu.x(),
                not keys[0].value, not keys[1].value, not keys[2].value)
            if supervisor.runtime.serial_connected:
                print('MC1,%d,%d,%d,%d' % (state, cover, axis, raw))
            if screen is not None and now >= redraw:
                view = (state, hand.shade // 3 * 3, axis)
                if last != view:
                    face(bmp, *view)
                    last = view
                redraw = now + .125
            time.sleep(max(0, .020 - (time.monotonic()-now)))
    finally:
        bus.unlock()
        bus.deinit()
        sensor.deinit()
        for key in keys:
            key.deinit()
        if screen is not None:
            screen.root_group = previous


if __name__ == '__main__':
    run()
