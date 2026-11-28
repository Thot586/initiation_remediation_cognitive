"""Planche des schémas (mise au point) : python3 tools/videos/gallery.py sortie.png largeur [sombre|clair] [identifiants...]
Avec --animations : image finale de chaque animation (ou à l’instant --at=secondes)."""
import json
import pathlib
import sys

from playwright.sync_api import sync_playwright

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from export import BUILD, CHROME, bundle  # noqa: E402

anims = "--animations" in sys.argv
at = next((float(a[5:]) for a in sys.argv if a.startswith("--at=")), None)
argv = [a for a in sys.argv if a != "--animations" and not a.startswith("--at=")]
out, width = argv[1], int(argv[2])
dark = len(argv) > 3 and argv[3] == "sombre"
ids = argv[4:] if len(argv) > 4 else None
bundle()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME, args=["--no-sandbox"])
    page = b.new_page(viewport={"width": width + 40, "height": 800})
    page.goto((BUILD / "index.html").as_uri())
    page.wait_for_function("window.__schemas && document.fonts.status === 'loaded'")
    ids = ids or page.evaluate("__ids" if anims else "__schemas")
    fn = "__sceneGallery" if anims else "__gallery"
    extra = f", {at}" if anims and at is not None else ""
    page.evaluate(f"{fn}({json.dumps(ids)}, {width}, {json.dumps(dark)}{extra})")
    page.wait_for_timeout(200)
    page.screenshot(path=out, full_page=True)
    b.close()
print(out)
