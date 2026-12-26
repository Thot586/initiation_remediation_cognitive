"""Planches de contrôle de tous les dessins, et vérifications mesurées dans la page.

Usage : python3 tools/videos/planches.py dossier [identifiant ...]
En large (écran de 1280) et en étroit (écran de 390) : les schémas, et trois instants par animation
(début, milieu, fin). Sont signalés : un texte sous 16 px affichés, un texte qui sort du dessin ou de son cadre,
deux textes qui se chevauchent, une liaison qui passe sur un texte.
"""
import json
import pathlib
import sys

from playwright.sync_api import sync_playwright

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from export import CHROME, bundle, open_page  # noqa: E402

# (suffixe, écran, largeur d'une case, cases par rang : schémas)
SIZES = [("large", 1280, 760, 2), ("etroit", 390, 358, 4)]

AUDIT = """() => {
  const out = [];
  const seen = (el) => {
    let o = 1;
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
      const s = getComputedStyle(e);
      if (s.display === "none") return 0;
      o *= parseFloat(s.opacity);
    }
    return o;
  };
  for (const box of document.querySelectorAll(".planche__case")) {
    const id = box.dataset.id;
    for (const svg of box.querySelectorAll("svg[viewBox]")) {
      if (getComputedStyle(svg).display === "none") continue;
      const frame = svg.getBoundingClientRect();
      const scale = frame.width / svg.viewBox.baseVal.width;
      const texts = [...svg.querySelectorAll("text")]
        .filter((t) => seen(t) > 0.3 && t.textContent.trim())
        .map((t) => ({ t, s: t.textContent, r: t.getBoundingClientRect() }));
      const rects = [...svg.querySelectorAll("rect.f-card, rect.f-mur")]
        .filter((r) => seen(r) > 0.3)
        .map((r) => r.getBoundingClientRect());
      const circles = [...svg.querySelectorAll("circle.f-card, circle.f-num")].filter((c) => seen(c) > 0.3).map((c) => c.getBoundingClientRect());
      for (const { t, s, r } of texts) {
        const px = parseFloat(t.getAttribute("font-size")) * scale;
        if (px < 15.95) out.push(`${id} : ${px.toFixed(1)} px « ${s} »`);
        if (r.left < frame.left - 0.5 || r.right > frame.right + 0.5 || r.top < frame.top - 1.5 || r.bottom > frame.bottom + 1.5) out.push(`${id} : sort du dessin « ${s} »`);
        const cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2;
        const holder = !t.previousElementSibling?.classList.contains("f-num") && rects.filter((b) => cx > b.left && cx < b.right && cy > b.top && cy < b.bottom).sort((a, b) => a.width * a.height - b.width * b.height)[0];
        if (holder && (r.left < holder.left + 2 || r.right > holder.right - 2)) out.push(`${id} : touche le bord de son cadre « ${s} » (${(r.width / scale).toFixed(0)} dans ${(holder.width / scale).toFixed(0)})`);
        for (const c of circles) {
          if (cx > c.left && cx < c.right && cy > c.top && cy < c.bottom && c.width > 40 && (r.left < c.left || r.right > c.right)) out.push(`${id} : déborde de son disque « ${s} »`);
        }
      }
      for (let i = 0; i < texts.length; i++)
        for (let j = i + 1; j < texts.length; j++) {
          const a = texts[i].r, b = texts[j].r;
          const x = Math.min(a.right, b.right) - Math.max(a.left, b.left);
          const y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (x > 1 && y > 6 * scale) out.push(`${id} : chevauchement « ${texts[i].s} » / « ${texts[j].s} » (${(x / scale).toFixed(0)} x ${(y / scale).toFixed(0)})`);
        }
      const lines = [...svg.querySelectorAll(".f-wire path, path.f-lien, path.f-repere, line.f-repere, circle.f-anneau")].filter((p) => seen(p) > 0.3);
      for (const p of lines) {
        const len = p.getTotalLength(), m = p.getScreenCTM();
        for (let d = 0; d <= len; d += 3) {
          const q = p.getPointAtLength(d);
          const x = q.x * m.a + m.e, y = q.y * m.d + m.f;
          const under = (t) => [...svg.querySelectorAll("rect.f-card, circle.f-card, circle.f-num")].some((s) => {
            if (!(p.compareDocumentPosition(s) & Node.DOCUMENT_POSITION_FOLLOWING) || !(s.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING) || s.classList.contains("f-card--tirets")) return false;
            const b = s.getBoundingClientRect();
            return x > b.left && x < b.right && y > b.top && y < b.bottom;
          });
          const repere = p.classList.contains("f-repere");
          const marge = repere ? -1 : 1;
          const hit = texts.find(({ t, r }) => (repere || !t.closest(".f-halo")) && x > r.left + marge && x < r.right - marge && y > r.top + 4 * scale && y < r.bottom - 4 * scale && !under(t));
          if (hit) {
            out.push(`${id} : un trait passe sur « ${hit.s} »`);
            break;
          }
        }
      }
    }
  }
  return [...new Set(out)];
}"""


def main():
    out = pathlib.Path(sys.argv[1])
    only = sys.argv[2:]
    out.mkdir(parents=True, exist_ok=True)
    bundle()
    findings = []
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME, args=["--no-sandbox"])
        for suffix, screen, cell, cols in SIZES:
            page = open_page(b, screen, 800)

            def sheet(name, items, ncols):
                page.evaluate(f"__planche({json.dumps(items)}, {cell}, {ncols})")
                page.set_viewport_size({"width": screen, "height": 800})
                page.wait_for_timeout(100)
                findings.extend(f"{suffix} {line}" for line in page.evaluate(AUDIT))
                page.screenshot(path=str(out / f"{name}-{suffix}.png"), full_page=True)

            schemas = [s for s in page.evaluate("__schemas") if not only or s in only]
            for k in range(0, len(schemas), 8):
                sheet(f"schemas-{k // 8 + 1}", [[s] for s in schemas[k:k + 8]], cols)
            for sid in page.evaluate("__ids"):
                if only and sid not in only:
                    continue
                dur = page.evaluate(f"__duration({json.dumps(sid)})")
                steps = page.evaluate(f"__steps({json.dumps(sid)})")
                times = [0, steps[len(steps) // 2] + 3, dur]
                sheet(f"animation-{sid}", [[sid, t] for t in times], 1 if suffix == "large" else 3)
            page.close()
        b.close()
    print("\n".join(findings) if findings else "Aucun défaut mesuré.")
    print(f"{len(findings)} défaut(s). Planches : {out}")


if __name__ == "__main__":
    main()
