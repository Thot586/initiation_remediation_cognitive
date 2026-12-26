#!/usr/bin/env python3
"""Parcours fonctionnel du site construit : navigation, volets, ancres, anciennes adresses, progression,
recherche, quiz, 320 px sans défilement horizontal, aucune erreur console.

Usage : python3 tools/functest.py   (RC_DIST=dossier pour tester une autre construction)
"""
import asyncio
import json
import os
import pathlib
import sys
import time

from playwright.async_api import async_playwright, expect

ROOT = pathlib.Path(__file__).resolve().parent.parent
DIST = (ROOT / os.environ.get("RC_DIST", "dist")).resolve()
CHROMIUM = "/opt/pw-browsers/chromium"
CHAPTERS = [f"ch{i}" for i in range(1, 13)]
PAGES = ["index", "positionnement", "bilan1", "final", "revisions", "progres", "glossaire", "biblio", "pedagogie", "madagascar", *CHAPTERS]
PARTS = ["avant", "cours", "exercer", "verifier", "sources"]

checks: list[str] = []
errors: list[str] = []


def ok(label, cond=True):
    checks.append(("OK    " if cond else "ÉCHEC ") + label)


def url(name):
    """« ch3-cours#x » → adresse file:// du fichier construit."""
    file, _, anchor = name.partition("#")
    file = file if file.endswith(".html") else f"{file}.html"
    return (DIST / file).as_uri() + (f"#{anchor}" if anchor else "")


async def page_of(browser, width=1280, height=800, **kw):
    ctx = await browser.new_context(viewport={"width": width, "height": height}, **kw)
    page = await ctx.new_page()
    page.set_default_timeout(8000)
    page.on("console", lambda m: errors.append(f"{page.url} {m.type}: {m.text}") if m.type in ("error", "warning") else None)
    page.on("pageerror", lambda e: errors.append(f"{page.url} {e}"))
    return page


def lisible(texte):
    """Texte tel qu'on le lit : sans les espaces insécables ni les gluons de la typographie."""
    return texte.replace("\u2060", "").replace("\u202f", " ").replace("\u00a0", " ").strip()


async def ready(page):
    await page.wait_for_selector("html[data-ready]", state="attached")


async def go(page, name):
    """Ouvre une page et attend que React l'ait rendue interactive."""
    await page.goto(url(name))
    await ready(page)


async def stored(page):
    await page.wait_for_timeout(300)  # l'enregistrement est différé de 150 ms
    return await page.evaluate("JSON.parse(localStorage.getItem('rc-initiation-v2') || '{}')")


async def opened(page, selector):
    """L'élément est à l'écran et aucun volet ne le cache."""
    await page.wait_for_timeout(250)
    return await page.evaluate(
        """(sel) => { const el = document.querySelector(sel); if (!el) return false;
        for (let p = el; p; p = p.parentElement) if (p.tagName === 'DETAILS' && !p.open) return false;
        const own = el.hasAttribute('data-ouvre') ? el.querySelector(':scope details') : null;
        if (own && !own.open) return false;
        const r = el.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }""",
        selector,
    )


# ------------------------------------------------------------------ scénarios


async def accueil(browser):
    for w, h in ((390, 844), (1280, 800)):
        page = await page_of(browser, w, h)
        await go(page, "index")
        ok(f"accueil {w} : titre", lisible(await page.locator("h1").inner_text()).startswith("Que voulez-vous"))
        cards = page.locator(".accueil > .groupes .carte")
        ok(f"accueil {w} : 6 chapitres de la remédiation", await cards.count() == 6)
        bottom = await cards.evaluate_all("els => Math.max(...els.map(e => e.getBoundingClientRect().bottom))")
        ok(f"accueil {w}x{h} : les 6 chapitres tiennent sur un écran ({bottom:.0f} px)", bottom <= h)
        ok(f"accueil {w} : pas de « Reprendre » sans progression", not await page.locator(".reprise").is_visible())
    phone = await page_of(browser, 390, 844)
    await phone.context.add_init_script("localStorage.setItem('rc-initiation-v2', JSON.stringify({v: 2, resume: 'ch8-cours'}))")
    await go(phone, "index")
    bottom = await phone.locator(".accueil > .groupes .carte").evaluate_all("els => Math.max(...els.map(e => e.getBoundingClientRect().bottom))")
    ok(f"accueil 390x844 avec « Reprendre » : les 6 chapitres tiennent ({bottom:.0f} px)", await phone.locator(".reprise a").is_visible() and bottom <= 844)
    ok("accueil : 15 étapes dans l’ordre", await page.locator(".ordre li").count() == 15)
    await page.get_by_role("button", name="Lancer l’échauffement").click()
    await page.locator(".wnum").first.click()
    ok("échauffement lancé", await page.locator(".warmup__grid").count() == 1)


async def navigation(browser):
    page = await page_of(browser)
    await go(page, "index")
    await page.get_by_role("navigation", name="Rubriques").get_by_role("link", name="Glossaire").click()
    await page.wait_for_url("**/glossaire.html")
    ok("barre : Glossaire")
    for start, label, target in (("ch6", "Ensuite", "bilan1"), ("bilan1", "Ensuite", "ch7"), ("ch12", "Ensuite", "final"), ("ch1", "Avant", "positionnement")):
        await go(page, start)
        await page.locator(".suite").get_by_role("link", name=label).click()
        await page.wait_for_url(f"**/{target}.html")
        ok(f"{start} : « {label} » mène à {target}")
    await go(page, "ch8")
    ok("chapitre : la question en titre", (await page.locator("h1").inner_text()).endswith("?"))
    plan = page.locator(".plan-cote")
    ok("chapitre : plan visible sur grand écran", await plan.is_visible())
    await plan.get_by_role("link", name="Vérifier").click()
    await expect(plan.locator("a[aria-current=location]")).to_have_count(1)
    ok("plan : partie courante marquée")
    phone = await page_of(browser, 390, 844)
    await go(phone, "ch8")
    ok("téléphone : plan replié", not await phone.locator(".plan-volet nav").is_visible())
    await phone.locator(".plan-volet summary").click()
    ok("téléphone : plan ouvert", await phone.locator(".plan-volet nav").is_visible())


async def volets(browser):
    page = await page_of(browser)
    await go(page, "ch8")
    first = page.locator("article.fiche[data-ouvre]").first
    titre = await first.locator("h3").inner_text()
    summary = first.locator("summary").first
    ok("volet : nom « En savoir plus : titre »", lisible(await summary.text_content()) == f"En savoir plus : {lisible(titre)}")
    await summary.click()
    ok("volet ouvert", await first.locator(".fiche__corps").first.is_visible())
    state = await stored(page)
    ok("fiche ouverte : cours vu", state.get("tabs", {}).get("ch8", {}).get("cours") is True)
    await page.locator("#avant summary").first.click()
    state = await stored(page)
    ok("volet « Avant de lire » : avant vu", state["tabs"]["ch8"].get("avant") is True)
    await page.locator(".cite__btn:visible").first.click()
    ok("bulle de référence", await page.locator(".pop").count() == 1)
    await page.keyboard.press("Escape")
    ok("bulle fermée par Échap", await page.locator(".pop").count() == 0)
    await go(page, "ch3")
    await page.evaluate("document.querySelectorAll('details').forEach(d => d.open = true)")
    await page.locator("button.term:visible").first.click()
    ok("bulle de sigle", await page.locator(".pop .gloss-card").count() == 1)
    shown = 0
    for ch in CHAPTERS:  # ce qui touche à la sécurité s'affiche sans clic
        await go(page, ch)
        direct = page.locator("article.fiche:not([data-ouvre]) > .fiche__corps")
        for i in range(await direct.count()):
            shown += 1
            if not await direct.nth(i).is_visible():
                ok(f"{ch} : fiche de sécurité visible sans clic", False)
    ok(f"fiches visibles sans clic ({shown})", shown > 0)


async def ancres(browser):
    page = await page_of(browser)
    await go(page, "ch8")
    fiche = await page.locator("article.fiche[data-ouvre]").nth(2).get_attribute("id")
    await go(page, f"ch8#{fiche}")
    ok("ancre : la fiche s'ouvre à l'arrivée", await opened(page, f"#{fiche}"))
    await go(page, "ch8")
    await page.evaluate(f"location.hash = '{fiche}'")
    ok("ancre : la fiche s'ouvre sans rechargement", await opened(page, f"#{fiche}"))
    await page.evaluate(f"document.querySelector('#{fiche} details').open = false")
    await page.locator(f".plan-cote a[href='#{fiche}']").click()
    ok("ancre : second clic sur le même lien", await opened(page, f"#{fiche}"))
    await go(page, "ch8#sources")
    ok("ancre : les sources s'ouvrent", await opened(page, "#sources"))


async def anciennes_adresses(browser):
    page = await page_of(browser)
    for ch in ("ch1", "ch8", "ch12"):
        for part in PARTS:
            await page.goto(url(f"{ch}-{part}"))
            await page.wait_for_url(f"**/{ch}.html#{part}")
    ok("anciennes adresses : ch1, ch8, ch12 mènent à leur partie")
    await go(page, "index")
    await page.goto(url("ch5-sources"))
    await page.wait_for_url("**/ch5.html#sources")
    await ready(page)
    ok("ancienne adresse des sources : volet ouvert", await opened(page, "#sources"))
    await page.goto(url("ch3-cours#ch3-eval"))
    await page.wait_for_url("**/ch3.html#ch3-eval")
    await ready(page)
    ok("ancienne adresse : l'ancre demandée est gardée", await opened(page, "#ch3-eval"))
    await page.goto(url("index") + "#ch4-exercer")
    await page.wait_for_url("**/ch4.html#exercer")
    ok("adresse de la version à page unique redirigée")
    nojs = await page_of(browser, java_script_enabled=False)
    await nojs.goto(url("ch2-verifier"))
    await nojs.wait_for_url("**/ch2.html#verifier")
    ok("ancienne adresse sans JavaScript")
    await nojs.goto(url("ch8"))
    await nojs.locator("article.fiche details > summary").first.click()
    ok("sans JavaScript : le volet s'ouvre", await nojs.locator("article.fiche details[open] .fiche__corps").first.is_visible())
    ok("sans JavaScript : pas de touche Chercher", not await nojs.locator(".haut__chercher").is_visible())


async def progression(browser):
    ancien = {
        "v": 2, "quizzes": {"pos": {"done": True, "last": 0.5, "best": 0.5, "first": 0.5, "n": 10, "at": 1}},
        "tabs": {"ch3": {"cours": True}}, "flash": {}, "self": {}, "notes": {"x": "une note"},
        "exam": {"history": []}, "scale": 1, "theme": "dark", "resume": "ch3-cours",
    }
    for key in ("rc-initiation-v2", "rc-initiation-v1"):
        page = await page_of(browser)
        await page.context.add_init_script(
            f"if (!sessionStorage.getItem('pose')) {{ localStorage.setItem('{key}', {json.dumps(json.dumps(ancien))}); sessionStorage.setItem('pose', '1'); }}"
        )
        await go(page, "index")
        lien = page.locator(".reprise a")
        ok(f"{key} : « Reprendre » proposé", await lien.is_visible() and await lien.get_attribute("href") == "ch3.html#cours")
        await go(page, "ch3")
        await page.evaluate("document.querySelector('#exercer').scrollIntoView()")
        await page.wait_for_timeout(1400)  # une partie est lue après 1 seconde à l'écran
        state = await stored(page)
        ok(f"{key} : rien de perdu", bool(state.get("quizzes", {}).get("pos")) and state.get("notes") == {"x": "une note"} and state["tabs"]["ch3"].get("cours") is True)
        ok(f"{key} : partie lue à l'écran marquée", state["tabs"]["ch3"].get("exercer") is True)
        ok(f"{key} : reprise à la partie lue", state.get("resume") == "ch3-exercer")


async def recherche(browser):
    page = await page_of(browser)
    await go(page, "index")
    await page.keyboard.press("Control+k")
    await page.locator(".search input").fill("transinstitutionnalisation")
    await page.locator(".search__hit").first.wait_for()
    await page.keyboard.press("Enter")
    await page.wait_for_url("**/ch*.html*")
    await page.locator(".is-found").wait_for()
    ok("recherche : mène au passage", await opened(page, ".is-found"))
    await go(page, "ch8")
    await page.locator(".haut__chercher").click()
    await page.locator(".search input").fill("transfert")
    await page.locator(".search__hit").first.wait_for()
    ok("recherche : la fiche qui porte le mot vient d'abord", "Le transfert" in await page.locator(".search__where").first.inner_text())
    await page.locator(".search__hit", has_text="Chapitre 8").first.click()
    await page.locator(".is-found").wait_for()
    ok("recherche sur la même page : passage ouvert", await opened(page, ".is-found"))


async def repondre(card):
    """Répond à la question affichée ; une question à ordonner se valide telle quelle."""
    if await card.locator(".opt").count():
        await card.locator(".opt").first.click()
    for row in await card.locator(".match__row").all():
        if await row.locator("select").count():
            await row.locator("select").select_option(index=1)
        else:
            await row.locator(".mchip").first.click()


async def finir(page, root, je_ne_sais_pas=False):
    await root.get_by_role("button", name="Commencer le quiz").click()
    for _ in range(40):
        if await page.locator(".result").count():
            return True
        if je_ne_sais_pas:
            await page.get_by_role("button", name="Je ne sais pas").click()
        else:
            await repondre(page.locator(".qcard").first)
            await page.get_by_role("button", name="Valider ma réponse").click()
        await page.locator(".qactions button").first.click()
    return False


async def quiz(browser):
    page = await page_of(browser)
    await go(page, "positionnement")
    ok("quiz de positionnement terminé", await finir(page, page.locator(".quiz").first))
    await go(page, "ch1")
    await page.locator("#avant summary").first.click()
    ok("quiz de départ du chapitre terminé", await finir(page, page.locator("#avant .quiz").first, True))
    await go(page, "final")
    await page.get_by_role("button", name="Commencer l’évaluation").click()
    for _ in range(3):
        await repondre(page.locator(".qcard").first)
        await page.get_by_role("button", name="Suivante").click()
    await page.get_by_role("button", name="Terminer et voir mon score").click()
    await page.get_by_role("button", name="Oui, terminer").click()
    ok("score de l'évaluation finale", "/ 100" in await page.locator(".result__score").inner_text())
    await go(page, "progres")
    ok("mes progrès : évaluation inscrite", (await stored(page))["exam"].get("last") is not None)


async def pages_annexes(browser):
    page = await page_of(browser)
    await go(page, "ch4")
    ok("boîte à outils : 4 familles", await page.locator("#outils .toolfam").count() == 4)
    await page.locator("#outils .filtres button").nth(1).click()
    ok("boîte à outils filtrée", await page.locator("#outils article.tool[hidden]").count() > 0)
    await go(page, "glossaire")
    await page.locator("#gloss-q").fill("psi")
    await expect(page.locator(".library [role=status]")).to_contain_text("trouvé")
    ok("glossaire filtré", 0 < await page.locator(".gloss__item").count() < 15)
    await go(page, "biblio")
    await page.locator(".filtres button").nth(1).click()
    ok("bibliographie filtrée", await page.locator(".library section").count() == 1)
    await go(page, "madagascar")
    ok("Madagascar : 10 lignes en 3 groupes", await page.locator(".mada-page .groupe > .mada > li").count() == 10)
    volet = page.locator("#outils-droits")
    await volet.locator("summary").click()
    ok("Madagascar : 42 outils et les 4 mots des droits", await volet.locator(".mada > li").count() == 42 and await volet.locator("dt").count() == 4)
    await go(page, "index")
    liens = await page.locator("a.ligne").evaluate_all("els => els.map(e => e.getAttribute('href'))")
    cibles = []
    for lien in liens:
        adresse, _, ancre = lien.partition("#")
        await go(page, adresse.removesuffix(".html"))
        cibles.append(not ancre or await page.locator(f"#{ancre}").count() == 1)
    ok("accueil : les 12 liens « S'exercer » mènent à leur cible", len(cibles) == 12 and all(cibles))
    await go(page, "index")
    await page.get_by_role("button", name="Réglages d’affichage").click()
    await page.get_by_text("Très grand").click()
    ok("taille du texte", await page.evaluate("document.documentElement.style.getPropertyValue('--user-scale')") == "1.25")
    await page.get_by_role("button", name="Effacer ma progression").click()
    ok("effacement : une confirmation est demandée", await page.get_by_role("button", name="Oui, tout effacer").is_visible())


async def etroit(browser, pages):
    page = await page_of(browser, 320, 700)
    for name in pages:
        await go(page, name)
        await page.evaluate("document.querySelectorAll('details').forEach(d => d.open = true)")
        w = await page.evaluate("document.documentElement.scrollWidth")
        ok(f"320 px sans défilement horizontal : {name} ({w})", w <= 320)


def statique():
    fautes = [f.name for f in DIST.glob("*.html") if any("src=" not in s.split(">")[0] for s in f.read_text(encoding="utf-8").split("<script")[1:])]
    ok(f"aucun script en ligne dans les pages {fautes or ''}".rstrip(), not fautes)


async def main():
    start = time.time()
    statique()
    async with async_playwright() as p:
        browser = await p.chromium.launch(executable_path=CHROMIUM)
        gate = asyncio.Semaphore(4)

        async def run(label, coro):
            async with gate:
                try:
                    await coro
                except Exception as e:  # un scénario qui casse ne masque pas les autres
                    ok(f"{label} : {str(e).splitlines()[0]}", False)

        scenarios = (accueil, navigation, volets, ancres, anciennes_adresses, progression, recherche, quiz, pages_annexes)
        await asyncio.gather(
            *(run(f.__name__, f(browser)) for f in scenarios),
            *(run(f"320 px {i}", etroit(browser, PAGES[i::3])) for i in range(3)),
        )
        await browser.close()
    failed = [c for c in checks if c.startswith("ÉCHEC")]
    print("\n".join(checks))
    print("\n".join(dict.fromkeys(errors)) if errors else "Aucune erreur console.")
    print(f"{len(checks) - len(failed)}/{len(checks)} contrôles réussis, {time.time() - start:.0f} s")
    sys.exit(1 if failed or errors else 0)


if __name__ == "__main__":
    asyncio.run(main())
