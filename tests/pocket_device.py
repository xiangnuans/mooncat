"""Exercise run() with stand-in CircuitPython peripherals, not a hardware test."""
from pathlib import Path
from types import SimpleNamespace as NS
import sys
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'controller/circuitpython'))
import two_shores as m

class Stop(Exception): pass
class Bitmap:
    def __init__(self,w,h,n):
        self.width,self.height,self.n=w,h,n
    def __setitem__(self,pt,v):
        assert 0<=pt[0]<self.width and 0<=pt[1]<self.height and 0<=v<self.n
    def __getitem__(self,pt):
        return 1
class Palette(list):
    def __init__(self,n): super().__init__([0]*n)
    def make_transparent(self,i): pass
class Bus:
    def try_lock(self): return True
    def unlock(self): pass
    def deinit(self): pass
    def scan(self): return [0x18]
    def writeto(self,addr,buf): pass
    def writeto_then_readfrom(self,addr,cmd,buf,**kw):
        if cmd==b'\x0f': buf[0]=51
        else: buf[:]=(16*tilt).to_bytes(2,'little',signed=True)
class Key:
    def __init__(self,k): self.k=k
    def switch_to_input(self,**kw): pass
    @property
    def value(self): return self.k!=key
    def deinit(self): pass
def watch(g,status,put):
    global frames,tilt,key,last,covered
    frames+=1
    assert frames<600
    m_scene(g,status,put)
    states.add(status)
    if status in (0,4,5):
        assert not g.started
    if frames==1: key='B'
    elif frames==2: key=None
    elif frames==3: covered=True;tilt=polarity*480;key='C'
    elif frames==4: covered=False;tilt=0;key=None
    elif frames>14 and status==1:
        if g.route==1:
            assert last==6
            raise Stop()
        last=g.step
        if g.step==6:
            assert g.misses==0
            key='A'
        else:
            lane,shade,_,_=m.ROUTES[0][g.step]
            covered=bool(shade)
            tilt=polarity*480*(-lane if shade else lane)
class Light:
    @property
    def value(self): return (dark if covered else bright)<<6
    def deinit(self): pass

display=NS(root_group=None)
sys.modules.update(analogio=NS(AnalogIn=lambda _:Light()),
    board=NS(DISPLAY=display,LIGHT=1,BUTTON_1='A',BUTTON_2='B',BUTTON_3='C',GYROSCOPE_SCL=2,GYROSCOPE_SDA=3),
    busio=NS(I2C=lambda *a,**kw:Bus()), digitalio=NS(DigitalInOut=Key,Pull=NS(UP=1)),
    displayio=NS(Bitmap=Bitmap,Palette=Palette,Group=lambda **kw:[],TileGrid=lambda *a,**kw:NS()))
m_scene=m.scene
m.scene=watch
m.time=NS(monotonic=lambda:0,sleep=lambda _:None)
for polarity in (-1,1):
    for bright,dark in ((850,100),(100,850)):
        frames=tilt=last=0
        key=None
        covered=False
        states=set()
        try: m.run()
        except Stop: pass
        assert {0,1,4,5}<=states and display.root_group is None
print("Stand-in board: boot, B/C, return neutral, six catches, A, display restore; both light and axis polarities OK")
