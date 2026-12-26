#!/usr/bin/env python3
"""Render a Three.js scene to the article picture and the share card. Free, no image service.
Usage: python3 render.py <scene.js> <out-prefix> "<headline>" "<topic>"
Writes <out-prefix>.jpg (1600x840, no text) and <out-prefix>-share.jpg (1200x630, with headline, under 300 KB).
Needs: pip install playwright pillow; Chromium; `npm i three@0.188.0` in ./artkit (done automatically)."""
import sys, os, subprocess, html, functools, http.server, threading, io
from PIL import Image
from playwright.sync_api import sync_playwright
scene, out, headline, topic = sys.argv[1:5]
here = os.path.dirname(os.path.abspath(__file__)); repo = os.path.abspath(os.path.join(here, '../../../..'))
kit = os.path.expanduser('~/artkit'); os.makedirs(kit, exist_ok=True)
if not os.path.exists(f'{kit}/node_modules/three'):
    subprocess.run(['npm', 'init', '-y'], cwd=kit, check=True, capture_output=True)
    subprocess.run(['npm', 'i', 'three@0.188.0', '@fontsource-variable/archivo'], cwd=kit, check=True, capture_output=True)
open(f'{kit}/scene.js', 'w').write(open(scene).read())
open(f'{kit}/index.html', 'w').write(f'''<!doctype html><meta charset=utf-8>
<link rel=stylesheet href="/node_modules/@fontsource-variable/archivo/standard.css">
<style>*{{box-sizing:border-box}}body{{margin:0;width:1600px;height:840px;overflow:hidden;background:#000}}canvas{{position:absolute;inset:0}}
#t{{display:none;position:absolute;inset:0;padding:64px 72px;flex-direction:column;justify-content:flex-end;color:#f4f1ea;background:linear-gradient(transparent 25%,rgba(8,4,4,.94) 88%)}}
.share #t{{display:flex}}#k{{align-self:flex-start;background:#8b0f14;padding:10px 20px;border-radius:99px;font:700 28px 'Archivo Variable'}}
#h{{font:850 84px/1.02 'Archivo Variable';letter-spacing:-.025em;margin:22px 0 20px;max-width:1380px;text-wrap:balance}}#b{{font:700 28px 'Archivo Variable';opacity:.85}}</style>
<script type=importmap>{{"imports":{{"three":"/node_modules/three/build/three.module.js","three/addons/":"/node_modules/three/examples/jsm/"}}}}</script>
<body><div id=t><span id=k>{html.escape(topic)}</span><div id=h>{html.escape(headline)}</div><span id=b>neikoli.com</span></div>
<script type=module>import build from '/scene.js';await document.fonts.load("850 84px 'Archivo Variable'");await build({{width:1600,height:840,mount:document.body}});window.READY=true</script>''')
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=kit)); threading.Thread(target=srv.serve_forever, daemon=True).start()
errs = []
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    g = b.new_page(viewport={'width': 1600, 'height': 840}); g.on('pageerror', lambda e: errs.append(str(e)))
    g.goto(f'http://127.0.0.1:{srv.server_port}/')
    try: g.wait_for_function('window.READY===true', timeout=150000)
    except Exception: sys.exit('Scene failed: ' + '; '.join(errs or ['timed out']))
    a = g.screenshot(timeout=120000); g.evaluate("document.body.classList.add('share')"); s = g.screenshot(timeout=120000); b.close()
def save(png, path, size, cap):
    im = Image.open(io.BytesIO(png)).convert('RGB').resize(size, Image.LANCZOS)
    for q in range(88, 40, -6):
        im.save(path, quality=q, progressive=True)
        if os.path.getsize(path) < cap: break
save(a, out + '.jpg', (1600, 840), 330_000); save(s, out + '-share.jpg', (1200, 630), 290_000)
print('ok', os.path.getsize(out + '.jpg'), os.path.getsize(out + '-share.jpg'))
