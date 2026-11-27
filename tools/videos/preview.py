"""Aperçu d'animations : images fixes à quelques instants (pour la mise au point).

Usage : python3 tools/videos/preview.py dossier identifiant [instants...]
Sans instants : début de chaque étape + 2,5 s, et image finale ; une planche contact est assemblée.
"""
import json
import pathlib
import sys

from playwright.sync_api import sync_playwright
from PIL import Image

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from export import BUILD, CHROME, bundle  # noqa: E402

out = pathlib.Path(sys.argv[1])
sid = sys.argv[2]
times = [float(x) for x in sys.argv[3:]]
out.mkdir(parents=True, exist_ok=True)
bundle()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME, args=["--no-sandbox"])
    page = b.new_page(viewport={"width": 1280, "height": 720})
    page.goto((BUILD / "index.html").as_uri())
    page.wait_for_function("window.__ids && document.fonts.status === 'loaded'")
    if not times:
        steps = page.evaluate(f"(() => {{ const s = window.__steps ? window.__steps({json.dumps(sid)}) : null; return s; }})()")
        dur = page.evaluate(f"__duration({json.dumps(sid)})")
        times = [round(x + 2.5, 2) for x in (steps or [])] + [dur]
    files = []
    for t in times:
        page.evaluate(f"__render({json.dumps(sid)}, {t})")
        f = out / f"{sid}_{t:05.1f}.png"
        page.screenshot(path=str(f))
        files.append(f)
    b.close()
ims = [Image.open(f).resize((640, 360)) for f in files]
cols = 2
rows = (len(ims) + cols - 1) // cols
sheet = Image.new("RGB", (cols * 640, rows * 360), "white")
for i, im in enumerate(ims):
    sheet.paste(im, ((i % cols) * 640, (i // cols) * 360))
sheet.save(out / f"{sid}_planche.png")
print(out / f"{sid}_planche.png")
