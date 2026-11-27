"""Rend des schémas du site en PNG haute définition pour le diaporama.

Usage, depuis la racine du dépôt (après npm install) :
    python3 diaporama/render_figs.py occupation-d2 decider-ensemble ...
Les images sont écrites dans diaporama/img/.
"""
import json
import pathlib
import sys

ICI = pathlib.Path(__file__).resolve().parent
RACINE = ICI.parent
sys.path.insert(0, str(RACINE / "tools" / "videos"))

from export import BUILD, CHROME, bundle  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

SORTIE = ICI / "img"
ids = sys.argv[1:]
if not ids:
    sys.exit("Indiquez au moins un identifiant de schéma, par exemple : occupation-d2")

bundle()
SORTIE.mkdir(exist_ok=True)
with sync_playwright() as p:
    navigateur = p.chromium.launch(executable_path=CHROME, args=["--no-sandbox"])
    page = navigateur.new_page(viewport={"width": 1000, "height": 900}, device_scale_factor=3)
    page.goto((BUILD / "index.html").as_uri())
    page.wait_for_function("window.__schemas && document.fonts.status === 'loaded'")
    for i in ids:
        page.evaluate(f"__gallery({json.dumps([i])}, 900, false)")
        page.add_style_tag(content=".gal__id{display:none}.gal__item{padding:0;border:0;margin:0;background:#fff}body{background:#fff}")
        page.wait_for_timeout(150)
        page.locator(".gal__item svg").first.screenshot(path=str(SORTIE / f"{i}.png"), omit_background=False)
        print(i)
    navigateur.close()
