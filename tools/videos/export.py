"""Exporte chaque animation en vidéo MP4 (1280 × 720, 25 images par seconde, sous-titres incrustés).

Usage : python3 tools/videos/export.py [identifiant ...]
Les vidéos sont écrites dans public/videos/ (copiées dans dist/videos/ par npm run build),
et la liste des animations exportées dans src/illustrations/animations/videos.ts.
Nécessite Node, Playwright (Python) avec Chrome, et ffmpeg.
"""
import json
import pathlib
import subprocess
import sys

from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]
BUILD = ROOT / ".build" / "export"
OUT = ROOT / "public" / "videos"
FPS = 25
HOLD = 2.0  # secondes d'image finale ajoutées à la fin
CHROME = "/usr/bin/google-chrome"


def bundle():
    BUILD.mkdir(parents=True, exist_ok=True)
    script = f"""
import {{ build }} from "esbuild";
import {{ esbuildTypo }} from "./scripts/content-plugin.mjs";
await build({{
  plugins: [esbuildTypo("{ROOT.as_posix()}")],
  entryPoints: ["{(ROOT / 'tools/videos/entry.tsx').as_posix()}"],
  outdir: "{BUILD.as_posix()}",
  bundle: true, format: "iife", jsx: "automatic", minify: true,
  loader: {{ ".woff": "dataurl", ".woff2": "dataurl" }},
  define: {{ "process.env.NODE_ENV": '"production"' }},
  logLevel: "error"
}});
"""
    subprocess.run(["node", "--input-type=module", "-e", script], cwd=ROOT, check=True)
    (BUILD / "index.html").write_text(
        '<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8">'
        '<link rel="stylesheet" href="entry.css"></head><body><div id="root"></div>'
        '<script src="entry.js"></script></body></html>',
        encoding="utf-8",
    )


def open_page(browser, width, height):
    """La page d'export, polices chargées (les quatre fichiers, avant toute capture)."""
    page = browser.new_page(viewport={"width": width, "height": height}, device_scale_factor=1)
    page.goto((BUILD / "index.html").as_uri())
    page.wait_for_function("window.__ids")
    missing = page.evaluate(
        "async () => { const all = [...document.fonts]; await Promise.all(all.map((f) => f.load())); "
        "return all.filter((f) => f.status !== 'loaded').map((f) => f.family); }"
    )
    if missing or not page.evaluate("document.fonts.size"):
        raise SystemExit(f"Polices non chargées : {missing}")
    return page


def export(page, sid):
    dur = page.evaluate(f"__duration({json.dumps(sid)})")
    n = int(round((dur + HOLD) * FPS))
    OUT.mkdir(parents=True, exist_ok=True)
    out = OUT / f"{sid}.mp4"
    ff = subprocess.Popen(
        ["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(FPS), "-c:v", "mjpeg", "-i", "-",
         "-c:v", "libx264", "-preset", "veryfast", "-crf", "26", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(out)],
        stdin=subprocess.PIPE,
    )
    for i in range(n):
        t = min(dur, i / FPS)
        page.evaluate(f"__render({json.dumps(sid)}, {t})")
        ff.stdin.write(page.screenshot(type="jpeg", quality=92))
    ff.stdin.close()
    ff.wait()
    print(f"{sid}.mp4 : {n} images, {out.stat().st_size // 1024} Ko")


def main():
    bundle()
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME, args=["--no-sandbox"])
        page = open_page(b, 1280, 720)
        ids = page.evaluate("__ids")
        todo = sys.argv[1:] or ids
        for sid in todo:
            export(page, sid)
        b.close()
    done = sorted(f.stem for f in OUT.glob("*.mp4"))
    (ROOT / "src/illustrations/animations/videos.ts").write_text(
        "// Fichier produit par tools/videos/export.py : animations dont une vidéo MP4 a été exportée.\n"
        f"export const VIDEOS = new Set<string>({json.dumps(done)});\n",
        encoding="utf-8",
    )


if __name__ == "__main__":
    main()
