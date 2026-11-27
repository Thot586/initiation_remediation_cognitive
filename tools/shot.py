#!/usr/bin/env python3
"""Captures d'écran et erreurs console de l'application compilée (dist/index.html).
usage : python3 tools/shot.py <sortie> largeur:fragment[:open][:full][:dark] ...
"""
import pathlib
import sys

from playwright.sync_api import sync_playwright

DIST = pathlib.Path(__file__).resolve().parent.parent / "dist" / "index.html"
out = pathlib.Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
errors = []
with sync_playwright() as p:
    browser = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    for spec in sys.argv[2:]:
        parts = spec.split(":")
        width, frag, acts = int(parts[0]), parts[1], parts[2:]
        height = 900 if width >= 700 else 800
        ctx = browser.new_context(viewport={"width": width, "height": height}, device_scale_factor=1, reduced_motion="reduce")
        page = ctx.new_page()
        page.on("console", lambda m, s=spec: errors.append(f"[{s}] {m.type}: {m.text}") if m.type in ("error", "warning") else None)
        page.on("pageerror", lambda e, s=spec: errors.append(f"[{s}] pageerror: {e}"))
        page.goto(DIST.as_uri() + "#" + frag)
        page.wait_for_timeout(450)
        if "dark" in acts:
            page.evaluate("document.documentElement.dataset.theme='dark'")
        if "open" in acts:
            page.evaluate("document.querySelectorAll('main details').forEach(d => d.open = true)")
            page.wait_for_timeout(350)
        name = f"{width}_{frag}{'_' + '-'.join(acts) if acts else ''}.png"
        page.screenshot(path=str(out / name), full_page=("full" in acts))
        ctx.close()
    browser.close()
print("\n".join(errors) if errors else "Aucune erreur console.")
