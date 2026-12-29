"""Drive the actual generated board game on host, producing reference frames."""
import sys,json,random
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'controller/circuitpython'))
import two_shores as m

random.seed(2903)
def test(route, miss):
    g=m.Shores(route)
    samples=[]
    for i in range(700):
        if g.step==6:
            a,b=0,0
        elif not i:
            a,b=0,0
        elif miss and not g.misses:
            a,b=1,0
            if route==1: a=-1
        elif g.wait:
            a,b=random.randint(-1,1),random.randint(0,1)
        else:
            lane,b,_,_=m.ROUTES[route][g.step]
            a=-lane if b else lane
        g.tick(a,b)
        ops=[]
        m.scene(g,1,lambda *op:ops.append(op))
        assert all(name in m.SPRITES and 0<=x<160 and 0<=y<120 for name,x,y in ops)
        samples.append([a,b,g.step,g.misses,g.wait,g.lock,ops])
        if g.step==6 and not g.wait:
            break
    assert g.step==6 and g.misses==int(miss)
    return samples

for state in (0,2,3,4,5):
    m.scene(m.Shores(),state,lambda k,x,y:m.SPRITES[k])
data=[test(i,b) for i in range(4) for b in (False,True)]
if '--json' in sys.argv:
    print(json.dumps(data,separators=(',',':')))
else:
    print('Wio host simulation: four routes, one miss and perfect,',sum(map(len,data)),'frames')
