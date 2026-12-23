"""Draws every icon from one SVG. Run: python3 tools/icons.py"""
import pathlib
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent
def art(k, white=False):  # 100x100 art scaled by k about the centre
    c = ('#fff',) * 3 if white else ('#6B4A33', '#A93A33', '#F0EADB')
    band = '' if white else f'<path d="M34 20L52 20L78 50V58H66L34 31Z" fill="{c[2]}"/>'
    return f'<g transform="translate(50 50) scale({k}) translate(-52 -50)"><path d="M31 14V88" stroke="{c[0]}" stroke-width="6" stroke-linecap="round"/><path d="M34 20H78V58H34Z" fill="{c[1]}"/>{band}</g>'
sky, hill = '<rect width="100" height="100" fill="#DCE6E8"/>', '<path d="M0 78C30 68 60 84 100 72V100H0Z" fill="#A3B79C"/>'
svg = lambda i, s: f'<svg xmlns="http://www.w3.org/2000/svg" width="{s}" height="{s}" viewBox="0 0 100 100">{i}</svg>'
jobs = [('docs/icon-192.png', sky + hill + art(.95), 192), ('docs/icon-512.png', sky + hill + art(.95), 512), ('docs/icon-mask.png', sky + hill + art(.68), 512)]
for d, m in [('mdpi', 1), ('hdpi', 1.5), ('xhdpi', 2), ('xxhdpi', 3), ('xxxhdpi', 4)]:
    b = f'android/res/mipmap-{d}/'
    jobs += [(b + 'ic_launcher.png', '<clipPath id="c"><rect x="4" y="4" width="92" height="92" rx="20"/></clipPath><g clip-path="url(#c)">' + sky + hill + art(.8) + '</g>', int(48 * m)), (b + 'ic_fg.png', '<path d="M0 72C30 64 60 76 100 67V100H0Z" fill="#A3B79C"/>' + art(.56), int(108 * m)), (b + 'ic_note.png', art(1.1, True), int(24 * m))]
with sync_playwright() as p:
    b = p.chromium.launch(); g = b.new_page()
    for f, i, s in jobs:
        (R / f).parent.mkdir(parents=True, exist_ok=True); g.set_viewport_size({'width': s, 'height': s})
        g.set_content(f'<style>*{{margin:0}}svg{{display:block}}</style>{svg(i, s)}'); g.screenshot(path=str(R / f), omit_background=True)
