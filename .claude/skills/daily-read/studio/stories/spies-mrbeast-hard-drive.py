"""The suspected spies who got a hard drive full of MrBeast. Nine panels, read left to right, top to bottom."""
import math
PI = math.pi
def park(p):
    p.reset('#4a98e6', '#cfe6f7', .9); p.sun((.85, .1, -.75), 4.2); p.box((40, 40, .1), p.mat('#4d8f35', .9), (0, 8, -.05), bevel=0); p.grass(-5, 5, -2.5, 5, 42000, .16)
    p.duffel((.55, -.75, .5), (0, 0, .1), 1.05); p.person((-.35, .35, .12), .12, hands=((-.25, -.85, .95), (.62, -.82, .92)), lean=.3, turn=.5, look=(1, .1), cloth='#39435a')
    p.bush((-2.35, -.5, .8), (1.25, .9, 1.5), 4200, .17); p.bush((-1.6, -1.75, .1), (1.1, .6, .75), 2600, .16); p.bush((-1.7, 1.7, 1.6), (1.6, .8, 1.9), 3800, .18); p.bush((2.5, 1.7, .4), (1.1, .8, .8), 2200, .15)
    p.clocktower((4.9, 17, 0), .66); p.box((9, 2, 3.2), p.mat('#cda978', .85), (1.6, 18, 1.6), bevel=.05); [p.cyl(.35, 1.6, p.mat('#55606b', .5), (x, 17.4, 3.9), r2=.02, n=4) for x in (-1.5, .4, 2.3, 4)]
    p.lamppost((2.5, 5.2, 0), .95); [p.tree((x, 13, 0), 2, 1.5) for x in (-2, 9.5)]; p.cloud((-1, 40, 15), 2.6); p.cloud((13, 42, 11), 2.2)
    p.area((3, -5, 3.5), (0, 0, 1.3), 420, '#ffe9cc', 3); [p.box((.28, .1, 1.5), p.mat('#5a4a3a', .5), (-2.3 + i * .75, 16.95, 1.7), bevel=.02) for i in range(11)]; p.camera((.6, -7.4, 1.9), (.6, 0, 1.33), 39, (0, -.2, 1.6), 1.8)
def drive(p):
    p.reset('#20242e', '#10131a', .5); c = p.mat('#39404f', .95, bump=.8, scale=60); o = p.box((14, 14, .3), c, (0, 0, -.32), bevel=0)
    for i in range(7): p.tube([(-5, -3.2 + i * 1.1, -.2), (-1.5, -3 + i * 1.12, -.08), (2, -3.3 + i * 1.1, -.2), (5, -3 + i * 1.1, -.05)], .14, c)
    p.harddrive((-.62, .05, .1), (0, 0, .16), 1.25, [('SECRET FILES', .115, .745, '#ffffff'), ('4K', .52, .3, '#15181f'), ('VIDEOS', .22, -.08, '#15181f'), ('not spy stuff', .11, -.36, '#d3202c')]); p.tracker((1.22, -.3, .12), (0, 0, -.2), 1.15); p.point((1.22, -.3, 1.1), 16, '#39ff6a')
    p.padlock((1.2, 1.1, .1), (-PI / 2 + .25, 0, .5), 1.25); p.area((-3.5, 2.5, 5), (0, 0, 0), 900, '#fff1dc', 2); p.area((4, 3, 3), (0, 0, 0), 520, '#6fa8ff', 2); p.camera((.12, -3.1, 6.6), (.16, .1, 0), 50, (-.6, 0, .3), 4)
def route(p):
    p.reset('#132340', '#0a1426', .6); R = [(-4.6, -2.7, 0), (-3.1, -1.7, 0), (-3.7, .1, 0), (-1.5, .9, 0), (-.6, 2.5, 0), (1.2, 1.5, 0), (2.4, 2.4, 0), (4.6, 1.5, 0)]
    p.city(28, 20, .56, R, lambda x: -1.55 + .95 * math.sin(x * .72 + .6)); p.pin((4.6, 1.5, .15), .85, emit=.6); p.pin((-4.6, -2.7, .15), .5, '#ffffff', .4); p.duffel((-1.5, .9, .62), (0, 0, .3), .42, lock=False); p.plane((3.4, -1.9, 2.0), (0, -.2, -.5), .42)
    p.sun((.6, .3, .8), 5.5, '#cfe0ff'); p.point((4.6, 1, 1.4), 40, '#ff4a4a'); p.camera((0, -8.4, 9.2), (0, 1.0, 0), 36, (0, 0, 0), 5)
def station(p):
    p.reset('#27324a', '#4b5670', .5); w = p.mat('#e9e2d2', .35, coat=.6); g = p.mat('#1d7a58', .3, coat=.6); st = p.mat('#8b8f98', .8, bump=.3); y = p.mat('#ffd23a', .6)
    for i in range(16): p.box((4.4, .5, .3), st, (0, 1 + i * .48, -.15 - i * .27), bevel=.02); p.box((4.4, .05, .04), y, (0, .77 + i * .48, .0 - i * .27), bevel=0)
    p.box((4.4, 5, .3), st, (0, -1.7, -.15), bevel=.02)
    for s in (-1, 1):
        p.box((.3, 16, 12), w, (s * 2.35, 5, -.6), bevel=0); p.box((.05, 16, .3), g, (s * 2.18, 5, 1.0), bevel=.01); p.tube([(s * 2.0, -.5, 1.05), (s * 2.0, .8, 1.0), (s * 2.0, 8.4, -3.3)], .06, p.mat('#d8dde4', .15, 1), poly=True)
        for i in range(24):
            for j in range(9): p.box((.02, .02, 6), p.mat('#b9b09c', .6), (s * 2.195, -1 + i * .5, 1), bevel=0) if j == 0 else None
    p.box((5, .3, 9), w, (0, 9.4, -3), bevel=0); p.box((4.6, .22, .95), p.mat('#173f9e', .3, emit=.5, coat=.5), (0, 2.6, 4.0), bevel=.05); p.box((4.66, .2, 1.05), p.mat('#ffffff', .4), (0, 2.64, 4.0), bevel=.05); p.words('STATION', .62, p.mat('#ffffff', .4, emit=1.6), (0, 2.47, 4.0), (PI / 2, 0, 0))
    p.person((-.1, .35, 1.12), PI + .12, hands=((-.72, -.15, .25), (.55, -.3, .55)), legs=True, scale=.94, cloth='#39435a'); p.duffel((.75, .1, 1.0), (.1, .1, 1.25), .82, lock=False); p.tube([(.75, .1, 1.45), (.3, -.3, 2.2), (-.35, .1, 2.35), (-.5, .75, 1.6)], .05, p.mat('#3b404c', .8))
    p.area((0, 7.5, .6), (0, 2, -.8), 900, '#ffc46b', 2.4); p.area((-2.5, -4, 5), (0, .5, 1), 700, '#ffe5c4', 2); p.camera((.45, -7.0, 3.3), (.05, 1.2, 1.95), 42, (0, .3, 1.7), 3)
def tipline(p):
    p.reset('#39455e', '#1a2130', .6); p.box((14, .2, 9), p.mat('#35507f', .8), (0, 1.8, 0), bevel=0); pa = p.mat('#f0eadb', .8, bump=.15); ik = p.mat('#1c1e24', .7)
    n = p.group((1.5, .75, .05), (0, .06, -.1)); p.box((2.7, .05, 3.5), pa, bevel=.01, parent=n); p.words('THE NEWS', .42, ik, (0, -.035, 1.4), (PI / 2, 0, 0), .003, n); p.box((2.4, .01, .03), ik, (0, -.03, 1.13), bevel=0, parent=n); p.words('TIP LINE', .5, p.mat('#d3202c', .6), (0, -.035, .75), (PI / 2, 0, 0), .003, n); p.words('Got a secret? Message us:', .165, ik, (0, -.035, .38), (PI / 2, 0, 0), .002, n); p.box((2.1, .02, .4), p.mat('#ffe04a', .7), (0, -.03, .02), bevel=.008, parent=n); p.words('@newstips', .25, ik, (0, -.045, .02), (PI / 2, 0, 0), .002, n)
    for i in range(7): p.box((2.2 - (i % 3) * .3, .01, .05), p.mat('#9a968c', .8), (-.05 * (i % 3) - .05, -.03, -.45 - i * .17), bevel=0, parent=n)
    f = p.phone((-1.2, 0, 0), (0, -.06, .16), 1.12, '#1b4fe0', .55); p.cyl(.36, .06, p.mat('#ffffff', .4, emit=.5), (0, -.11, .78), (PI / 2, 0, 0), parent=f); p.sph(.13, p.mat('#1b4fe0', .4), (0, -.15, .86), (1, .3, 1), parent=f); p.sph(.22, p.mat('#1b4fe0', .4), (0, -.15, .6), (1, .2, .55), parent=f)
    p.words('@newstips', .175, p.mat('#ffffff', .4, emit=1), (0, -.1, .25), (PI / 2, 0, 0), .002, f); p.bubble((.85, .24), (-.18, -.12, -.12), '#ffffff', f); p.bubble((.7, .24), (.24, -.12, -.5), '#7fd0ff', f, 1); p.bubble((.95, .24), (-.14, -.12, -.88), '#ffffff', f)
    for k, x, z, w in ((0, -.18, -.12, .6), (1, .24, -.5, .46), (2, -.14, -.88, .7)): p.box((w, .01, .05), p.mat('#7c8596', .7), (x, -.178, z), bevel=0, parent=f)
    gl = p.mat('#1d212b', .5, bump=.35, scale=90, coat=.2)
    for i in range(4): z = .62 - i * .36; p.tube([(-3.3, .55, z - .2), (-2.45, .3, z), (-2.2, -.12, z + .02), (-1.98 + .05 * (i % 2), -.3, z - .02)], .155, gl, radii=[1.1, 1.1, 1, .85])
    p.sph(.8, gl, (-3.1, .5, -.1), (1, .5, 1.15)); p.tube([(-5.2, .9, -2.4), (-4, .75, -1.2), (-3.1, .55, -.2)], .5, p.mat('#1c1f28', .9, bump=.3))
    p.area((-3, -5, 4), (0, 0, 0), 900, '#fff0dc', 3); p.area((5, -3, 3), (1, 0, 0), 500, '#8fb8ff', 2); p.camera((.0, -8.6, .3), (.0, 0, -.02), 50)
def hacker(p):
    p.reset('#0a1230', '#050914', .5); p.box((16, .2, 9), p.mat('#1a2a5e', .7), (0, 3.4, 2), bevel=0); [p.box((.9, .1, .08), p.mat('#4f7dff', .4, emit=3), (x, 3.2, z), bevel=.02) for x, z in ((-3.4, 3.3), (-2.2, 2.7), (-3.2, 2.1), (3.6, 1.2), (2.7, .7))]
    p.box((9, 2.6, .2), p.mat('#2a2f3d', .4, coat=.3), (0, -.7, -.12), bevel=.05); p.person((-.75, .55, -.1), .05, hands=((-.42, -.95, .3), (.42, -.95, .3)), hood=True, gloves=True, cloth='#4a5a86', scale=1.12); l = p.laptop((-.55, -.85, .02), (0, 0, -.5), .82)
    p.point((-.72, -.35, .75), 130, '#9fd0ff', .3); p.cyl(.2, .42, p.mat('#d3202c', .3, coat=.6), (1.0, -1.0, .2)); p.torus(.13, .035, p.mat('#d3202c', .3, coat=.6), (1.22, -1.0, .2), (PI / 2, 0, 0))
    p.area((3.5, 2.4, 4), (-.7, .4, 1.6), 1100, '#4f7dff', 1.5); p.area((-4, 1.5, 3), (-.7, .4, 1.6), 1000, '#c05bff', 1.5); p.area((1, -5, 3), (-.5, 0, 1), 320, '#dfe8ff', 2); p.camera((.4, -6.4, 1.9), (.4, 0, 1.25), 42, (-.7, 0, 1.6), 3)
def clues(p):
    p.reset('#141c33', '#0a0f1e', .5); p.box((20, 20, .1), p.mat('#1a2340', .25, coat=.5), (0, 0, -.05), bevel=0); [p.rack((x, 1.6, 0), 0, 1) for x in (1.25, 2.65, 4.05)]
    c = p.group((1.95, -.55, 1.0), (0, 0, -.12)); p.cyl(.92, .22, p.mat('#d3202c', .3, coat=.7), rot=(PI / 2, 0, 0), parent=c, bevel=.05); p.cyl(.78, .24, p.mat('#fffdf4', .4, emit=.25), (0, -.01, 0), (PI / 2, 0, 0), parent=c); k = p.mat('#15181f', .5)
    for i in range(12): p.box((.05, .03, .14), k, (math.sin(i * PI / 6) * .65, -.14, math.cos(i * PI / 6) * .65), (0, i * PI / 6, 0), bevel=0, parent=c)
    p.box((.07, .03, .42), k, (-.13, -.15, .13), (0, -.8, 0), bevel=.01, parent=c); p.box((.05, .03, .58), k, (0, -.16, .27), bevel=.01, parent=c); p.sph(.07, k, (0, -.16, 0), parent=c)
    p.area((-3, -4, 5), (1.5, 0, 1), 1100, '#dfe9ff', 2); p.area((5, -2, 3), (2, 0, 1), 700, '#ff6a5a', 1.5); p.camera((.55, -6.6, 1.9), (.55, 0, 1.45), 40, (1.9, -.6, 1), 3.2)
def home(p):
    p.reset('#26407c', '#f0a27a', .75); p.box((60, 60, .1), p.mat('#3c6338', .95), (0, 10, -.05), bevel=0); p.grass(-7, 7, -4, 0, 30000, .12, ('#3f7a3a', '#578f43', '#2f6433')); p.box((60, 2.2, .04), p.mat('#3b3f49', .85, bump=.3), (0, -4.6, .02), bevel=0); p.box((1.2, 3, .06), p.mat('#b8ad9b', .9), (.3, -2.6, .02), bevel=.01)
    p.house((.2, 0, 0), .14, 1); p.tree((-3.9, .6, 0), 2.7, 1.5, n=4200); p.tree((5.2, 3, 0), 2.2, 1.3); [p.bush((x, -2.0, .3), (.62, .42, .5), 1300, .11) for x in (-2.2, -1.3, 1.9, 2.8)]
    p.pin((.2, -.6, 4.9), .95, emit=.7); p.plane((4.6, 5, 6.9), (0, -.22, PI + .35), 1.0); t = p.mat('#d5dae2', .5); p.cyl(.45, 6.2, t, (8.6, 12, 3.1), r2=.36); p.cyl(.75, .9, p.mat('#7fe0ff', .2, emit=1.6), (8.6, 12, 6.6), r2=1.0); p.cyl(1.08, .22, t, (8.6, 12, 7.15))
    p.sun((1.1, .1, -.9), 1.5, '#ffb48a', .1); p.point((.2, -2.8, 1.6), 90, '#ffc861', .5); p.area((-6, -8, 6), (0, 0, 2), 1800, '#c3d2ff', 4); p.camera((.6, -15.2, 2.9), (.6, 0, 2.75), 44)
def steps(p):
    p.reset('#ffe9c4', '#ffd79a', .7); p.box((14, 14, .2), p.mat('#c98a4b', .55, bump=.25, scale=12), (0, 0, -.1), bevel=0); p.box((4.1, 4.5, .08), p.mat('#7c4a24', .5, coat=.3), (-.35, 0, .05), (0, 0, .03), bevel=.04); p.box((3.8, 4.2, .02), p.mat('#fffaf0', .85), (-.35, -.06, .11), (0, 0, .03), bevel=.004); p.box((1.3, .34, .14), p.mat('#c9ced6', .2, 1), (-.42, 2.1, .16), (0, 0, .03), bevel=.05)
    for y in (.62, -.3, -1.22): p.box((.42, .42, .05), p.mat('#21b35a', .4, coat=.5), (-1.85, y, .15), (0, 0, .03), bevel=.07); p.tube([(-1.95, y, .19), (-1.88, y - .09, .19), (-1.73, y + .11, .19)], .03, p.mat('#ffffff', .4), poly=True)
    p.padlock((2.25, -1.15, .3), (-PI / 2 + .45, .1, -.25), 2.1); k = p.mat('#e2a62c', .22, 1); p.torus(.24, .07, k, (2.25, .75, .12)); p.box((.12, .85, .09), k, (2.32, .15, .12), (0, 0, .08), bevel=.02); [p.box((.2, .1, .08), k, (2.45, y, .12), bevel=.02) for y in (-.18, -.02)]
    p.area((-4, 4, 6), (0, 0, 0), 950, '#fff0d4', 2); p.camera((.12, -1.0, 8.2), (.12, 0, 0), 50)
PANELS = dict(
    park=dict(poly=[(-10, -10), (842, -10), (770, 585), (-10, 545)], scene=park, samples=96),
    route=dict(poly=[(1376, -10), (2010, -10), (2010, 560), (1330, 540)], scene=route),
    station=dict(poly=[(-10, 560), (560, 590), (610, 1085), (-10, 1030)], scene=station),
    tipline=dict(poly=[(575, 600), (1365, 575), (1390, 1050), (625, 1085)], scene=tipline),
    hacker=dict(poly=[(1385, 560), (2010, 578), (2010, 1030), (1408, 1050)], scene=hacker),
    clues=dict(poly=[(-10, 1045), (690, 1108), (650, 1610), (-10, 1610)], scene=clues),
    home=dict(poly=[(705, 1100), (1345, 1070), (1310, 1610), (665, 1610)], scene=home, samples=96),
    steps=dict(poly=[(1360, 1068), (2010, 1045), (2010, 1610), (1325, 1610)], scene=steps),
    drive=dict(poly=[(850, 55), (1290, 20), (1400, 300), (1300, 610), (850, 595), (765, 330)], scene=drive, samples=96),
)
OVERLAY = '''
<div class="o tag" style="left:24px;top:496px;transform:rotate(1deg);font-size:32px">The pickup, in a London park</div>
<div class="o tag" style="left:890px;top:40px;transform:rotate(-4deg);font-size:32px">Really full of<br>MrBeast videos</div>
<div class="o tag" style="left:1100px;top:530px;transform:rotate(3deg);font-size:32px">Hidden GPS tracker</div>
<div class="o tag" style="left:1490px;top:26px;transform:rotate(1.5deg);font-size:40px;white-space:nowrap">3 hours across London</div>
<div class="o tag" style="left:22px;top:966px;transform:rotate(3deg);font-size:32px">Away by Underground</div>
<div class="o stamp" style="left:632px;top:950px;transform:rotate(-7deg);background:#fff">TAKEN OVER</div>
<div class="o tag" style="left:1085px;top:1012px;transform:rotate(-2deg);font-size:32px;z-index:3">Same name, new owner</div>
<div class="o say" style="left:1700px;top:612px;width:280px;transform:rotate(2deg);font-size:35px">“Enjoy the tourist stuff, my friend.”</div>
<div class="o" style="left:34px;top:1130px;transform:rotate(3deg);width:300px"><div style="font-weight:850;font-size:42px;line-height:1.04">Hewa’s clues point to China</div><div style="font-weight:650;font-size:32px;line-height:1.5;margin-top:14px">Device language<br>Office hours<br>Servers</div><div class="tag" style="font-size:30px;margin-top:18px;display:inline-block;background:#d3202c">Not proven</div></div>
<div class="o tag" style="left:690px;top:1528px;transform:rotate(-1deg);font-size:32px">Tracker stops near City Airport</div>
<div class="o ink" style="left:1428px;top:1140px;transform:rotate(-1.7deg);width:430px"><div style="font-weight:850;font-size:34px;margin-bottom:30px;white-space:nowrap">Your 10-minute check</div><div style="padding-left:62px;height:109px">Find where your old<br>details still show</div><div style="padding-left:62px;height:109px">Keep key accounts<br>awake</div><div style="padding-left:62px">Turn on a PIN and<br>Registration Lock</div></div>
'''
