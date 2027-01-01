"""Code from two Gemini 4 models was copied over Christmas 2026. Five panels: hero, object, way in, other side, takeaway."""
import math, random
PI = math.pi
def badge(p, loc, rot=(0, 0, 0), s=1, parent=None):
    g = p.group(loc, rot, s, parent); ink = p.mat('#33424d', .6); p.box((1.0, .06, 1.35), p.mat('#f6f3ea', .4, coat=.5), bevel=.028, parent=g); p.box((1.0, .02, .24), p.mat('#d3121f', .4), (0, -.03, .5), bevel=.005, parent=g); p.box((.3, .09, .07), p.mat('#16191f', .5), (0, 0, .6), bevel=.02, parent=g)
    p.sph(.16, ink, (0, -.03, .17), (1, .2, 1), parent=g); p.sph(.29, ink, (0, -.03, -.2), (1, .1, .62), parent=g); p.box((.62, .02, .06), ink, (0, -.03, -.48), bevel=.005, parent=g); p.tube([(0, 0, .6), (-.22, .02, 1.0), (-.12, .05, 1.5), (0, .08, 1.62), (.12, .05, 1.5), (.22, .02, 1.0), (0, 0, .6)], .035, p.mat('#ffb52e', .5), g); return g
def bow(p, loc, s=1, parent=None):
    g = p.group(loc, (0, 0, 0), s, parent); m = p.mat('#d3121f', .3, coat=.5); p.sph(.2, m, (0, 0, .12), (1, 1, .8), parent=g)
    for d in (-1, 1): p.torus(.34, .1, m, (d * .46, 0, .26), (PI / 2, 0, 0), g).scale = (1.25, .75, 1.6); p.box((.7, .26, .05), m, (d * .5, -.2, .04), (0, d * .12, d * -.5), bevel=.02, parent=g)
def hero(p):
    p.reset('#06202e', '#0d3a4a', .7); p.box((40, 40, .2), p.mat('#cfe2ec', .9, bump=.8, scale=6), (0, 6, -.1), bevel=0); st = p.mat('#8b98a4', .28, .85); rd = p.mat('#d3121f', .3, coat=.5)
    for x, y, r in ((-5, 7, 2.6), (1.5, 9, 3.2), (7, 8, 2.8)): p.sph(r, p.mat('#c3d9e6', .9), (x, y, -.9), (1.6, 1, .6))
    for x, y, h in ((-4.2, 5.5, 3.4), (3.9, 6.5, 4.2), (5.9, 5.2, 3.0), (-2.6, 7.5, 4.4)):
        for k in range(4): p.cyl(h * .3 * (1 - k * .2), h * .36, p.mat('#14523a', .8), (x, y, .5 + k * h * .22), r2=.02, n=28)
        p.cyl(.12, .8, p.mat('#4a2f1c', .8), (x, y, .2)); p.sph(.14, p.mat('#ffd257', .3, emit=5), (x, y, .62 + h * .84))
    g = p.group((-.75, .2, 0), (0, 0, .28)); W, D, H, t = 2.9, 2.3, 2.8, .24
    p.box((W, D, t), st, (0, 0, t / 2), bevel=.06, parent=g); p.box((W, D, t), st, (0, 0, H - t / 2), bevel=.06, parent=g); p.box((W, t, H), p.mat('#0f4a35', .5), (0, D / 2 - t / 2, H / 2), bevel=.05, parent=g)
    for d in (-1, 1): p.box((t, D, H), st, (d * (W - t) / 2, 0, H / 2), bevel=.06, parent=g); p.box((.05, .5, H), rd, (d * (W / 2 + .01), 0, H / 2), bevel=.02, parent=g)
    p.box((W + .06, .5, .05), rd, (0, 0, H + .01), bevel=.02, parent=g); p.box((.5, D + .04, .05), rd, (0, 0, H + .02), bevel=.02, parent=g); bow(p, (0, -.1, H + .02), 1.15, g)
    d = p.group((-W / 2, -D / 2, 0), (0, 0, -2.2), parent=g); p.box((W, .28, H), st, (W / 2, .12, H / 2), bevel=.07, parent=d); p.box((W - .5, .1, H - .5), p.mat('#5b6872', .35, .8), (W / 2, .3, H / 2), bevel=.04, parent=d)
    for z in (.7, 1.4, 2.1): p.cyl(.085, .5, p.mat('#e8edf0', .15, 1), (W + .05, .12, z), (0, PI / 2, 0), parent=d)
    badge(p, (-3.22, -3.5, .72), (0, .06, .06), .82)
    random.seed(8); cols = ('#19e884', '#19e884', '#7dffc0', '#ffc53a', '#ffffff')
    for row in range(8):
        u = random.uniform(0, .05)
        while u < 1:
            L = random.uniform(.18, .62); x = -.55 + u * 5.6; y = -.5 - 1.5 * math.sin(min(1, u * 1.6) * PI / 2); z = 1.4 + u * u * 1.9 + (row - 3.5) * .24 * (1 + u * .5); c = random.choice(cols); p.box((L, .1, .12), p.mat(c, .3, emit=1.6), (x, y + random.uniform(-.12, .12), z), (0, -u * .6, -.15), bevel=.04); u += (L + .17) / 5.6
    p.point((-.75, .2, 1.5), 260, '#39ff9a', .4); p.point((1.8, -1.2, .7), 60, '#39ff9a', .5); p.area((-5, -7, 6), (0, 0, 1.3), 1000, '#eaf4ff', 3); p.area((6, 1, 5), (0, 0, 1.5), 600, '#7fc8ff', 2); p.camera((-.4, -11.0, 2.5), (-.55, 0, 1.75), 37, (-.5, -1, 1.5), 4)
def parts(p):
    p.reset('#5a2a86', '#2a1145', .8); p.box((40, 40, .2), p.mat('#6a35a0', .4, coat=.3), (0, 0, -.1), bevel=0)
    p.box((2.2, 1.7, 1.9), p.mat('#12b96a', .3, coat=.6), (-1.45, 0, .95), bevel=.14); p.words('CODE', .66, p.mat('#ffffff', .4, emit=.8), (-1.45, -.88, .78), (PI / 2, 0, 0), .03)
    p.box((2.5, 1.9, 1.9), p.mat('#8d93a3', .4, coat=.4), (1.4, 0, .95), bevel=.14); p.words('WEIGHTS', .49, p.mat('#ffffff', .4, emit=.8), (1.4, -.98, .82), (PI / 2, 0, 0), .03)
    for dx, dy, dz, c in ((.2, .12, .2, '#9ff2cb'), (-.14, -.12, 0, '#ffffff')):
        g = p.group((-1.45 + dx, dy, 2.62 + dz), (0, 0, .06)); p.box((.86, .07, 1.1), p.mat(c, .4, emit=.25), bevel=.03, parent=g); [p.box((w, .03, .08), p.mat('#12a35f', .5), (-.29 + w / 2, -.04, .3 - i * .2), bevel=.01, parent=g) for i, w in enumerate((.56, .4, .58, .32))]
    p.words('?', 1.9, p.mat('#ffc53a', .3, emit=.9, coat=.5), (1.4, -.55, 2.12), (PI / 2, 0, -.08), .12)
    p.area((-5, -6, 7), (0, 0, 1.3), 1300, '#fff2e0', 3); p.area((5, -3, 4), (0, 0, 1), 500, '#c79bff', 2); p.camera((.1, -9.4, 2.9), (0, 0, 1.35), 46, (0, -1, 1.2), 5)
def wayin(p):
    p.reset('#8a1420', '#3d070d', .7); p.box((20, .3, 12), p.mat('#a01a28', .7), (0, 1.1, 3), bevel=0); l = p.padlock((-.1, .2, 1.95), (0, .06, 0), 4.6)
    badge(p, (.62, -.75, 1.75), (0, .14, -.1), 1.05); p.area((-4, -6, 6), (0, 0, 1.8), 1100, '#ffe9d4', 3); p.area((4, -3, 3), (0, 0, 1.8), 420, '#ff8a7a', 2); p.camera((0, -8.4, 2.1), (0, 0, 1.75), 46, (.3, -.7, 1.7), 4)
def racks(p):
    p.reset('#12305c', '#0a1a36', .7); p.box((20, 20, .1), p.mat('#16335f', .25, coat=.5), (0, 0, -.05), bevel=0); [p.rack((x, 1.4, 0), 0, 1) for x in (-1.5, 0, 1.5)]
    p.padlock((0, -.6, 1.25), (0, 0, 0), 2.7); p.area((-3, -5, 5), (0, 0, 1), 1100, '#eaf1ff', 2); p.area((4, -2, 4), (0, 0, 1), 500, '#5fb0ff', 2); p.camera((.0, -7.6, 2.1), (0, 0, 1.55), 43, (0, -.6, 1.3), 3.2)
def passkey(p):
    p.reset('#ffce7a', '#ffb648', .7); p.box((30, 30, .2), p.mat('#f0a13a', .5, coat=.3), (0, 0, -.1), bevel=0); f = p.phone((0, 0, 1.75), (-.06, 0, .1), 1.25, '#123a6b', .6); w = p.mat('#7dffc0', .3, emit=1.8)
    def arc(rx, rz, a0, a1, cz=.2): p.tube([(math.cos(a0 + (a1 - a0) * k / 24) * rx, -.12, cz + math.sin(a0 + (a1 - a0) * k / 24) * rz) for k in range(25)], .026, w, f)
    arc(.5, .66, -.55, PI + .1); arc(.395, .53, -.2, PI + .75); arc(.29, .4, -.9, PI + .2); arc(.185, .27, -.3, PI + 1.0); arc(.08, .13, -1.2, PI + .5); p.tube([(0, -.12, .2), (.02, -.12, 0), (-.03, -.12, -.2)], .026, w, f)
    p.box((.95, .03, .26), p.mat('#19e884', .3, emit=.8), (0, -.1, -.92), bevel=.012, parent=f); k = p.mat('#e2a62c', .2, 1); g = p.group((1.3, -.7, .75), (0, .5, -.2)); p.torus(.3, .09, k, (0, 0, .3), (PI / 2, 0, 0), g); p.box((.14, .12, .95), k, (0, 0, -.42), bevel=.03, parent=g); [p.box((.28, .1, .12), k, (.16, 0, z), bevel=.025, parent=g) for z in (-.55, -.8)]
    p.area((-4, -6, 6), (0, 0, 1.5), 1000, '#fff6e6', 3); p.area((5, -3, 4), (0, 0, 1), 380, '#ffd9a0', 2); p.camera((.1, -8.2, 2.5), (.1, 0, 1.62), 45, (0, -.2, 1.8), 4)
PANELS = dict(
    hero=dict(poly=[(-10, -10), (1210, -10), (1125, 880), (-10, 830)], scene=hero, samples=96),
    parts=dict(poly=[(1232, -10), (2010, -10), (2010, 850), (1147, 882)], scene=parts, samples=96),
    wayin=dict(poly=[(-10, 852), (640, 880), (690, 1610), (-10, 1610)], scene=wayin),
    racks=dict(poly=[(662, 881), (1330, 896), (1290, 1610), (712, 1610)], scene=racks),
    passkey=dict(poly=[(1352, 897), (2010, 872), (2010, 1610), (1312, 1610)], scene=passkey),
)
T = 'class="o tag" style="font-size:60px;border-width:5px;border-radius:18px;padding:14px 26px;white-space:nowrap;'
OVERLAY = f'''
<div {T}left:34px;top:34px;transform:rotate(-1.5deg)">Copied over Christmas</div>
<div {T}left:1262px;top:700px;transform:rotate(-1.5deg);line-height:1.08"><span style="color:#7dffc0">Code: copied.</span><br><span style="color:#ffc53a">Weights: not said</span></div>
<div {T}left:28px;top:1405px;transform:rotate(1.5deg);line-height:1.08">The weak spot:<br>a staff credential</div>
<div {T}left:716px;top:1405px;transform:rotate(-1deg);line-height:1.08">User data: no sign<br>it was reached</div>
<div {T}left:1390px;top:1470px;transform:rotate(1deg)">Add a passkey</div>
'''
