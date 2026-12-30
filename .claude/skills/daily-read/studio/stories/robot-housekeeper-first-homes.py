"""The first NEO home robots are delivered. Five panels: hero, evidence, journey, ending, takeaway."""
import math
PI = math.pi
def hero(p):
    p.reset('#ffb648', '#ffe2a0', .75); wall = p.mat('#b8451f', .85); tr = p.mat('#fbead0', .5, coat=.3)
    p.box((40, 14, .2), p.mat('#8a3a1c', .4, bump=.3, scale=8, coat=.35), (0, -5, -.1), bevel=0); p.box((40, 14, .2), p.mat('#f2c665', .7), (0, 9.2, -.12), bevel=0)
    p.box((16, .3, 12), wall, (-9.5, 2, 6), bevel=0); p.box((16, .3, 12), wall, (9.5, 2, 6), bevel=0); p.box((2.998, .3, 8), wall, (0, 2, 8.45), bevel=0)
    for x in (-1.55, 1.55): p.box((.26, .5, 4.6), tr, (x, 1.95, 2.3), bevel=.04)
    p.box((3.4, .56, .26), tr, (0, 1.95, 4.7), bevel=.04); p.box((3.4, .1, 4.9), p.mat('#ffe7a6', .6, emit=1.6), (0, 4.2, 2.3), bevel=0)
    d = p.group((1.45, 1.75, 0), (0, 0, -.75)); p.box((2.7, .14, 4.35), p.mat('#f0a92e', .4, coat=.5), (1.35, 0, 2.2), bevel=.04, parent=d)
    for z in (1.15, 3.15): p.box((1.9, .08, 1.5), p.mat('#d88f1c', .45, coat=.4), (1.35, -.07, z), bevel=.03, parent=d)
    p.sph(.11, p.mat('#fff3cf', .2, 1), (2.4, -.2, 2.1), parent=d)
    p.box((2.3, 1.2, .06), p.mat('#2d6a6a', .95, bump=.8, scale=120), (0, .3, .03), bevel=.025)
    p.robot((0, .3, .05), -.12, ((-1.05, -.5, 1.95), (1.02, -.25, 1.4))); p.broom((-1.12, -.32, .06), (0, .04, 0), 1.02)
    b = p.group((1.0, -.05, .75)); p.box((.75, .42, .95), p.mat('#2f7f86', .5, coat=.4), (.05, -.05, 0), bevel=.1, parent=b); p.tube([(-.13, -.05, .46), (-.12, -.05, .62), (.22, -.05, .62), (.23, -.05, .46)], .035, p.mat('#23262e', .5), b)
    p.cyl(.42, .8, p.mat('#f3e3c4', .6), (-3.3, .9, .4), r2=.55); p.bush((-3.3, .9, 1.55), (.85, .75, .95), 900, .24)
    p.sun((-.75, .25, .1), 2.2, '#ffe0a0', .1); p.area((-5, -7, 6), (0, 0, 2), 1100, '#ffe9d2', 3.5); p.area((0, 5, 4), (0, 0, 2), 500, '#ffdf8a', 2.5); p.camera((-1.3, -11.5, 2.7), (.05, 0, 2.3), 45, (0, 0, 2.5), 4)
def driver(p):
    p.reset('#243f8f', '#101d4d', .8); p.box((30, 30, .2), p.mat('#2846a8', .4, coat=.4), (0, 0, -.1), bevel=0); p.box((30, .2, 14), p.mat('#2c4fc0', .8), (0, 4, 5), bevel=0)
    g = p.person((-1.75, 0, 1.3), .22, ((-.5, -.85, 1.15), (.5, -.85, 1.4)), cap=False, cloth='#e8583a', legs=True, face=True)
    v = p.group((-1.75, 0, 1.3), (0, 0, .22)); p.box((.94, .42, .42), p.mat('#f4f5fa', .3, coat=.6), (0, -.5, 1.97), bevel=.13, parent=v, seg=8); p.box((.8, .06, .3), p.mat('#11131a', .1, coat=1), (0, -.71, 1.97), bevel=.03, parent=v); p.torus(.53, .05, p.mat('#23262e', .6), (0, -.02, 2.0), parent=v)
    for x, z in ((-.5, 1.15), (.5, 1.4)): p.cyl(.05, .42, p.mat('#11131a', .4), (x, -1.02, z + .05), parent=v); p.torus(.16, .03, p.mat('#7fd4ff', .3, emit=3), (x, -1.02, z + .3), (.5, 0, 0), parent=v)
    p.robot((1.75, .1, 0), -.22, ((-.85, -.75, 2.15), (.85, -.75, 2.4)), 1.0, eyes='#7fd4ff')
    for i in range(6): t = i / 5; p.sph(.075, p.mat('#7fd4ff', .3, emit=5), (-.75 + t * 1.45, -.5, 3.5 + .45 * math.sin(t * PI)))
    p.area((-5, -6, 6), (0, 0, 1.5), 1300, '#fff0e0', 3); p.area((5, -4, 5), (0, 0, 2), 700, '#8fb6ff', 2.5); p.camera((0, -10.5, 2.7), (0, 0, 1.6), 54, (0, -.4, 2), 5)
def queue(p):
    p.reset('#f7c9b0', '#fbe3d3', .8); p.box((40, 40, .2), p.mat('#f0a98a', .6), (0, 0, -.1), bevel=0)
    for i, (h, c) in enumerate(((2.3, '#1f8f6a'), (1.5, '#e8a01c'), (.75, '#8b8691'))): p.box((2.2, 1.9, h), p.mat(c, .4, coat=.5), (-2.35 + i * 2.35, 0, h / 2), bevel=.09)
    for i, (t, h) in enumerate((('2026', 2.3), ('2027', 1.5), ('?', .75))): p.words(t, .72 if i < 2 else .7, p.mat('#ffffff', .4, emit=.4), (-2.35 + i * 2.35, -.97, h / 2), (PI / 2, 0, 0), .02)
    p.robot((-2.35, .1, 2.3), .1, ((-.95, -.4, 1.4), (.95, -.5, 2.7)), .62)
    l = p.laptop((0, .1, 1.58), (0, 0, PI + .15), .85); h = p.group((2.35, .1, .75), scale=.42); 
    p.box((2.6, 2, 1.7), p.mat('#fff4e2', .6), (0, 0, .85), bevel=.05, parent=h); p.mesh([(-1.6, -1.25, 1.7), (1.6, -1.25, 1.7), (1.6, 1.25, 1.7), (-1.6, 1.25, 1.7), (-1.6, 0, 2.9), (1.6, 0, 2.9)], [(0, 1, 5, 4), (2, 3, 4, 5), (1, 2, 5), (3, 0, 4)], p.mat('#c8432a', .6), parent=h); p.box((.6, .1, 1.1), p.mat('#2f7f86', .5), (0, -1.0, .55), bevel=.03, parent=h)
    p.area((-5, -6, 7), (0, 0, 1.5), 1100, '#fff4e8', 3); p.area((5, -4, 5), (0, 0, 1), 450, '#ffd9c0', 3); p.camera((0, -11, 4.3), (0, 0, 1.95), 45, (0, -.5, 1.5), 6)
def tuesday(p):
    p.reset('#6fae8c', '#cfe6c9', .8); 
    for i in range(8):
        for j in range(8): p.box((1.46, 1.46, .1), p.mat('#fbf3e2' if (i + j) % 2 else '#5fa183', .25, coat=.6), (-5.2 + i * 1.5, -4 + j * 1.5, -.05), bevel=.015)
    p.dog((-1.25, .75, 0), .1, 1.05); p.mug((1.3, -1.15, .3), (0, 1.45, .5), .95); w = p.mat('#7a4320', .06, coat=1)
    for x, y, a, b in ((.2, -1.4, .72, .42), (-.35, -1.6, .42, .3), (.75, -1.35, .5, .3), (-.95, -1.35, .16, .12)): p.sph(1, w, (x, y, .012), (a, b, .022))
    p.area((-5, -4, 7), (0, 0, 0), 1100, '#fff2d8', 2.5); p.area((5, 2, 5), (0, 0, 0), 450, '#d8ffe8', 2.5); p.camera((.1, -7.6, 5.3), (.05, -.15, .3), 48, (0, -.4, .3), 6)
def ask(p):
    p.reset('#7a2f6b', '#4a1a45', .8); p.box((30, .2, 30), p.mat('#8f3a7d', .7), (0, 1.0, 0), bevel=0)
    b = p.group((0, 0, 0), (0, .03, 0)); p.box((4.7, .2, 5.0), p.mat('#c98a4b', .5, bump=.3, scale=12, coat=.3), bevel=.09, parent=b); p.box((4.25, .06, 4.4), p.mat('#fffaf0', .7), (0, -.13, -.18), bevel=.02, parent=b); p.box((1.5, .2, .4), p.mat('#c5ccd8', .25, .9), (0, -.2, 2.3), bevel=.07, parent=b)
    for i, t in enumerate(('Who can see?', 'Can I delete it?', 'Who can connect?', 'Updates, how long?', 'What if they close?')):
        z = 1.55 - i * .82; p.sph(.23, p.mat('#e8583a', .35, coat=.5), (-1.72, -.18, z), (1, .3, 1), parent=b); p.words(str(i + 1), .3, p.mat('#ffffff', .4, emit=.4), (-1.72, -.27, z), (PI / 2, 0, 0), .006, b); p.words(t, .36, p.mat('#241529', .5), (-1.32, -.17, z), (PI / 2, 0, 0), .005, b, 'LEFT')
    p.area((-5, -7, 6), (0, 0, 0), 1200, '#fff4ea', 3); p.area((5, -5, 0), (0, 0, 0), 400, '#ffb0e4', 3); p.camera((0, -12, .1), (0, 0, -.35), 55)
PANELS = dict(
    hero=dict(poly=[(-10, -10), (1160, -10), (1080, 905), (-10, 940)], scene=hero, samples=96),
    driver=dict(poly=[(1182, -10), (2010, -10), (2010, 800), (1111, 832)], scene=driver, samples=96),
    queue=dict(poly=[(-10, 962), (715, 939), (755, 1610), (-10, 1610)], scene=queue),
    tuesday=dict(poly=[(737, 938), (1078, 927), (1106, 854), (1345, 846), (1310, 1610), (777, 1610)], scene=tuesday),
    ask=dict(poly=[(1367, 845), (2010, 822), (2010, 1610), (1332, 1610)], scene=ask),
)
T = 'class="o tag" style="font-size:60px;border-width:5px;border-radius:18px;padding:14px 26px;white-space:nowrap;'
OVERLAY = f'''
<div {T}left:32px;top:34px;transform:rotate(-1.5deg)">The first few move in</div>
<div {T}left:1230px;top:676px;transform:rotate(-1.5deg)">2025: a person drove it</div>
<div {T}left:26px;top:1482px;transform:rotate(1deg)">Friends and family first</div>
<div {T}left:772px;top:1476px;transform:rotate(-1deg)">Homes are messy</div>
<div {T}left:1362px;top:1482px;transform:rotate(1deg)">Ask these tonight</div>
'''
