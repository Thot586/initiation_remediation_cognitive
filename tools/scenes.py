#!/usr/bin/env python3
"""Captures d'écran des pages construites, avec une progression réaliste préchargée (pour la revue visuelle).
usage : python3 tools/scenes.py <sortie> largeur:page[#ancre][:full][:open][:quiz][:exam][:flash] ...
ex. : python3 tools/scenes.py /tmp/vues 390:ch3#ch3-parcours:open 1280:final:exam
Lit dist/ (ou RC_DIST) : lancer `npm run build` avant.
"""
import json
import os
import pathlib
import sys
import time

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
DIST = (ROOT / os.environ.get("RC_DIST", "dist")).resolve()
sys.path.insert(0, str(ROOT / "tools" / "videos"))
from export import CHROME  # noqa: E402

now = int(time.time() * 1000)
DAY = 86_400_000


def q(first, last, best):
    return {"done": True, "first": first, "last": last, "best": best, "n": 10, "at": now - DAY}


STATE = {
    "v": 2,
    "quizzes": {
        "pos": q(0.4, 0.4, 0.4),
        "ch1-pre": q(0.25, 0.25, 0.25), "ch1-post": q(0.7, 0.9, 0.9),
        "ch2-pre": q(0.5, 0.5, 0.5), "ch2-post": q(0.6, 0.8, 0.8),
        "ch3-pre": q(0.35, 0.35, 0.35), "ch3-post": q(0.55, 0.65, 0.65),
        "ch4-pre": q(0.3, 0.3, 0.3),
    },
    "tabs": {f"ch{i}": {"avant": True, "cours": True, "exercer": True, "verifier": True} for i in (1, 2, 3)} | {"ch4": {"avant": True, "cours": True}},
    "flash": {f"f1-{i}": {"box": 1 + i % 3, "due": now - 1000} for i in range(1, 6)} | {f"f2-{i}": {"box": 2, "due": now + 3 * DAY} for i in range(1, 6)},
    "self": {"before": {str(i): 2 + (i % 2) for i in range(7)}, "after": {str(i): 4 for i in range(5)}},
    "notes": {},
    "exam": {"history": [{"at": now - 2 * DAY, "score": 0.62}], "best": 0.62, "last": 0.62, "posPart": 0.7},
    "scale": 1,
}

out = pathlib.Path(sys.argv[1])
out.mkdir(parents=True, exist_ok=True)
errors = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME, args=["--no-sandbox"])
    for spec in sys.argv[2:]:
        parts = spec.split(":")
        width, target, acts = int(parts[0]), parts[1], parts[2:]
        name, _, anchor = target.partition("#")
        height = 1300 if width >= 2000 else 900 if width >= 700 else 820
        ctx = b.new_context(viewport={"width": width, "height": height}, reduced_motion="reduce")
        ctx.add_init_script(f"localStorage.setItem('rc-initiation-v2', {json.dumps(json.dumps(STATE))})")
        page = ctx.new_page()
        page.on("pageerror", lambda e, s=spec: errors.append(f"[{s}] {e}"))
        page.on("console", lambda m, s=spec: errors.append(f"[{s}] {m.text}") if m.type == "error" else None)
        page.goto((DIST / f"{name}.html").as_uri() + (f"#{anchor}" if anchor else ""))
        page.wait_for_timeout(400)
        if "open" in acts:
            page.evaluate("document.querySelectorAll('details').forEach((d) => (d.open = true))")
        if "quiz" in acts:
            page.locator(".quiz").first.scroll_into_view_if_needed()
            page.get_by_role("button", name="Commencer le quiz").or_(page.get_by_role("button", name="Refaire le quiz")).first.click()
            card = page.locator(".qcard").first
            if card.locator(".opt").count():
                card.locator(".opt").nth(1).click()
            page.locator(".conf button").first.click()
            page.get_by_role("button", name="Valider ma réponse").click()
            page.wait_for_timeout(300)
            page.locator(".quiz").first.scroll_into_view_if_needed()
        if "exam" in acts:
            page.get_by_role("button", name="Commencer l’évaluation").click()
            for _ in range(4):
                card = page.locator(".qcard").first
                if card.locator(".opt").count():
                    card.locator(".opt").first.click()
                page.get_by_role("button", name="Suivante").click()
            page.get_by_role("button", name="Marquer pour y revenir").click()
        if "flash" in acts:
            page.get_by_role("button", name="Commencer la révision").click()
            page.locator(".flash__card").click()
            page.wait_for_timeout(700)
        page.wait_for_timeout(250)
        shot = "_".join(x for x in (str(width), name, anchor, "-".join(acts)) if x)
        page.screenshot(path=str(out / f"{shot}.png"), full_page=("full" in acts))
        ctx.close()
    b.close()
print("\n".join(errors) if errors else "Aucune erreur.")
