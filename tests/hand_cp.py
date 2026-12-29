"""Host tests with fake pins and I2C. No hardware attached."""
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1]/'controller/circuitpython'))
from mooncat_wio import Hand, Motion, face

for bright, dark in [(900, 100), (100, 900)]:
    for sign in (-1, 1):
        h = Hand(0, 0)
        assert h.sample(bright, 15, False, True, False)[0] == 0
        for _ in range(10):
            f = h.sample(dark, 15 + sign*400, False, False, True)
        assert f == (1, 1, 1, dark)
        for _ in range(12):
            f = h.sample(500, 15 - sign*400, False, False, False)
        assert f == (1, 1, -1, 500)
        for _ in range(8):
            f = h.sample(bright, 15, False, False, False)
        assert f == (1, 0, 0, bright)
        assert h.sample(bright, 15, True, False, False)[1] == 1
        assert h.sample(bright, 15, False, True, False)[0] == 0
        assert h.sample(bright, 210, True, False, True)[:2] == (2, 1)
        assert h.sample(bright, None, False, False, False)[0] == 3

class Bus:
    def __init__(self):
        self.writes = []
        self.value = 0
    def scan(self):
        return [0x18, 0x19]
    def writeto(self, addr, b):
        self.writes.append((addr, b))
    def writeto_then_readfrom(self, addr, reg, buf, in_end=None):
        if reg == b'\x0f':
            buf[0] = 0x33 if addr == 0x19 else 0
        else:
            assert reg == b'\xa8'
            buf[:] = (self.value << 4).to_bytes(2,'little',signed=True)

bus = Bus()
imu = Motion(bus)
assert bus.writes == [(25,b'\x23\x88'),(25,b'\x20\x47')]
for bus.value in [-2048,-96,0,96,2047]:
    assert imu.x() == bus.value
class Screen(dict):
    def fill(self, c):
        self.clear()
for state in range(4):
    for shade in (0, 50, 100):
        for axis in (-1, 0, 1):
            bmp = Screen()
            face(bmp, state, shade, axis)
            assert all(0 <= i < 80 and 0 <= j < 60 for i,j in bmp)
            assert bmp[9+shade*60//100,45] == (2 if state == 1 else 3)
print("CircuitPython logic: polarity, hysteresis, buttons, missing IMU, signed axes, 36 display poses OK")
