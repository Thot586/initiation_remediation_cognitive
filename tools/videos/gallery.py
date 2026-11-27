"""Planche des schémas (mise au point) : python3 tools/videos/gallery.py sortie.png largeur [sombre] [identifiants...]"""
import json
import pathlib
import sys

from playwright.sync_api import sync_playwright

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from export import BUILD, CHROME, bundle  # noqa: E402

out, width = sys.argv[1], int(sys.argv[2])
dark = len(sys.argv) > 3 and sys.argv[3] == "sombre"
ids = sys.argv[4:] if len(sys.argv) > 4 else None
bundle()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME, args=["--no-sandbox"])
    page = b.new_page(viewport={"width": width + 40, "height": 800})
    page.goto((BUILD / "index.html").as_uri())
    page.wait_for_function("window.__schemas && document.fonts.status === 'loaded'")
    ids = ids or page.evaluate("__schemas")
    page.evaluate(f"__gallery({json.dumps(ids)}, {width}, {json.dumps(dark)})")
    page.wait_for_timeout(200)
    page.screenshot(path=out, full_page=True)
    b.close()
print(out)
