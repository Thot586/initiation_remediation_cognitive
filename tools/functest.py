#!/usr/bin/env python3
"""Parcours fonctionnel complet de l'application compilée, avec contrôle des erreurs console."""
import pathlib
import sys

from playwright.sync_api import expect, sync_playwright

DISTDIR = pathlib.Path(__file__).resolve().parent.parent / "dist"
DIST = (DISTDIR / "index.html").as_uri()


def go(pg, route):
    """Ouvre une page et attend que React l'ait rendue interactive."""
    pg.goto(U(route))
    pg.wait_for_selector("html[data-ready]", state="attached")


def U(route):
    """Adresse d'une page produite à l'avance (index.html pour l'accueil)."""
    return (DISTDIR / ("index.html" if route == "accueil" else f"{route}.html")).as_uri()
errors, checks = [], []


def ok(label, cond=True):
    checks.append(("OK " if cond else "ÉCHEC ") + label)
    if not cond:
        print("ÉCHEC", label)


def answer_current(page):
    """Répond à la question affichée, quel que soit son type."""
    card = page.locator(".qcard").first
    if card.locator(".opt").count():
        card.locator(".opt").first.click()
    elif card.locator(".match__row").count():
        for row in card.locator(".match__row").all():
            row.locator(".mchip").first.click()
    # question à ordonner : l'ordre affiché est accepté tel quel


def run_quiz(page, root, skip=False):
    root.get_by_role("button", name="Commencer").or_(root.get_by_role("button", name="Refaire le quiz")).first.click()
    for _ in range(60):
        if root.locator(".result").count():
            return True
        if skip and root.get_by_role("button", name="Je ne sais pas").count():
            root.get_by_role("button", name="Je ne sais pas").click()
        else:
            answer_current(page)
            root.get_by_role("button", name="Valider ma réponse").click()
        expect(root.locator(".feedback")).to_be_visible()
        root.locator(".qactions .btn").first.click()
    return False


with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    ctx = b.new_context(viewport={"width": 1280, "height": 900})
    page = ctx.new_page()
    page.on("console", lambda m: errors.append(f"{m.type}: {m.text}") if m.type in ("error", "warning") else None)
    page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))

    go(page, "accueil")
    ok("accueil : titre", page.locator("h1").first.inner_text().startswith("Initiation"))
    ok("accueil : 13 points du parcours", page.locator(".trail-sheet__node").count() == 13)
    page.get_by_role("button", name="Lancer l’échauffement").click()
    page.locator(".wnum").first.click()
    ok("échauffement lancé", page.locator(".warmup__grid").count() == 1)

    # Positionnement : auto-évaluation puis test
    go(page, "positionnement")
    for row in page.locator(".self__row").all():
        row.locator(".likert__opt").nth(2).click()
    page.get_by_role("button", name="Enregistrer").click()
    ok("auto-évaluation enregistrée", "Enregistré" in page.locator(".self [role=status]").inner_text())
    quiz = page.locator(".quiz").first
    ok("test de positionnement terminé", run_quiz(page, quiz))

    # Chapitre 1 : quiz d'amorçage (je ne sais pas), cours, activité, quiz final
    go(page, "ch1-avant")
    quiz = page.locator(".quiz").first
    ok("quiz d'amorçage terminé", run_quiz(page, quiz, skip=True))
    page.get_by_role("link", name="Passer au cours").click()
    page.wait_for_timeout(200)
    ok("navigation vers le cours", page.url.endswith("ch1-cours.html"))
    page.get_by_role("button", name="Tout déplier").click()
    ok("tout déplier", page.locator(".prose > details.acc[open]").count() >= 3)
    cite = page.locator(".cite__btn:visible").first
    cite.scroll_into_view_if_needed()
    cite.click()
    ok("bulle de référence", page.locator(".pop").count() == 1)
    page.keyboard.press("Escape")
    ok("bulle fermée par Échap", page.locator(".pop").count() == 0)
    term = page.locator("button.term:visible").first
    term.scroll_into_view_if_needed()
    term.click()
    ok("bulle de sigle", page.locator(".pop .gloss-card").count() == 1)
    page.mouse.click(5, 5)
    chips = page.locator(".chips[aria-label='Filtrer la frise'] .chip")
    chips.nth(2).click()
    ok("filtre de la frise", page.locator(".timeline__item[hidden]").count() > 0)

    go(page, "ch1-exercer")
    act = page.locator(".qcard--activity").first
    if act.locator(".order__item").count():
        act.locator(".order__btns button").nth(1).click()
    answer_current(page)
    act.get_by_role("button", name="Vérifier").click()
    ok("activité corrigée", act.locator(".feedback").count() == 1)
    act.get_by_role("button", name="Recommencer").click()
    ok("activité recommencée", act.locator(".feedback").count() == 0)
    ta = page.locator("textarea.lined").first
    ta.fill("Une note de test")
    page.wait_for_timeout(300)  # l'enregistrement est différé de 150 ms
    page.reload()
    page.wait_for_selector("html[data-ready]", state="attached")  # la note revient avec l'hydratation
    ok("note conservée après rechargement", page.locator("textarea.lined").first.input_value() == "Une note de test")

    go(page, "ch1-verifier")
    quiz = page.locator(".quiz").first
    ok("quiz de fin de chapitre terminé", run_quiz(page, quiz))
    try:
        quiz.locator(".chart--ba").wait_for(timeout=3000)
    except Exception:
        pass
    ok("graphique avant / après", quiz.locator(".chart--ba").count() == 1)
    ok("jeton du chapitre 1 terminé dans le sommaire", page.locator(".trail__token.is-done").count() >= 1)

    go(page, "ch1-sources")
    ok("sources numérotées", page.locator("ol.reflist > li").count() >= 20)

    # Cas à embranchements
    go(page, "ch2-exercer")
    scn = page.locator(".scn").first
    for _ in range(8):
        if scn.get_by_role("button", name="Rejouer le cas").count():
            break
        scn.locator(".scn__choice").first.click()
        scn.locator(".scn__fb .btn").click()
    ok("cas clinique jusqu'au bout", scn.get_by_role("button", name="Rejouer le cas").count() == 1)

    # Outils interactifs
    go(page, "ch4-cours")
    page.locator(".chips[aria-label] .chip").nth(1).click()
    ok("filtre de la boîte à outils", page.locator("details.tool[hidden]").count() > 0)
    for frag in ("ch7-exercer", "ch9-exercer", "ch10-cours", "ch11-cours", "ch11-exercer"):
        go(page, frag)
        if frag.endswith("cours"):
            page.get_by_role("button", name="Tout déplier").click()
        ok(f"outil interactif dans {frag}", page.locator(".widget").count() >= 1)
    go(page, "ch11-cours")
    page.get_by_role("button", name="Tout déplier").click()
    w = page.locator(".widget").first
    w.locator("input[type=range]").fill("-2")
    ok("convertisseur : percentile", w.locator(".out dd").first.inner_text().strip() in ("2", "< 1", "3"))
    go(page, "ch11-exercer")
    w = page.locator(".widget").first
    w.locator(".erfcs__item").first.locator(".switch").click()
    w.locator(".erfcs__item").first.locator(".scale").first.locator(".scale__opt").nth(3).click()
    w.get_by_role("button", name="Comparer avec la cotation de référence").click()
    ok("ERF-CS : comparaison", "Accord avec la référence" in w.inner_text())
    go(page, "ch7-exercer")
    page.get_by_role("button", name="Lancer les dés").click()
    ok("jeu du dé", page.locator(".dice-out").count() == 1)
    go(page, "ch9-exercer")
    w = page.locator(".widget").first
    n0 = w.locator("details.acc").count()
    w.locator(".chip").first.click()
    ok("aide au choix filtrée", w.locator("details.acc").count() < n0)

    # Révisions
    go(page, "revisions")
    start = page.get_by_role("button", name="Commencer la révision").or_(page.get_by_role("button", name="Réviser quand même 10 cartes au hasard"))
    start.first.click()
    page.locator(".flash__card").click()
    page.get_by_role("button", name="Je la connaissais").click()
    ok("carte révisée", page.locator(".flash__meta").count() == 1 or page.locator(".result").count() == 1)

    # Évaluation finale
    go(page, "final")
    page.get_by_role("button", name="Commencer l’évaluation").click()
    for i in range(3):
        answer_current(page)
        page.get_by_role("button", name="Suivante").click()
    page.get_by_role("button", name="Marquer pour y revenir").click()
    ok("question marquée", page.locator(".exam__cell[data-flag=true]").count() == 1)
    page.get_by_role("button", name="Terminer et voir mon score").click()
    page.get_by_role("button", name="Oui, terminer").click()
    ok("score de l'évaluation", "/ 100" in page.locator(".result__score").inner_text())
    ok("barres par chapitre", page.locator(".tb__row").count() >= 5)

    # Progrès, glossaire, bibliographie
    go(page, "progres")
    ok("tableau de bord", page.locator(".kpis > div").count() == 4 and page.locator(".db__row").count() >= 11)
    go(page, "glossaire")
    page.locator("#gloss-q").fill("psi")
    ok("glossaire filtré", 0 < page.locator(".gloss__item").count() < 10)
    go(page, "biblio")
    page.locator(".chips .chip").nth(1).click()
    ok("bibliographie filtrée", "référence(s) affichée(s)" in page.locator(".library [role=status]").inner_text())

    # Recherche
    go(page, "accueil")
    page.keyboard.press("Control+k")
    page.locator(".search input").fill("transinstitutionnalisation")
    page.wait_for_timeout(200)
    ok("résultats de recherche", page.locator(".search__hit").count() >= 1)
    page.keyboard.press("Enter")
    page.wait_for_timeout(900)
    ok("navigation vers le résultat", "/ch" in page.url and page.locator(".is-found").count() == 1)

    # Réglages
    page.get_by_role("button", name="Réglages").click()
    page.get_by_text("Sombre").click()
    ok("thème sombre", page.evaluate("document.documentElement.dataset.theme") == "dark")
    page.get_by_text("Très grand").click()
    ok("taille du texte", page.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--user-scale').trim()") == "1.25")
    page.keyboard.press("Escape")

    # Mobile : sommaire
    m = b.new_context(viewport={"width": 375, "height": 760})
    mp = m.new_page()
    mp.on("pageerror", lambda e: errors.append(f"mobile pageerror: {e}"))
    go(mp, "ch3-cours")
    mp.get_by_role("button", name="Ouvrir le sommaire").click()
    mp.wait_for_timeout(350)
    ok("sommaire mobile ouvert", mp.locator(".sidebar[data-open=true]").count() == 1)
    mp.locator(".sidebar a[href='ch5-avant.html']").click()
    mp.wait_for_timeout(350)
    ok("sommaire mobile refermé après navigation", mp.locator(".sidebar[data-open=false]").count() == 1)
    overflow = mp.evaluate("document.documentElement.scrollWidth > window.innerWidth + 1")
    ok("pas de débordement horizontal à 375 px", not overflow)
    b.close()

print("\n".join(checks))
print("\n".join(errors) if errors else "Aucune erreur console.")
sys.exit(1 if any(c.startswith("ÉCHEC") for c in checks) or errors else 0)
