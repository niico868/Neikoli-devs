"""Free 3D prop studio for daily-read collages. Blender (bpy) + Cycles, no image service, no paid tools.
Z is up, characters face -Y (towards the camera). Every prop is original and unbranded."""
import bpy, math, random
from mathutils import Vector as V, Euler, noise
PI = math.pi
_m = {}

def reset(top='#7fb4e8', horizon='#dbe9f5', strength=1.0):
    bpy.ops.wm.read_factory_settings(use_empty=True); _m.clear(); random.seed(7)
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear()
    o = nt.nodes.new('ShaderNodeOutputWorld'); b = nt.nodes.new('ShaderNodeBackground'); r = nt.nodes.new('ShaderNodeValToRGB')
    s = nt.nodes.new('ShaderNodeSeparateXYZ'); t = nt.nodes.new('ShaderNodeTexCoord')
    r.color_ramp.elements[0].color = rgb(horizon); r.color_ramp.elements[1].color = rgb(top); r.color_ramp.elements[1].position = .45
    nt.links.new(t.outputs['Generated'], s.inputs[0]); nt.links.new(s.outputs['Z'], r.inputs[0]); nt.links.new(r.outputs[0], b.inputs[0]); nt.links.new(b.outputs[0], o.inputs[0]); b.inputs[1].default_value = strength

def rgb(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (1,)

def mat(color, rough=.5, metal=0, emit=0, sss=0, bump=0, scale=40, coat=0, vary=False):
    k = (color, rough, metal, emit, sss, bump, scale, coat, vary)
    if k in _m: return _m[k]
    m = bpy.data.materials.new(color); m.use_nodes = True; nt = m.node_tree; p = nt.nodes['Principled BSDF']; I = p.inputs
    I['Base Color'].default_value = rgb(color); I['Roughness'].default_value = rough; I['Metallic'].default_value = metal
    if emit: I['Emission Color'].default_value = rgb(color); I['Emission Strength'].default_value = emit
    if sss: I['Subsurface Weight'].default_value = sss; I['Subsurface Radius'].default_value = (.12, .05, .03)
    if coat: I['Coat Weight'].default_value = coat; I['Coat Roughness'].default_value = .08
    if bump:
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = 6
        b = nt.nodes.new('ShaderNodeBump'); b.inputs['Strength'].default_value = bump; b.inputs['Distance'].default_value = .02
        nt.links.new(n.outputs[0], b.inputs['Height']); nt.links.new(b.outputs[0], I['Normal'])
    if vary:
        a = nt.nodes.new('ShaderNodeAttribute'); a.attribute_name = 'tint'; nt.links.new(a.outputs['Color'], I['Base Color'])
    _m[k] = m; return m

def put(o, m=None, parent=None, smooth=True):
    if m: o.data.materials.clear(); o.data.materials.append(m)
    if parent: o.parent = parent
    if smooth and o.type == 'MESH': o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons))
    return o
def group(loc=(0, 0, 0), rot=(0, 0, 0), scale=1, parent=None):
    e = bpy.data.objects.new('g', None); bpy.context.collection.objects.link(e); e.location = loc; e.rotation_euler = rot; e.scale = (scale,) * 3; e.parent = parent; return e
def box(size, m, loc=(0, 0, 0), rot=(0, 0, 0), bevel=.03, parent=None, seg=5):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object; o.data.transform(__import__('mathutils').Matrix.Diagonal((*size, 1)))
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = min(bevel, min(size) * .499); b.segments = seg; b.harden_normals = False
    return put(o, m, parent, bool(bevel))
def sph(r, m, loc=(0, 0, 0), scale=(1, 1, 1), rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=28, radius=r, location=loc, rotation=rot); o = bpy.context.object; o.scale = scale; return put(o, m, parent)
def cyl(r, h, m, loc=(0, 0, 0), rot=(0, 0, 0), r2=None, bevel=.01, parent=None, n=48):
    bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=r, radius2=r if r2 is None else r2, depth=h, location=loc, rotation=rot); o = bpy.context.object
    if bevel: b = o.modifiers.new('b', 'BEVEL'); b.width = bevel; b.segments = 3; b.limit_method = 'ANGLE'
    put(o, m, parent, n > 12)
    if n > 12: o.modifiers.new('n', 'WEIGHTED_NORMAL')
    return o
def torus(R, r, m, loc=(0, 0, 0), rot=(0, 0, 0), parent=None):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=64, minor_segments=16, location=loc, rotation=rot); return put(bpy.context.object, m, parent)
def tube(pts, r, m, parent=None, cyclic=False, radii=None, poly=False):
    c = bpy.data.curves.new('t', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = r; c.bevel_resolution = 6; c.use_fill_caps = True; c.resolution_u = 14
    if poly:
        s = c.splines.new('POLY'); s.points.add(len(pts) - 1)
        for i, p in enumerate(pts): s.points[i].co = (*p, 1)
    else:
        s = c.splines.new('BEZIER'); s.bezier_points.add(len(pts) - 1)
        for i, p in enumerate(pts): q = s.bezier_points[i]; q.co = p; q.handle_left_type = q.handle_right_type = 'AUTO'; q.radius = radii[i] if radii else 1
    s.use_cyclic_u = cyclic; o = bpy.data.objects.new('t', c); bpy.context.collection.objects.link(o); c.materials.append(m); o.parent = parent; return o
def words(s, size, m, loc=(0, 0, 0), rot=(0, 0, 0), depth=.01, parent=None, align='CENTER', font=None):
    c = bpy.data.curves.new('w', 'FONT'); c.body = s; c.size = size; c.extrude = depth; c.align_x = align; c.align_y = 'CENTER'
    f = font or __import__('os').path.expanduser('~/studio/bold.ttf')
    if __import__('os').path.exists(f): c.font = bpy.data.fonts.load(f, check_existing=True)
    o = bpy.data.objects.new('w', c); bpy.context.collection.objects.link(o); o.location = loc; o.rotation_euler = rot; c.materials.append(m); o.parent = parent; return o
def mesh(verts, faces, m, tints=None, parent=None, smooth=False):
    d = bpy.data.meshes.new('m'); d.from_pydata(verts, [], faces); o = bpy.data.objects.new('m', d); bpy.context.collection.objects.link(o)
    if tints: a = d.attributes.new('tint', 'FLOAT_COLOR', 'FACE'); a.data.foreach_set('color', [x for t in tints for x in t])
    return put(o, m, parent, smooth)
def melt(objs, m, parent=None, voxel=.035, wrinkle=.02):
    """Fuse shapes into one soft cloth-like form."""
    dg = bpy.context.evaluated_depsgraph_get(); vs, fs = [], []
    for o in objs:
        e = o.evaluated_get(dg); d = e.to_mesh(); n = len(vs); vs += [o.matrix_basis @ v.co for v in d.vertices]; fs += [[n + i for i in p.vertices] for p in d.polygons]; e.to_mesh_clear()
    for o in objs: bpy.data.objects.remove(o)
    o = mesh(vs, fs, m, parent=parent, smooth=True); r = o.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = voxel; r.use_smooth_shade = True
    s = o.modifiers.new('s', 'SMOOTH'); s.factor = .5; s.iterations = 6
    if wrinkle: t = bpy.data.textures.new('c', 'CLOUDS'); t.noise_scale = .22; d = o.modifiers.new('d', 'DISPLACE'); d.texture = t; d.strength = wrinkle * 3; d.mid_level = .5
    return o

# ---------- nature ----------
def _leaves(points, size, cols, m=None, parent=None):
    vs, fs, ts = [], [], []; pal = [rgb(c) for c in cols]
    for p, nrm in points:
        q = V(nrm).to_track_quat('Z', 'Y').to_euler(); q = Euler((q.x + random.uniform(-.8, .8), q.y + random.uniform(-.8, .8), q.z + random.uniform(0, 6.3))); M = q.to_matrix(); k = size * random.uniform(.6, 1.25); n = len(vs)
        for x, y, z in ((0, 0, 0), (.3, .3, .1), (.34, .62, .08), (0, 1.05, -.06), (-.34, .62, .08), (-.3, .3, .1), (0, .5, 0)): vs.append(V(p) + M @ V((x * k, y * k, z * k)))
        fs += [(n, n + 1, n + 6), (n + 1, n + 2, n + 6), (n + 2, n + 3, n + 6), (n + 3, n + 4, n + 6), (n + 4, n + 5, n + 6), (n + 5, n, n + 6)]
        c = random.choice(pal); g = random.uniform(.7, 1.2); ts += [(c[0] * g, c[1] * g, c[2] * g, 1)] * 6
    return mesh(vs, fs, m or mat('#4f9a35', .45, vary=True), ts, parent, True)
def bush(loc, r=(1, 1, 1), n=2600, leaf=.13, cols=('#3d8f2f', '#5cb03c', '#2c6f2b', '#86c74a'), parent=None):
    sph(1, mat('#173d18', .9), loc, [x * .86 for x in r], parent=parent); P = []
    for _ in range(n):
        d = V((random.gauss(0, 1), random.gauss(0, 1), random.gauss(0, 1))).normalized(); k = random.uniform(.86, 1.04) + .12 * noise.noise(d * 2.4)
        P.append((V(loc) + V((d.x * r[0], d.y * r[1], d.z * r[2])) * k, d))
    return _leaves(P, leaf, cols, parent=parent)
def tree(loc, h=2.6, r=1.1, cols=('#3f8c35', '#5aa63f', '#2f7030'), leaf=.16, n=2400):
    x, y, z = loc; tube([(x, y, z), (x + .05, y, z + h * .5), (x, y, z + h)], .13, mat('#5b3f2a', .9, bump=.5))
    bush((x, y, z + h), (r, r, r * 1.05), n, leaf, cols)
def grass(x0, x1, y0, y1, n=26000, h=.13, cols=('#5da63a', '#78bd45', '#3f8a30')):
    vs, fs, ts = [], [], []; pal = [rgb(c) for c in cols]
    for _ in range(n):
        x, y = random.uniform(x0, x1), random.uniform(y0, y1); a = random.uniform(0, 6.3); k = h * random.uniform(.5, 1.3); w = .012; i = len(vs); dx, dy = math.cos(a), math.sin(a)
        vs += [(x - dx * w, y - dy * w, 0), (x + dx * w, y + dy * w, 0), (x + dy * k * .4, y - dx * k * .4, k)]; fs.append((i, i + 1, i + 2)); c = random.choice(pal); ts.append(c)
    return mesh(vs, fs, mat('#5da63a', .6, vary=True), ts)
def cloud(loc, s=1):
    m = mat('#ffffff', 1, emit=.35)
    for i in range(7): sph(random.uniform(.5, .95) * s, m, (loc[0] + (i - 3) * .62 * s, loc[1] + random.uniform(-.3, .3), loc[2] + random.uniform(-.12, .35) * s), (1, .8, .72))

# ---------- people ----------
def person(loc=(0, 0, 0), rot=0, hands=((-.45, -.8, .5), (.45, -.8, .5)), lean=0, turn=0, look=(0, 0), cap=True, hood=False, legs=False, tilt=0, cloth='#2b2f3a', skin='#e0a37e', face=True, gloves=False, scale=1):
    g = group(loc, (0, 0, rot), scale); b = group((0, 0, 0), (lean, 0, 0), parent=g); c = mat(cloth, .9, bump=.35, scale=90); sk = mat(skin, .45, sss=.25)
    parts = [sph(1, c, (0, .02, .62), (.56, .42, .78)), sph(1, c, (0, 0, 1.05), (.62, .36, .34))]
    if not hood: parts.append(torus(.34, .12, c, (0, .1, 1.33), (.3, 0, 0)))
    for s, h in zip((-1, 1), hands):
        a = V((s * .52, 0, 1.12)); e = V(h); mid = (a + e) / 2 + V((s * .2, .14, -.16)); parts.append(tube([a, mid, e], .17, c, radii=[1.15, 1, .82]))
    melt(parts, c, b, .03, .02)
    hm = mat('#17181d', .6, bump=.3) if gloves else sk
    for s, h in zip((-1, 1), hands):
        d = (V(h) - V((s * .7, .1, .9))).normalized(); p = V(h) + d * .1; sph(.135, hm, p, (1, 1, .85), parent=b); torus(.135, .035, c, V(h) + d * .01, d.to_track_quat('Z', 'Y').to_euler(), parent=b)
        side = V((1, 0, 0)); 
        for i in range(4): q = p + side * (.066 * (i - 1.5)) + d * .09; tube([q, q + d * .09 + V((0, 0, -.02)), q + d * .13 + V((0, 0, -.09))], .036, hm, b)
        q = p - side * s * .11; tube([q, q + d * .09 + V((-s * .03, 0, 0)), q + d * .14 + V((0, 0, -.05))], .038, hm, b)
    if legs:
        j = mat('#1d2230', .9, bump=.3, scale=80)
        for s, k in ((-1, .0), (1, .28)): tube([(s * .22, 0, .2), (s * .25, -.08 - k * .5, -.45 + k * .3), (s * .24, .02 - k * .4, -1.15 + k * .55)], .2, j, g, radii=[1.15, .95, .8]); sph(.2, mat('#e8e4dc', .6), (s * .24, -.1 - k * .4, -1.24 + k * .55), (.85, 1.45, .6), parent=g)
    H = group((0, -.06, 1.93), (-lean + tilt, 0, turn), 1.12, parent=b)
    if hood:
        s = sph(.62, c, (0, .08, .04), (.98, 1.02, 1.12), parent=H); d = s.data; import bmesh; bm = bmesh.new(); bm.from_mesh(d)
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.y < -.2 and (v.co.x / .43) ** 2 + ((v.co.z + .05) / .5) ** 2 < 1], context='VERTS'); bm.to_mesh(d); bm.free()
        t = s.modifiers.new('t', 'SOLIDIFY'); t.thickness = .07; u = s.modifiers.new('u', 'SUBSURF'); u.levels = u.render_levels = 1; sph(.47, mat('#05060a', .9), (0, .06, 0), parent=H); return g
    sph(.46, sk, scale=(.94, .95, 1.06), parent=H); cyl(.2, .4, sk, (0, .04, -.45), parent=H)
    for s in (-1, 1): sph(.1, sk, (s * .44, .04, -.02), (.5, .8, 1.15), parent=H)
    hair = mat('#2a1a12', .8, bump=.6, scale=120)
    sph(.468, hair, (0, .05, .05), (.96, .95, 1.0), parent=H).data.transform(__import__('mathutils').Matrix.Identity(4))
    fc = sph(.45, sk, (0, -.045, -.03), (.92, .95, 1.03), parent=H)
    if face:
        sph(.075, sk, (0, -.48, -.06), (.85, 1, 1.1), parent=H)
        for s in (-1, 1):
            sph(.1, mat('#ffffff', .15, coat=1), (s * .165, -.4, .04), (1.12, .72, 1.3), parent=H); sph(.066, mat('#3b2413', .15, coat=1), (s * .165 + look[0] * .04, -.452, .035 + look[1] * .04), (1, .5, 1.05), parent=H); sph(.015, mat('#ffffff', .1, emit=2), (s * .165 + look[0] * .04 - .02, -.488, .062 + look[1] * .04), parent=H)
            tube([(s * .06, -.475, .19), (s * .17, -.47, .225), (s * .28, -.41, .2)], .03, hair, H)
        # short beard
        import bmesh; bd = sph(.468, hair, (0, -.045, -.045), (.945, .965, 1.05), parent=H); bm = bmesh.new(); bm.from_mesh(bd.data)
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, -.4, -.13), plane_no=(0, .35, 1), clear_outer=True); bm.to_mesh(bd.data); bm.free()
        tube([(-.09, -.475, -.215), (0, -.495, -.222), (.09, -.475, -.205)], .024, mat('#d98a78', .5), H)
    if cap:
        import bmesh; cm = mat('#1c1f27', .85, bump=.35, scale=110); k = sph(.52, cm, (0, .04, .16), (.97, .98, .88), parent=H); bm = bmesh.new(); bm.from_mesh(k.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < .04], context='VERTS'); bm.to_mesh(k.data); bm.free(); k.modifiers.new('t', 'SOLIDIFY').thickness = .03
        sph(.4, cm, (0, -.5, .27), (.95, .72, .07), (-.1, 0, 0), H); sph(.04, cm, (0, .04, .62), (1, 1, .6), parent=H); torus(.5, .014, mat('#3a3f4c', .8), (0, .04, .2), parent=H)
    return g

# ---------- objects ----------
def padlock(loc, rot=(0, 0, 0), s=1, body='#e2a62c', parent=None):
    g = group(loc, rot, s, parent); b = mat(body, .25, 1); st = mat('#dfe4ea', .18, 1); box((.5, .2, .42), b, bevel=.06, parent=g); tube([(-.16, 0, .15), (-.16, 0, .36), (0, 0, .52), (.16, 0, .36), (.16, 0, .15)], .045, st, g)
    cyl(.05, .03, mat('#2a1c08', .6), (0, -.1, .03), (PI / 2, 0, 0), parent=g); box((.035, .03, .13), mat('#2a1c08', .6), (0, -.1, -.05), bevel=.005, parent=g); return g
def duffel(loc, rot=(0, 0, 0), s=1, lock=True, parent=None):
    g = group(loc, rot, s, parent); c = mat('#23262e', .92, bump=.5, scale=130); t = mat('#3b404c', .8, bump=.4, scale=160)
    o = box((2.0, .95, .92), c, bevel=.4, parent=g, seg=10); o.modifiers.new('ss', 'SUBSURF').levels = 1; x = bpy.data.textures.new('c', 'CLOUDS'); x.noise_scale = .3; d = o.modifiers.new('d', 'DISPLACE'); d.texture = x; d.strength = .1
    for x in (-.5, .5): tube([(x, -.5, -.36), (x, -.52, .2), (x * .75, -.42, .55), (x * .45, -.3, .82), (0, -.27, .88)] , .045, t, g); tube([(x, .5, -.36), (x, .5, .3), (x * .75, .3, .55), (x * .45, .14, .78), (0, .1, .84)], .045, t, g)
    tube([(-.85, 0, .44), (0, 0, .5), (.85, 0, .44)], .025, mat('#c9ced6', .25, 1), g)
    for x in (-.86, .86): box((.06, .7, .1), t, (x * 1.1, 0, .1), bevel=.03, parent=g)
    box((.62, .06, .36), t, (0, -.47, -.12), bevel=.05, parent=g)
    if lock: padlock((.1, -.58, .3), (0, .12, 0), .72, parent=g)
    return g
def harddrive(loc, rot=(0, 0, 0), s=1, lines=(), font=None):
    g = group(loc, rot, s); a = mat('#aeb6c0', .28, 1, bump=.08, scale=200); box((1.5, 2.2, .3), a, bevel=.06, parent=g); box((1.32, 2.0, .04), mat('#d7dce2', .22, 1), (0, 0, .16), bevel=.02, parent=g)
    for x in (-.64, .64):
        for y in (-.98, 0, .98): cyl(.05, .03, mat('#6c747e', .3, 1), (x, y, .18), parent=g); box((.06, .012, .01), mat('#22262b', .5), (x, y, .197), bevel=0, parent=g)
    box((1.08, 1.45, .012), mat('#fbfaf4', .55), (0, .12, .186), bevel=.004, parent=g); box((1.08, .2, .014), mat('#d3202c', .5), (0, .75, .187), bevel=.003, parent=g)
    for txt, size, y, col in lines: words(txt, size, mat(col, .5), (0, y, .195), depth=.002, parent=g, font=font)
    box((.8, .1, .08), mat('#16191d', .5), (-.1, -1.08, -.05), bevel=.01, parent=g); return g
def tracker(loc, rot=(0, 0, 0), s=1):
    g = group(loc, rot, s); box((.75, 1.15, .32), mat('#14171c', .4, coat=.3), bevel=.13, parent=g); box((.6, 1.0, .02), mat('#0b0d10', .15, coat=1), (0, 0, .165), bevel=.09, parent=g)
    pin((0, .02, .18), .3, '#39ff6a', 5, g, flat=True); 
    for i in range(3): sph(.022, mat('#39ff6a', .4, emit=6), (-.09 + i * .09, -.36, .178), parent=g)
    return g
def pin(loc, s=1, col='#f0262f', emit=0, parent=None, flat=False):
    g = group(loc, (0, 0, 0) if not flat else (-PI / 2, 0, 0), s, parent); m = mat(col, .25, emit=emit, coat=.6); sph(.5, m, (0, 0, 1.0), (1, .3 if flat else 1, 1), parent=g); cyl(.0, .95, m, (0, 0, .42), r2=.46, parent=g).scale = (1, .3 if flat else 1, 1); sph(.2, mat('#0b0d10' if flat else '#ffffff', .3), (0, -.15 if flat else -.36, 1.0), (1, .4, 1), parent=g); return g
def phone(loc, rot=(0, 0, 0), s=1, screen='#1f5bff', emit=1.1):
    g = group(loc, rot, s); box((1.5, .16, 3.0), mat('#1a1c22', .25, .8), bevel=.08, parent=g); box((1.38, .02, 2.86), mat(screen, .3, emit=emit), (0, -.08, 0), bevel=.009, parent=g); box((.4, .02, .09), mat('#07080b', .3), (0, -.092, 1.28), bevel=.009, parent=g); return g
def bubble(size, loc, col, parent=None, tail=-1):
    m = mat(col, .35, emit=.25); box((size[0], .1, size[1]), m, loc, bevel=.05, parent=parent, seg=8); cyl(.09, .1, m, (loc[0] + tail * size[0] * .4, loc[1], loc[2] - size[1] * .5), (PI / 2, 0, 0), n=3, parent=parent)
def laptop(loc, rot=(0, 0, 0), s=1, col='#6d7684', glow='#8fc4ff'):
    g = group(loc, rot, s); a = mat(col, .3, .9); box((1.9, 1.25, .07), a, bevel=.03, parent=g); l = group((0, -.6, .04), (.28, 0, 0), parent=g); box((1.9, .06, 1.25), a, (0, 0, .62), bevel=.028, parent=l); box((1.78, .01, 1.13), mat(glow, .4, emit=5), (0, .035, .62), bevel=0, parent=l); cyl(.12, .02, mat('#cfd6df', .3, 1), (0, -.035, .64), (PI / 2, 0, 0), parent=l); return g
def lamppost(loc, s=1, on='#ffd58a'):
    g = group(loc, scale=s); k = mat('#16191f', .4, .6); cyl(.2, .3, k, (0, 0, .15), r2=.12, parent=g); cyl(.06, 3.0, k, (0, 0, 1.6), parent=g); torus(.1, .04, k, (0, 0, 2.7), parent=g); cyl(.14, .55, mat(on, .3, emit=3), (0, 0, 3.4), r2=.23, n=6, parent=g); cyl(.3, .26, k, (0, 0, 3.8), r2=.03, n=6, parent=g); sph(.05, k, (0, 0, 3.97), parent=g); return g
def clocktower(loc, s=1):
    g = group(loc, scale=s); st = mat('#d6b483', .8, bump=.3); dk = mat('#a98556', .8); rf = mat('#55606b', .5, .3); go = mat('#e4b650', .3, 1)
    box((1.3, 1.3, 7), st, (0, 0, 3.5), bevel=.05, parent=g)
    for x in (-.62, -.21, .21, .62):
        for q in range(4): box((.1, .08, 6.6), dk, (math.cos(q * PI / 2) * x - math.sin(q * PI / 2) * -.66, math.sin(q * PI / 2) * x + math.cos(q * PI / 2) * -.66, 3.4), (0, 0, q * PI / 2), bevel=.02, parent=g)
    for z in (1.8, 3.6, 5.4, 7.0): box((1.48, 1.48, .14), dk, (0, 0, z), bevel=.04, parent=g)
    box((1.6, 1.6, 1.6), st, (0, 0, 7.9), bevel=.05, parent=g)
    for q in range(4):
        a = q * PI / 2; f = group((0, 0, 7.9), (0, 0, a), parent=g); cyl(.66, .08, go, (0, -.8, 0), (PI / 2, 0, 0), parent=f); cyl(.58, .1, mat('#fffbe9', .5, emit=.6), (0, -.81, 0), (PI / 2, 0, 0), parent=f); box((.05, .03, .44), mat('#1b2230', .4), (0, -.88, .18), bevel=.01, parent=f); box((.05, .03, .3), mat('#1b2230', .4), (.12, -.88, -.06), (0, 2.0, 0), bevel=.01, parent=f)
        for i in range(12): box((.035, .03, .1), mat('#1b2230', .4), (math.sin(i * PI / 6) * .5, -.87, math.cos(i * PI / 6) * .5), (0, i * PI / 6, 0), bevel=0, parent=f)
    cyl(1.12, 1.3, rf, (0, 0, 9.35), (0, 0, PI / 4), r2=.55, n=4, parent=g); box((.8, .8, .5), go, (0, 0, 10.2), bevel=.04, parent=g); cyl(.62, 1.9, rf, (0, 0, 11.4), (0, 0, PI / 4), r2=.02, n=4, parent=g); return g
def house(loc, rot=0, s=1):
    g = group(loc, (0, 0, rot), s); br = mat('#9c4f38', .85, bump=.5, scale=60); rf = mat('#3d4452', .7, bump=.5, scale=50); wh = mat('#f2ebdd', .6); gl = mat('#ffc861', .3, emit=4)
    box((4.6, 3, 2.9), br, (0, 0, 1.45), bevel=.03, parent=g); box((4.8, 3.2, .14), wh, (0, 0, 2.95), bevel=.03, parent=g)
    mesh([(-2.6, -1.8, 3), (2.6, -1.8, 3), (2.6, 1.8, 3), (-2.6, 1.8, 3), (-1.5, 0, 4.4), (1.5, 0, 4.4)], [(0, 1, 5, 4), (1, 2, 5), (2, 3, 4, 5), (3, 0, 4)], rf, parent=g)
    for x in (-1.7, 1.7):
        box((.5, .5, 1.3), br, (x * .85, .3, 4.2), bevel=.03, parent=g)
        for d in (-.12, .12): cyl(.08, .3, mat('#c8693f', .8), (x * .85 + d, .3, 4.98), parent=g)
    for z in (.95, 2.2):
        for x in (-1.6, 0, 1.6):
            if z < 1 and x == 0: continue
            box((.92, .08, .92), wh, (x, -1.5, z), bevel=.02, parent=g); box((.76, .1, .76), gl, (x, -1.51, z), bevel=0, parent=g); box((.05, .12, .78), wh, (x, -1.52, z), bevel=0, parent=g); box((.78, .12, .05), wh, (x, -1.52, z), bevel=0, parent=g); box((1.05, .22, .08), wh, (x, -1.55, z - .5), bevel=.02, parent=g)
    box((.95, .1, 1.7), wh, (0, -1.5, .85), bevel=.02, parent=g); box((.75, .1, 1.5), mat('#1f5a4c', .35, coat=.5), (0, -1.54, .78), bevel=.03, parent=g); sph(.05, mat('#e4b650', .2, 1), (.27, -1.62, .75), parent=g); box((1.3, .6, .16), wh, (0, -1.7, .06), bevel=.03, parent=g); return g
def plane(loc, rot=(0, 0, 0), s=1):
    g = group(loc, rot, s); w = mat('#f3f5f8', .3, coat=.5); r = mat('#d3202c', .35, coat=.5); sph(1, w, scale=(2.2, .3, .3), parent=g); 
    for d in (-1, 1): mesh([(.5, d * .2, -.05), (-.25, d * .2, -.05), (-.95, d * 2.1, .16), (-.6, d * 2.1, .16)], [(0, 1, 2, 3)], w, parent=g).modifiers.new('t', 'SOLIDIFY').thickness = .06; mesh([(-1.6, d * .08, .1), (-2.0, d * .08, .1), (-2.3, d * .8, .18), (-2.1, d * .8, .18)], [(0, 1, 2, 3)], w, parent=g).modifiers.new('t', 'SOLIDIFY').thickness = .04; cyl(.14, .5, r, (.1, d * .85, -.14), (0, PI / 2, 0), parent=g)
    mesh([(-1.35, 0, .2), (-2.0, 0, .2), (-2.45, 0, 1.0), (-2.1, 0, 1.0)], [(0, 1, 2, 3)], r, parent=g).modifiers.new('t', 'SOLIDIFY').thickness = .05
    for i in range(12): sph(.045, mat('#24344c', .2), (1.2 - i * .2, -.285, .06), (1, .4, 1), parent=g)
    return g
def rack(loc, rot=0, s=1, leds=('#39ff6a', '#4fb7ff', '#ffb53a')):
    g = group(loc, (0, 0, rot), s); box((1.3, 1, 3.4), mat('#171b24', .4, .6), (0, 0, 1.7), bevel=.04, parent=g)
    for i in range(11):
        z = .3 + i * .28; box((1.12, .05, .22), mat('#2c3342', .35, .7), (0, -.5, z), bevel=.02, parent=g)
        for j in range(7): sph(.022, mat(random.choice(leds), .4, emit=random.choice((1, 8, 12))), (-.48 + j * .07, -.53, z), parent=g)
        for j in range(4): box((.1, .02, .1), mat('#0c0f15', .6), (.1 + j * .13, -.53, z), bevel=.008, parent=g)
    return g
def city(nx=26, ny=18, cell=.62, route=(), river=None):
    b = [mat(c, .55, .1) for c in ('#1d3355', '#25406a', '#2e4d7c', '#182a47')]; box((nx * cell + 4, ny * cell + 4, .1), mat('#0d1a30', .7), (0, 0, -.05), bevel=0)
    if river:
        L, R = [], []
        for i in range(81): x = -nx * cell / 2 - 2 + (nx * cell + 4) * i / 80; y = river(x); L.append((x, y - .42, .012)); R.append((x, y + .42, .012))
        mesh(L + R, [(i, i + 1, 82 + i, 81 + i) for i in range(80)], mat('#2f8fe0', .12, emit=.25, coat=1))
    seg = [(V(a), V(c)) for a, c in zip(route, route[1:])]
    def near(p): return min([(p - (a + (c - a) * max(0, min(1, (p - a).dot(c - a) / max(1e-6, (c - a).length_squared))))).length for a, c in seg] or [9])
    for i in range(nx):
        for j in range(ny):
            x, y = (i - nx / 2 + .5) * cell, (j - ny / 2 + .5) * cell
            if river and abs(y - river(x)) < .72: continue
            n = near(V((x, y, 0)));
            if n < .3: continue
            if random.random() < .09: sph(.2, mat('#3a9a55', .8), (x, y, .15)); continue
            for dx, dy in ((-.13, -.13), (.13, .13)) if random.random() < .5 else ((0, 0),): w = .2 if dx else .42; h = random.uniform(.12, .5) + max(0, random.gauss(0, .28)); o = box((w, w, h), random.choice(b), (x + dx, y + dy, h / 2), bevel=.02, seg=2)
    if route: m = mat('#36e0ff', .3, emit=9); tube([(p[0], p[1], .1) for p in route], .055, m, poly=True); [sph(.13, mat('#ffffff', .3, emit=5), (p[0], p[1], .12)) for p in route]

# ---------- camera, light, render ----------
def sun(rot, power=4, col='#fff0d8', angle=.06):
    l = bpy.data.lights.new('s', 'SUN'); l.energy = power; l.color = rgb(col)[:3]; l.angle = angle; o = bpy.data.objects.new('s', l); o.rotation_euler = rot; bpy.context.collection.objects.link(o)
def area(loc, target, power=300, col='#ffffff', size=2):
    l = bpy.data.lights.new('a', 'AREA'); l.energy = power; l.color = rgb(col)[:3]; l.size = size; o = bpy.data.objects.new('a', l); o.location = loc; o.rotation_euler = (V(target) - V(loc)).to_track_quat('-Z', 'Y').to_euler(); bpy.context.collection.objects.link(o)
def point(loc, power=60, col='#ffffff', r=.2):
    l = bpy.data.lights.new('p', 'POINT'); l.energy = power; l.color = rgb(col)[:3]; l.shadow_soft_size = r; o = bpy.data.objects.new('p', l); o.location = loc; bpy.context.collection.objects.link(o)
def camera(loc, target, lens=50, focus=None, fstop=2.8, roll=0):
    c = bpy.data.cameras.new('c'); c.lens = lens; o = bpy.data.objects.new('c', c); o.location = loc; q = (V(target) - V(loc)).to_track_quat('-Z', 'Y'); o.rotation_euler = (q.to_matrix() @ Euler((0, 0, roll)).to_matrix()).to_euler(); bpy.context.collection.objects.link(o); bpy.context.scene.camera = o
    if focus: c.dof.use_dof = True; c.dof.focus_distance = (V(focus) - V(loc)).length; c.dof.aperture_fstop = fstop
def shoot(path, w, h, samples=64, exposure=0, look='AgX - Punchy'):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = samples; c.use_adaptive_sampling = True; c.adaptive_threshold = .03; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'; c.max_bounces = 6; c.caustics_reflective = c.caustics_refractive = False; c.sample_clamp_indirect = 4
    s.view_settings.view_transform = 'AgX'
    try: s.view_settings.look = look
    except TypeError: pass
    s.view_settings.exposure = exposure; s.render.resolution_x = int(w); s.render.resolution_y = int(h); s.render.image_settings.file_format = 'PNG'; s.render.filepath = path; bpy.ops.render.render(write_still=True)

# ---------- added for the old iPod story ----------
TILES = ('#ff3d8b', '#19c3f0', '#ffd23a', '#ff8a2a', '#4fce5a', '#8f6bff')
def player(loc, rot=(0, 0, 0), s=1, screen='#dff1ff', emit=1.5, body='#b9bec8', icons=False):
    """Generic old pocket player, lying face up. Not any brand's design."""
    g = group(loc, rot, s); box((1.9, 3.3, .3), mat(body, .3, .85, bump=.1, scale=60), bevel=.14, parent=g, seg=8); box((1.76, 3.14, .04), mat('#15171d', .15, coat=1), (0, 0, .145), bevel=.018, parent=g); box((1.56, 2.2, .02), mat(screen, .3, emit=emit), (0, .3, .166), bevel=.008, parent=g)
    for x in (-.48, 0, .48): cyl(.13, .05, mat('#747b89', .4, .5), (x, -1.2, .175), parent=g)
    if icons:
        for i in range(12): box((.27, .27, .04), mat(TILES[(i * 5 + i // 4) % 6], .35, emit=.5), (-.54 + (i % 4) * .36, 1.1 - (i // 4) * .42, .19), bevel=.018, parent=g)
    return g
def tile(loc, size, col, rot=(0, 0, 0), emit=.45): return box((size, size * .24, size), mat(col, .28, emit=emit, coat=.5), loc, rot, bevel=size * .1)
def monitor(loc, rot=(0, 0, 0), s=1, screen='#1c2c55', emit=.8):
    g = group(loc, rot, s); box((3.6, .16, 2.2), mat('#23272f', .35, .5), (0, 0, 1.75), bevel=.07, parent=g); box((3.38, .03, 1.98), mat(screen, .3, emit=emit), (0, -.08, 1.75), bevel=.01, parent=g); cyl(.12, .7, mat('#8d95a3', .3, .9), (0, .08, .4), parent=g); cyl(.62, .07, mat('#8d95a3', .3, .9), (0, .05, .04), parent=g); return g
def magnifier(loc, rot=(0, 0, 0), s=1):
    g = group(loc, rot, s); torus(.55, .075, mat('#e2a62c', .22, 1), rot=(PI / 2, 0, 0), parent=g); cyl(.52, .03, mat('#cfeaff', .05, emit=.12, coat=1), rot=(PI / 2, 0, 0), parent=g); cyl(.1, 1.0, mat('#7c3a24', .4, coat=.6), (0, 0, -1.12), parent=g); cyl(.115, .14, mat('#e2a62c', .22, 1), (0, 0, -.66), parent=g); return g

# ---------- added for the home robot story ----------
def robot(loc=(0, 0, 0), rot=0, hands=((-.95, -.45, 1.75), (.95, -.35, 1.35)), s=1, body='#f6efe2', eyes='#ffd873', look=0, parent=None):
    """Plain rounded helper robot, about 3.7 tall, blank glass face. Not any maker's design."""
    g = group(loc, (0, 0, rot), s, parent); w = mat(body, .38, coat=.4); j = mat('#33303a', .55); gl = mat('#121118', .1, coat=1)
    for x in (-.27, .27): box((.36, .38, 1.25), w, (x, 0, .85), bevel=.15, parent=g); box((.42, .64, .24), j, (x, -.08, .12), bevel=.09, parent=g)
    box((1.14, .74, 1.35), w, (0, 0, 2.1), bevel=.28, parent=g, seg=10); cyl(.16, .3, j, (0, 0, 2.86), parent=g)
    H = group((0, 0, 3.32), (0, 0, look), parent=g); box((1.0, .82, .8), w, bevel=.33, parent=H, seg=10); box((.78, .12, .46), gl, (0, -.38, 0), bevel=.055, parent=H, seg=8)
    for x in (-.17, .17): sph(.06, mat(eyes, .3, emit=5), (x, -.44, .01), (1, .5, 1.2), parent=H)
    for k, h in zip((-1, 1), hands):
        a = V((k * .62, 0, 2.5)); e = V(h); m = (a + e) / 2 + V((k * .22, .1, -.12)); tube([a, m, e], .15, w, g, radii=[1.1, 1, .85]); sph(.19, w, a, parent=g); sph(.18, j, e, parent=g)
    return g
def broom(loc, rot=(0, 0, 0), s=1, parent=None):
    g = group(loc, rot, s, parent); cyl(.05, 2.9, mat('#e9a23b', .5), (0, 0, 2.0), parent=g); box((.85, .28, .17), mat('#c8321c', .45, coat=.4), (0, 0, .54), bevel=.05, parent=g)
    for i in range(24):
        for y in (-.07, .07): cyl(.03, .48, mat('#f2c25a' if i % 2 else '#dba53c', .85), (-.38 + i * .033, y, .25), (0, (.011 * i - .127), 0), r2=.02, bevel=0, parent=g, n=8)
    return g
def dog(loc, rot=0, s=1, col='#c98a4b', ear='#7d4a26'):
    """Sleeping dog curled on its side of a rug."""
    g = group(loc, (0, 0, rot), s); c = mat(col, .85, bump=.5, scale=70); e = mat(ear, .85, bump=.4, scale=70); k = mat('#1b1512', .3, coat=.6)
    melt([sph(1, c, (0, 0, .42), (1.05, .62, .46)), sph(1, c, (.62, -.12, .42), (.5, .52, .42)), sph(1, c, (-.62, -.05, .42), (.55, .58, .45))], c, g, .04, .01)
    sph(.4, c, (1.12, -.42, .36), (1, .92, .82), parent=g); sph(.22, c, (1.2, -.78, .26), (.95, 1.25, .75), parent=g); sph(.075, k, (1.21, -1.05, .32), (1.2, .8, .8), parent=g)
    for x in (.8, 1.45): sph(.2, e, (x, -.4, .42), (.45, .9, 1.25), (0, .5 if x < 1 else -.5, 0), g)
    for x in (.98, 1.3): tube([(x - .07, -.755, .47), (x, -.79, .44), (x + .07, -.755, .47)], .017, k, g)
    tube([(-1.0, .05, .3), (-1.3, -.35, .16), (-1.0, -.75, .13), (-.5, -.85, .13)], .1, c, g, radii=[1.2, 1, .8, .5])
    for x in (.35, .75): tube([(x - .2, -.4, .16), (x, -.72, .12), (x + .28, -.86, .12)], .12, c, g)
    return g
def mug(loc, rot=(0, 0, 0), s=1, col='#e8432e', parent=None):
    g = group(loc, rot, s, parent); m = mat(col, .3, coat=.6); cyl(.3, .66, m, (0, 0, .33), bevel=.03, parent=g); cyl(.25, .02, mat('#3a1d10', .2), (0, 0, .662), bevel=0, parent=g); torus(.18, .05, m, (.36, 0, .34), (PI / 2, 0, 0), parent=g); return g
