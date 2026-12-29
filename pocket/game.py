"""Two shores. Game state advances at 20 Hz, including on a USB power bank."""
# screen lane, reflection, time budget, minimum continuous hold
GATES = ((-1,0,100,7), (-1,1,90,7), (1,1,80,7),
         (1,0,67,6), (0,1,52,6), (0,0,40,6))
WAVE = (0,1,2,2,2,1,0,-1,-2,-2,-2,-1)


ROUTES = (GATES,) + tuple(
    tuple((lane, depth, GATES[i][2], GATES[i][3]) for i,(lane,depth) in enumerate(seq))
    for seq in (
        ((1,0),(0,1),(-1,0),(-1,1),(1,1),(1,0)),
        ((-1,1),(1,0),(0,1),(0,0),(1,0),(-1,1)),
        ((1,1),(-1,1),(-1,0),(0,1),(1,0),(1,1)),
    )
)


class Shores:
    def __init__(self, route=0):
        self.route = route % len(ROUTES)
        self.x = 0
        self.step = self.frame = self.misses = self.lock = self.wait = self.elapsed = 0
        self.axis = self.dark = 0
        self.started = False
        self.win = False

    def tick(self, axis, dark):
        self.frame = (self.frame + 1) % 1200
        self.axis, self.dark = axis, int(dark)
        self.x += max(-11,min(11,axis*46-self.x))
        if self.wait:
            self.wait -= 1
            return
        if self.step == 6:
            return
        lane, under, budget, need = ROUTES[self.route][self.step]
        self.started = bool(self.started or axis or dark)
        if not self.started:
            return
        self.elapsed += 1
        if self.x == axis*46 and self.dark == under and (axis if not under else -axis) == lane:
            self.lock += 1
        else:
            self.lock = 0
        self.win = self.lock >= need
        if self.win or self.elapsed >= budget:
            if self.win:
                self.step += 1
            else:
                self.misses += 1
            self.lock = self.elapsed = 0
            self.wait = 17


# Palette index 0 is transparent. Night indigos, lotus, cinnabar and candlelight.
PAL = (0,0x0c1026,0x1d2444,0x333660,0x60406b,0xa55067,0xe47464,0xffaf65,
       0xffdf8b,0xfff4c7,0x103048,0x185469,0x298a96,0x66d6c2,0xbafff1,
       0xeb8a9d,0x130f21,0x735070,0x442936,0xc05a3b,0xffba83,0x307283,
       0x493052,0x27213f,0xfffdf3,0x8690bb,0x7e344e,0x2f405f,0xffe1cb)


def town(b):
    # Draw once on a 160x120 bitmap. Reflected architecture uses the same skyline.
    def rect(x,y,w,h,c):
        for j in range(max(y,0),min(y+h,120)):
            for i in range(max(x,0),min(x+w,160)):
                b[i,j] = c
    def disc(x,y,r,c):
        for dy in range(-r,r+1):
            dx = int((r*r-dy*dy)**.5)
            rect(x-dx,y+dy,dx*2+1,1,c)
    for y in range(60):
        rect(0,y,160,1, (1,2,2,3,3,4,4,5,5,6,7,7)[y//5])
    for i in range(76):
        x,y = (i*57+11)%160,(i*i*31+2*i)%43
        b[x,y] = 9 if i%5==0 else 17
    disc(95,29,23,4)
    disc(95,29,20,5)
    disc(95,29,17,6)
    disc(95,29,15,8)
    disc(95,28,14,9)
    for x,y,w in ((78,23,10),(50,28,26),(101,32,22),(112,30,7),(33,19,13),(67,39,29)):
        rect(x,y,w,1,7)
        rect(x-6,y+2,w//2,1,6)
    for x in range(160):
        top=42+(abs(x%33-17)//3)+(abs(x%25-12)//4)
        rect(x,top,1,60-top,4)
    # Pagoda, upturned eaves, city lights and arched bridge
    rect(65,8,1,46,16)
    for n in range(5):
        y,w=18+n*7,6+n*2
        rect(66-w,y,2*w-1,7,18)
        for j in range(67-w,65+w,3):
            rect(j,y+1,1,3,7 if j%2 else 5)
        for j in range(-w-4,w+5):
            h=abs(j)*4//w
            rect(65+j,y-5+min(3,h)-(abs(j)==w+4)*2,1,3,16)
            if abs(j)==w+2:
                b[65+j,y+2]=8
    for x in range(-2,162,8):
        y=51-(x*7)%9
        rect(x,y,8,59-y,23)
        for a in range(4):
            rect(x+a,y-a,8-2*a,1,16)
        for a in (1,3,6):
            rect(x+a,y+2,1,3,7 if a==1 else 5)
    for x in range(160):
        y=42+min(15,(x-85)**2//145)
        rect(x,y,1,60-y,2)
        if abs(x-85)<29:
            roof=60-int((29**2-(x-85)**2)**.5*.44)
            rect(x,roof,1,60-roof,6)
        b[x,y]=19
        if x%7==0:
            rect(x,y-4,1,5,16)
            rect(x,y-6,1,2,8)
        b[x,y-3]=18
    for x in (0,148):
        rect(x,27,12,33,16)
        for i in (2,5,8):
            rect(x+i,34,2,9,19)
            rect(x+i,35,1,7,8)
        for i in range(5):
            rect(x-3+i*2,28-i,19-4*i,1,1)
    for x in range(0,160,3):
        if 42<x<125:
            continue
        y=2+(x*71)%13
        rect(x,0,1,y,16)
        for i in range(y//3):
            rect(x+1,2+i*3,2,2,22)
            rect(x-1,3+i*3,1,2,18)
    for y in range(60,120):
        dy=y-60
        for x in range(160):
            u=(x+WAVE[(y*3)%12]+((x*y)%5==2))%160
            col=b[u,59-dy]
            b[x,y]= (10 if dy<30 else 1) if col<4 or col>=16 else (11 if col<7 else 21)
    for i in range(80):
        x,y=i*37%160,62+(i*i*3+i)%57
        rect(x,y,1+i%10,1,12 if i%3 else 3)
    for i in range(14):
        x=(95+WAVE[i%12]*3)
        rect(x-i%5,65+3*i,2+i%9,1,13 if i%2 else 11)
    rect(0,59,160,1,7)
    rect(0,60,160,1,13)


# Sprites use transparent padding; only positions and visibility change per frame.
SPRITES = {
'plaque': ('2'*29,)+('1'*29,)*8+('b'*29,),
'cat': (
'....a.........a....',
'....aa.......aa....',
'....afa.....afa....',
'....affa...affa....',
'....aaaaaaaaaaa....',
'...aaaaaaaaaaaaa...',
'..aaaaaaaaaaaaaaa..',
'..aa888aaaaa888aa..',
'..aa898aaaaa898aa..',
'..aa8a8aaaaa8a8aa..',
'..aaaaaaaaaaaaaaa..',
'7.aaaaaaafaaaaaaa.7',
'.7aaaaaaaaaaaaaaa7.',
'..aaaaaaaaaaaaaaa..',
'...aaaaaaaaaaaaa...',
'....66666666666....',
'....aaa88888aaa...a',
'...aaa8999988aaa..a',
'...aaa8999988aaaaa.',
'..aaaaa88888aaaaa..',
'..888aaa888aaa888..'),
'fish': ('.......7.....','...7..776...6','.788888887.67','7899988888777','788a98888877.','.788887776.67','...66676....6','......6......'),
'lantern': ('..111..','.77777.','7889887','7889887','7889887','.77777.','..111..','...7...','...8...'),
'flower': ('....9....','f..999..f','ff.i8i.ff','.fffffff.','..66666..','ddddddddd'),
'star':('..8..','..9..','89998','..9..','..8..'),
'fire':('..d..','..e..','deeed','..e..','..d..'),
'arrow':('..9...', '.99...', '999999', '.99...', '..9...'),
'up':('..9..','.999.','99999','..9..','..9..'),
'bar':('99999',),
'mark':('888','898','888'),
'empty':('333','313','333'),
'wing': ('8...........8','.88.......88.','..988...889..','...9999999...','.....999.....','......9......'),
'B':('8888.','8...8','8888.','8...8','8888.'),
'C':('.8888','8....','8....','8....','.8888'),
'A':('.888.','8...8','88888','8...8','8...8'),
'error':('6...6','.6.6.','..6..','.6.6.','6...6'),
'light':('..8..','.888.','88988','.888.','..8..'),
'shade':('..8..','.8...','88...','.8..8','..88.'),
}
SPRITES['right']=tuple(row[::-1] for row in SPRITES['arrow'])
SPRITES['down']=SPRITES['up'][::-1]
SPRITES['happy']=SPRITES['cat'][:7]+('..aaaaaaaaaaaaaaa..','..aaa8aaaaaaa8aaa..','..aa8a8aaaaa8a8aa..')+SPRITES['cat'][10:]
for key in ('cat','happy','fish'):
    SPRITES[key+'2']=tuple(row.replace('8','d').replace('9','e').replace('7','c').replace('6','b').replace('a','1') for row in SPRITES[key])
for key in ('cat','cat2'):
    SPRITES[key+'dim']=tuple(row.replace('8','h').replace('9','h').replace('d','l').replace('e','l').replace('6','i').replace('b','2') for row in SPRITES[key])


def scene(g, status, put):
    # All coordinates are sprite centers. 1 means that the board is calibrated.
    t = g.frame
    wave = WAVE[(t//3)%12]
    for i in range(4):
        put('lantern',(17,47,116,143)[i],12+(i%2)*4+WAVE[(t//4+i*5)%12])
    for i in range(6):
        put('mark' if i<g.step else 'empty',60+i*8,5)
    for i in range(6):
        put('flower',(8,53,65,95,107,151)[i],112+WAVE[(t//4+i)%12])
    finish=g.step==6
    put('plaque',80,63)
    for side in range(2):
        sign=1-2*side
        x=80+sign*g.x
        y=(44 if not side else 90)+wave
        y-=min(6,abs(g.x-46*g.axis)//5)
        live=side==g.dark
        joy=finish or (g.win and g.wait and live)
        if joy:
            y-=abs(8-g.wait)//2 if g.wait else 2
        key=('happy' if joy or t%78<3 else 'cat')+('2' if side else '')
        put(key if live or finish else ('cat2dim' if side else 'catdim'),x,y)
        if live:
            put('fire' if side else 'star',x+13,y-8)
    if status==5:
        put('light',72,63)
        put('bar',85,63)
    elif status!=1:
        sym=('C' if status==4 or status==2 else 'B') if status!=3 else 'error'
        put(sym,72,63)
        put('shade' if sym=='C' else 'light',81,63)
        if sym=='C':
            put('right',90,63)
    elif g.wait:
        if g.win:
            lane,under,_,_=ROUTES[g.route][g.step-1]
            put('fish2' if under else 'fish',80+46*lane+(17-g.wait)*(1 if lane<=0 else -1),
                (90+g.wait if under else 46-g.wait))
        for i in range(5):
            put(('star' if g.win else 'error'),80+(18-g.wait)*(i-2),63-WAVE[(t+i*2)%12]*2)
    elif finish:
        for i in range(7):
            put('wing' if not g.misses else 'lantern',(t*2+i*23)%160,12+(i*11)%24+wave)
        put('A',80,63)
    else:
        lane,under,budget,need=ROUTES[g.route][g.step]
        x=80+46*lane
        y=(108 if under else 25)+wave
        put('fish2' if under else 'fish',x,y)
        put('up' if under else 'down',x,y+(-7 if under else 7))
        put('shade' if under else 'light',72,63)
        direction=-lane if under else lane
        put(('arrow','bar','right')[direction+1],85,63)
        for i in range((budget-g.elapsed)*12//budget):
            put('bar',47+6*i,119)
        for i in range(g.lock):
            put('mark',x-9+i*3,y-6)
