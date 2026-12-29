"""A 2010 iPod appears to run iOS 27. Five panels: hero, object, twist, other side (you), takeaway."""
import math, random
PI = math.pi
def hero(p):
    p.reset('#3a1f7a', '#1a0d3d', .8); p.box((30, 30, .2), p.mat('#a8693a', .4, bump=.35, scale=9, coat=.3), (0, 0, -.1), bevel=0); p.box((30, .2, 16), p.mat('#4a2a9c', .8), (0, 7, 6), bevel=0)
    p.player((0, -.4, .55), (.3, 0, .3), 1.35, screen='#ffffff', emit=5); p.box((2.0, 1.1, .5), p.mat('#7c4a24', .6), (.1, .7, .22), (0, 0, .3), bevel=.05)
    random.seed(4)
    for i in range(34):
        t = (i + .5) / 34; a = i * 2.4; R = .35 + t * 2.7 * math.sqrt(.3 + .7 * random.random()); p.tile((math.cos(a) * R - .05, math.sin(a) * R * .5 + .3, 1.65 + t * 3.5), .27 + t * .5, p.TILES[i % 6], (random.uniform(-.4, .4), random.uniform(-.4, .4), random.uniform(-.6, .6)))
    # old kit around it: earbuds, cable, coins
    w = p.mat('#f4f2ee', .35, coat=.5); p.tube([(-1.5, -1.6, .06), (-2.4, -.9, .06), (-3.4, -1.6, .06), (-3.9, -.4, .06), (-3.0, .3, .06)], .05, w); p.sph(.2, w, (-2.9, .45, .17), (1, 1.2, .9)); p.tube([(-3.4, -1.6, .06), (-4.3, -1.5, .06), (-4.4, -.7, .06)], .05, w); p.sph(.2, w, (-4.4, -.5, .17), (1, 1.2, .9))
    for x, y in ((2.7, -1.5), (3.15, -1.15), (2.85, -.9)): p.cyl(.27, .07, p.mat('#d9a637', .25, 1), (x, y, .04 + .05 * (y > -1)), bevel=.015)
    p.point((0, .1, 2.0), 260, '#e6c8ff', .4); p.area((-5, -6, 6), (0, 0, 1.5), 1300, '#ffe6cf', 3); p.area((6, 1, 5), (0, 0, 2), 800, '#46c8ff', 2); p.camera((.1, -11.2, 5.2), (.25, 0, 1.95), 41, (0, -.5, 1), 3)
def layers(p):
    p.reset('#0f6f73', '#0a4448', .8); p.box((40, 40, .2), p.mat('#0e5b60', .5, coat=.2), (0, 0, -.1), bevel=0)
    st = p.mat('#8d8578', .95, bump=.9, scale=7)
    for i in range(4):
        for j in range(2): p.box((1.05, 2.4, .56), st, (-1.62 + i * 1.08 + (.0 if j else .02), 0, .29 + j * .58), (0, 0, .015 * (i - j)), bevel=.07)
    p.box((4.5, 2.6, .5), p.mat('#ffb21f', .3, emit=.9, coat=.6), (0, 0, 1.6), bevel=.12)
    for i in range(6): x = -1.75 + i * .7; p.cyl(.13, .62, p.mat('#fff0c2', .3, emit=2.5), (x, -.95, 2.12)); p.cyl(.0, .24, p.mat('#fff0c2', .3, emit=2.5), (x, -.95, 2.5), r2=.24) if False else None
    p.box((4.3, 2.4, 1.15), p.mat('#f7f8fc', .25, coat=.7), (0, 0, 2.95), bevel=.16)
    for i in range(6): p.tile((-1.7 + i * .68, -.5 + .3 * (i % 2), 3.88 + .1 * (i % 2)), .56, p.TILES[i], (.1, 0, .1 - .05 * i))
    p.words('iOS 27', .74, p.mat('#1b2140', .4), (0, -1.215, 2.93), (PI / 2, 0, 0), .02); p.words('TRANSLATOR', .4, p.mat('#4a2a00', .5), (0, -1.315, 1.6), (PI / 2, 0, 0), .015); p.box((3.7, .12, .66), p.mat('#3a352d', .6), (0, -1.24, .6), bevel=.05); p.words('OLD iOS 6 CORE', .38, p.mat('#ffffff', .4, emit=.6), (0, -1.31, .6), (PI / 2, 0, 0), .02)
    p.area((-5, -6, 7), (0, 0, 2), 1500, '#fff0dc', 3); p.area((5, -3, 3), (0, 0, 2), 500, '#7fe9ff', 2); p.camera((1.5, -9.0, 3.5), (.0, 0, 1.72), 50, (0, -1.2, 2), 5)
def video(p):
    p.reset('#5c1a35', '#2a0b1a', .7); p.box((30, 12, .2), p.mat('#8a2f4d', .35, coat=.4), (0, .5, -.1), bevel=0); p.box((30, .2, 14), p.mat('#7d2342', .85), (0, 3.4, 5), bevel=0)
    p.monitor((-.15, .3, 0), (0, 0, .1), 1.1, '#25356b', .9); m = p.group((-.15, .18, 1.93), (PI / 2, 0, .1)); d = p.player((-.18, .16, 1.95), (PI / 2, 0, .1), .5, emit=1.6, icons=True)
    p.cyl(.44, .1, p.mat('#ffffff', .3, emit=1.2), (-.1, -.12, 1.92), (PI / 2, 0, .1)); p.cyl(.24, .12, p.mat('#e0243a', .3, emit=.8), (-.07, -.2, 1.92), (PI / 2, PI / 6 + PI / 3, .1), n=3, bevel=0)
    p.magnifier((1.75, -1.0, 1.75), (0, .5, -.15), 1.0); p.area((-4, -6, 5), (0, 0, 1.5), 900, '#ffe6dc', 3); p.area((4, -3, 5), (0, 0, 1), 500, '#ff9ab8', 2); p.camera((.15, -8.2, 2.4), (.15, 0, 1.4), 53, (0, 0, 1.8), 4)
def drawer(p):
    p.reset('#ffd9a0', '#ffca80', .7); wd = p.mat('#c07a3e', .5, bump=.35, scale=10, coat=.2); inn = p.mat('#e7c08c', .7, bump=.2, scale=10)
    p.box((12, 12, .2), wd, (0, 0, -1.2), bevel=0); p.box((6.4, 4.2, .15), inn, (0, 0, -.62), bevel=0)
    for x in (-3.25, 3.25): p.box((.22, 4.6, 1.2), wd, (x, 0, -.1), bevel=.05)
    p.box((6.7, .22, 1.2), wd, (0, 2.2, -.1), bevel=.05); p.box((7.1, .32, 1.5), wd, (0, -2.25, -.12), bevel=.09); p.tube([(-.8, -2.45, .0), (-.6, -2.75, .05), (.6, -2.75, .05), (.8, -2.45, .0)], .09, p.mat('#e2a62c', .22, 1))
    p.player((-1.95, .35, -.35), (0, 0, .28), .92, screen='#29406b', emit=.5); p.phone((.0, .55, -.38), (-PI / 2, 0, -.22), .95, '#31465f', .3); t = p.group((2.0, -.15, -.42), (0, 0, -.1)); p.box((1.75, 2.5, .16), p.mat('#e8eaef', .3, .5), bevel=.07, parent=t); p.box((1.55, 2.2, .02), p.mat('#22304a', .15, emit=.25, coat=1), (0, .03, .085), bevel=.008, parent=t)
    w = p.mat('#f4f2ee', .4, coat=.4); p.tube([(-2.7, -1.6, -.3), (-1.4, -1.35, -.1), (-.3, -1.75, -.25), (.7, -1.25, -.05), (1.4, -1.75, -.3), (2.7, -1.55, -.2)], .07, w); p.box((.3, .45, .16), w, (2.75, -1.35, -.15), (0, 0, .3), bevel=.04); p.cyl(.16, .7, p.mat('#d3202c', .35, coat=.6), (-.95, 1.65, -.35), (PI / 2, 0, 1.2)); p.cyl(.16, .7, p.mat('#1f9d57', .35, coat=.6), (.95, 1.75, -.35), (PI / 2, 0, 1.9))
    p.area((-5, 3, 7), (0, 0, 0), 1100, '#fff2dc', 2.5); p.area((5, -5, 6), (0, 0, 0), 450, '#ffe0b0', 3); p.camera((0, -5.6, 7.4), (0, -.1, -.3), 43, (0, 0, -.2), 5)
def plan(p):
    p.reset('#1746c4', '#0c2a85', .8); p.box((30, 30, .2), p.mat('#1d4fd8', .4, coat=.4), (0, 0, -.1), bevel=0); p.box((30, .2, 14), p.mat('#2458e6', .8), (0, 4.5, 5), bevel=0)
    l = p.group((0, .6, .05), (0, 0, 0)); a = p.mat('#c5ccd8', .28, .9); p.box((5.2, 2.9, .16), a, (0, -1.3, .06), bevel=.07, parent=l); k = p.mat('#1b2030', .5)
    for r in range(4):
        for c in range(12): p.box((.33, .33, .06), k, (-2.05 + c * .373, -.45 - r * .38, .17), bevel=.025, parent=l, seg=2)
    p.box((1.5, .62, .02), p.mat('#aab2c0', .3, .8), (0, -2.25, .145), bevel=.009, parent=l); s = p.group((0, .1, .1), (-.16, 0, 0), parent=l); p.box((5.2, .14, 3.5), a, (0, 0, 1.75), bevel=.06, parent=s); p.box((4.95, .02, 3.25), p.mat('#f6f8ff', .4, emit=.75), (0, -.075, 1.75), bevel=.008, parent=s)
    for i, (n, c) in enumerate((('Diagnose', '#1f9d57'), ('Back up', '#1f9d57'), ('Get a plan', '#1f9d57'), ('You say yes', '#e8791a'))):
        z = 2.92 - i * .77; p.box((.5, .08, .5), p.mat(c, .35, coat=.5), (-1.95, -.13, z), bevel=.035, parent=s); p.tube([(-2.09, -.2, z), (-1.98, -.2, z - .12), (-1.79, -.2, z + .13)], .04, p.mat('#ffffff', .4), s, poly=True); p.words(n, .53, p.mat('#141a30', .5), (-1.45, -.1, z), (PI / 2, 0, 0), .006, s, 'LEFT')
    p.area((-5, -6, 7), (0, 0, 1.5), 1100, '#ffffff', 3); p.area((5, -2, 5), (0, 0, 1), 500, '#9fc4ff', 2); p.camera((0, -9.4, 3.7), (0, 0, 1.35), 50, (0, .3, 1.8), 6)
PANELS = dict(
    hero=dict(poly=[(-10, -10), (1210, -10), (1125, 880), (-10, 830)], scene=hero, samples=96),
    layers=dict(poly=[(1232, -10), (2010, -10), (2010, 850), (1147, 882)], scene=layers, samples=96),
    video=dict(poly=[(-10, 852), (640, 880), (690, 1610), (-10, 1610)], scene=video),
    drawer=dict(poly=[(662, 881), (1330, 896), (1290, 1610), (712, 1610)], scene=drawer),
    plan=dict(poly=[(1352, 897), (2010, 872), (2010, 1610), (1312, 1610)], scene=plan),
)
T = 'class="o tag" style="font-size:62px;border-width:5px;border-radius:18px;padding:14px 26px;white-space:nowrap;'
OVERLAY = f'''
<div {T}left:34px;top:36px;transform:rotate(-1.5deg)">2010 iPod.<br>2026 software?</div>
<div {T}left:1290px;top:738px;transform:rotate(-1.5deg)">How it’s said to work</div>
<div {T}left:28px;top:1405px;transform:rotate(1.5deg);line-height:1.08"><span style="color:#ff8b93">Not proven yet:</span><br>only a video</div>
<div {T}left:716px;top:1480px;transform:rotate(-1deg)">Check your drawer</div>
<div {T}left:1360px;top:1470px;transform:rotate(1deg)">Your first prompt</div>
'''
