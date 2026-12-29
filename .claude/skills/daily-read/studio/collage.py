#!/usr/bin/env python3
"""Render a story file into a 5:4 collage (2000x1600). Free: Blender Cycles for every panel, HTML for the lettering.
Usage: python3 collage.py <story.py> <out.jpg> [--draft] [--only panel,panel]
The story file defines: PANELS = {name: dict(poly=[(x,y)...], scene=function)}, and OVERLAY = html drawn on top (2000x1600 px space)."""
import sys, os, importlib.util, time, subprocess
here = os.path.dirname(os.path.abspath(__file__)); home = os.path.expanduser('~/studio'); py = f'{home}/.v/bin/python'
if not os.path.exists(py) or subprocess.run([py, '-c', 'import bpy'], capture_output=True).returncode:
    os.makedirs(home, exist_ok=True); subprocess.run(['uv', 'venv', '-q', '--clear', '--python', '3.13', f'{home}/.v'], check=True); subprocess.run(['uv', 'pip', 'install', '-q', '--python', py, 'bpy==5.3.1', 'fonttools', 'brotli'], check=True)
if os.path.realpath(sys.prefix) != os.path.realpath(f'{home}/.v') and '--compose' not in sys.argv:
    subprocess.run([py, __file__, *sys.argv[1:]], check=True); os.execv(sys.executable, [sys.executable, __file__, *sys.argv[1:], '--compose'])
story, out = sys.argv[1:3]; draft = '--draft' in sys.argv; only = sys.argv[sys.argv.index('--only') + 1].split(',') if '--only' in sys.argv else None
sys.path.insert(0, here); tmp = f'{home}/panels/{os.path.basename(story)[:-3]}'; os.makedirs(tmp, exist_ok=True)
if '--compose' in sys.argv: import types; sys.modules['props'] = types.SimpleNamespace()
spec = importlib.util.spec_from_file_location('story', story); S = importlib.util.module_from_spec(spec); spec.loader.exec_module(S)
def bb(p): xs, ys = zip(*p); return min(xs), min(ys), max(xs) - min(xs), max(ys) - min(ys)
if '--compose' not in sys.argv:
    bold = f'{home}/bold.ttf'
    if not os.path.exists(bold):
        import glob; from fontTools.ttLib import TTFont; from fontTools.varLib import instancer
        kit = os.path.expanduser('~/artkit'); w = f'{kit}/node_modules/@fontsource-variable/archivo/files/archivo-latin-standard-normal.woff2'
        if not os.path.exists(w): os.makedirs(kit, exist_ok=True); subprocess.run(['npm', 'i', '--prefix', kit, 'three@0.188.0', '@fontsource-variable/archivo'], check=True, capture_output=True)
        f = TTFont(w); f.flavor = None; instancer.instantiateVariableFont(f, {a.axisTag: (800 if a.axisTag == 'wght' else a.defaultValue) for a in f['fvar'].axes}).save(bold)
    import props
    for n, p in S.PANELS.items():
        if only and n not in only: continue
        t = time.time(); x, y, w, h = bb(p['poly']); k = .5 if draft else 1; p['scene'](props); props.shoot(f'{tmp}/{n}.png', w * k, h * k, 16 if draft else p.get('samples', 72), p.get('exposure', .4)); print(n, round(time.time() - t), 's', flush=True)
    sys.exit()
from playwright.sync_api import sync_playwright
from PIL import Image
kit = os.path.expanduser('~/artkit'); font = f'{kit}/node_modules/@fontsource-variable/archivo'
if not os.path.exists(font): os.makedirs(kit, exist_ok=True); subprocess.run(['npm', 'i', '--prefix', kit, 'three@0.188.0', '@fontsource-variable/archivo'], check=True, capture_output=True)
H = ''
for n, p in S.PANELS.items():
    x, y, w, h = bb(p['poly']); pts = ' '.join(f'{a},{b}' for a, b in p['poly']); clip = ','.join(f'{a - x}px {b - y}px' for a, b in p['poly'])
    H += f'<div style="filter:drop-shadow(0 10px 18px rgba(0,0,0,.6))"><img src="file://{tmp}/{n}.png" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;clip-path:polygon({clip})"><svg viewBox="0 0 2000 1600"><polygon points="{pts}" fill="none" stroke="#fff" stroke-width="9" stroke-linejoin="round"/></svg></div>'
open(f'{tmp}/index.html', 'w').write(f'''<!doctype html><meta charset=utf-8><link rel=stylesheet href="file://{font}/standard.css"><style>*{{box-sizing:border-box;margin:0}}body{{width:2000px;height:1600px;background:#0c1018;overflow:hidden;position:relative;font-family:'Archivo Variable';color:#fff}}img,svg,.o{{position:absolute}}svg{{inset:0;width:2000px;height:1600px}}
.tag{{background:#0c1018;border:3px solid #fff;border-radius:12px;padding:12px 20px;font-weight:750;font-size:36px;line-height:1.12;box-shadow:0 8px 18px #0008}}.big{{font-weight:850;font-size:54px;letter-spacing:-.01em}}.say{{background:#fff;color:#10131a;border-radius:26px;padding:20px 28px;font-weight:700;font-size:38px;line-height:1.15;box-shadow:0 8px 18px #0008}}.stamp{{color:#ff2b34;border:8px solid #ff2b34;border-radius:14px;padding:4px 20px;font-weight:900;font-size:62px;letter-spacing:.02em;background:#fff0;text-shadow:0 0 1px #ff2b34}}.ink{{color:#1a1c22;font-weight:700;font-size:34px;line-height:1.18}}</style><body>{H}{S.OVERLAY}''')
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page(viewport={'width': 2000, 'height': 1600}); g.goto(f'file://{tmp}/index.html'); g.evaluate('document.fonts.ready'); g.wait_for_timeout(500); g.screenshot(path=f'{tmp}/full.png'); b.close()
Image.open(f'{tmp}/full.png').convert('RGB').save(out, quality=90, progressive=True); print('ok', out, os.path.getsize(out))
