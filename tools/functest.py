#!/usr/bin/env python3
"""Parcours fonctionnel du site construit : navigation, volets, ancres, anciennes adresses, progression,
recherche, quiz, essentiel sur un écran, lien vers l'espace professionnel, chiffres de baisse absents, versions de Madagascar
(avec un faux portail local), 320 px sans défilement horizontal, aucune erreur console.

Usage : python3 tools/functest.py   (RC_DIST=dossier, CHROMIUM=chemin si nécessaire)
"""
import asyncio
import json
import os
import pathlib
import subprocess
import sys
import tempfile
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit

from playwright.async_api import async_playwright, expect

ROOT = pathlib.Path(__file__).resolve().parent.parent
DIST = (ROOT / os.environ.get("RC_DIST", "dist")).resolve()
CHROMIUM = os.environ.get("CHROMIUM", "/opt/pw-browsers/chromium")
CHAPTERS = [f"ch{i}" for i in range(1, 13)]
PAGES = ["index", "positionnement", "bilan1", "final", "revisions", "progres", "glossaire", "biblio", "pedagogie", "madagascar", *CHAPTERS]
PARTS = ["avant", "cours", "exercer", "verifier", "sources"]

checks: list[str] = []
errors: list[str] = []

PORTAIL = "https://espace.fenohasina.fr/adaptations/publication.json"
ESPACE = "https://espace.fenohasina.fr/professionnels/"

# Ce qui dit comment baisser une dose est réservé à l'espace professionnel : ces mots trahiraient un reste.
# « ECAB » n'y est pas : l'échelle reste dans le cours.
RETIRES = (
    "quarantième", "un quart de la dose", "25 % de la dose", "25 % de dose", "un quart de la dernière dose",
    "un quart (ou la moitié)", "par exemple un quart", "réduite d'un quart", "10 % de la dose", "10 % ou moins",
    "toutes les trois semaines", "3 à 6 mois", "en six semaines", "4 à 10 semaines", "sur quelques semaines",
    "sur quatre semaines dans l'une", "quelques semaines à un an", "un an ou plus", "2,25 ; 1,7",
    "La bonne courbe", "decroissance-hyperbolique",
)


def ok(label, cond=True):
    checks.append(("OK    " if cond else "ÉCHEC ") + label)


def url(name):
    """« ch3-cours#x » → adresse file:// du fichier construit."""
    file, _, anchor = name.partition("#")
    file = file if file.endswith(".html") else f"{file}.html"
    return (DIST / file).as_uri() + (f"#{anchor}" if anchor else "")


async def page_of(browser, width=1280, height=800, **kw):
    ctx = await browser.new_context(viewport={"width": width, "height": height}, **kw)
    await sans_portail(ctx)
    page = await ctx.new_page()
    page.set_default_timeout(8000)
    page.on("console", lambda m: errors.append(f"{page.url} {m.type}: {m.text}") if m.type in ("error", "warning") else None)
    page.on("pageerror", lambda e: errors.append(f"{page.url} {e}"))
    return page


def publication(fiches):
    return json.dumps({"format": 1, "cours": "remediation-cognitive", "pays": "madagascar", "fiches": fiches})


async def sans_portail(ctx):
    """Les essais ne sortent pas sur le réseau : le portail répond qu'aucune version n'est en ligne."""
    await ctx.route(PORTAIL, lambda r: r.fulfill(body=publication({}), content_type="application/json", headers={"Access-Control-Allow-Origin": "*"}))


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


async def espace_pro(browser):
    """Le lien du pied de page se touche et se voit au clavier ; les avertissements du chapitre 6 se lisent sans clic."""
    page = await page_of(browser, 320, 700)
    for nom in ("index", "ch6", "madagascar"):
        await go(page, nom)
        lien = page.locator("footer").get_by_role("link", name="Espace professionnel")
        await lien.focus()
        await page.keyboard.press("Shift+Tab")
        await page.keyboard.press("Tab")
        vu = await lien.evaluate("e => { const s = getComputedStyle(e); return document.activeElement === e && s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0 }")
        boite = await lien.bounding_box()
        ok(f"{nom} 320 px : « Espace professionnel » au clavier, cible de {boite['height']:.0f} px", vu and boite["height"] >= 44)
    await go(page, "madagascar")
    boite = await page.locator("main").get_by_role("link", name="Ouvrir l’espace professionnel").bounding_box()
    ok(f"madagascar.html : le lien de la page a une cible de {boite['height']:.0f} px", boite["height"] >= 44)
    await go(page, "ch6")
    lu = lisible(await page.locator("main").inner_text())
    for avertissement in ("Jamais seul, jamais d’un coup", "des hallucinations ou des convulsions imposent une hospitalisation", "L’arrêt brutal est"):
        ok(f"ch6, sans clic : « {avertissement} »", avertissement in lu)


async def accueil(browser):
    for w, h in ((390, 844), (1280, 800)):
        page = await page_of(browser, w, h)
        await go(page, "index")
        ok(f"accueil {w} : titre", lisible(await page.locator("h1").inner_text()).endswith("Que voulez-vous savoir ?"))
        cards = page.locator(".premier .groupes .carte")
        ok(f"accueil {w} : 6 chapitres de la remédiation", await cards.count() == 6)
        bottom = await cards.evaluate_all("els => Math.max(...els.map(e => e.getBoundingClientRect().bottom))")
        ok(f"accueil {w}x{h} : les 6 chapitres tiennent sur un écran ({bottom:.0f} px)", bottom <= h)
        ok(f"accueil {w} : pas de « Reprendre » sans progression", not await page.locator(".reprise").is_visible())
    phone = await page_of(browser, 390, 844)
    await phone.context.add_init_script("localStorage.setItem('rc-initiation-v2', JSON.stringify({v: 2, resume: 'ch8-cours'}))")
    await go(phone, "index")
    bottom = await phone.locator(".premier .groupes .carte").evaluate_all("els => Math.max(...els.map(e => e.getBoundingClientRect().bottom))")
    ok(f"accueil 390x844 avec « Reprendre » : les 6 chapitres tiennent ({bottom:.0f} px)", await phone.locator(".reprise a").is_visible() and bottom <= 844)
    ok("accueil : 15 étapes dans l’ordre", await page.locator(".ordre li").count() == 15)
    await page.get_by_role("button", name="Lancer l’échauffement").click()
    await page.locator(".wnum").first.click()
    ok("échauffement lancé", await page.locator(".warmup__grid").count() == 1)


# Fenêtres laissées par le navigateur, barres comprises : téléphones debout et couchés, tablettes, portables, grands écrans.
FENETRES = [(320, 568), (360, 560), (375, 553), (390, 664), (412, 732), (667, 331), (600, 560), (720, 600), (768, 940), (844, 330),
            (900, 560), (1024, 650), (1280, 585), (1366, 625), (1440, 760), (1920, 940), (2560, 1200)]


async def premier_ecran(browser):
    """L'essentiel sur un écran : les 6 chapitres à l'accueil, la phrase clé et les 4 points d'un chapitre."""
    page = await page_of(browser)
    for nom, bloc in [("index", ".premier .groupes"), *[(c, ".essentiel dl") for c in CHAPTERS]]:
        await go(page, nom)
        coupes = []
        for w, h in FENETRES:
            await page.set_viewport_size({"width": w, "height": h})
            bas = await page.locator(bloc).first.evaluate("e => e.getBoundingClientRect().bottom + scrollY")
            if bas > h:
                coupes.append(f"{w}x{h} (+{bas - h:.0f})")
        ok(f"premier écran, {nom} : tient dans {len(FENETRES)} fenêtres {' '.join(coupes)}", not coupes)


async def texte_agrandi(browser):
    """Le texte à 200 % se lit à 360 px, puis à 320 px dans un chapitre et le glossaire."""
    page = await page_of(browser, 360, 800)
    for nom in CHAPTERS:
        await go(page, nom)
        largeur, defilement = await page.evaluate("""async () => {
          const racine = document.documentElement;
          racine.style.fontSize = "200%";
          await document.fonts.ready;
          return [racine.clientWidth, racine.scrollWidth];
        }""")
        ok(f"texte à 200 %, {nom} : {defilement} px dans {largeur} px", defilement <= largeur)
    await page.set_viewport_size({"width": 320, "height": 256})
    for nom in ("ch3", "glossaire"):
        await go(page, nom)
        defilement = await page.evaluate("""async () => {
          document.documentElement.style.fontSize = "200%";
          document.querySelectorAll("details").forEach(d => d.open = true);
          await document.fonts.ready;
          return document.documentElement.scrollWidth;
        }""")
        ok(f"texte à 200 %, {nom} à 320 × 256 : {defilement} px dans 320 px", defilement <= 320)


async def scenes(browser):
    """Les scènes peintes : chargées, décrites ; celle d'un cas laisse voir sa question et ses choix."""
    page = await page_of(browser, 1366, 700)
    for nom, lieu, n in (("ch2", ".scn .scene img", 1), ("ch3", "#ch3-psi .scene img", 1), ("ch12", "#ch12-seance .scene img", 1), ("ch12", ".scn .scene img", 3)):
        await go(page, nom)
        images = page.locator(lieu)
        await expect(images).to_have_count(n)
        for i in range(n):
            image = images.nth(i)
            await image.scroll_into_view_if_needed()
            vue = await image.evaluate("async e => { await e.decode(); return e.naturalWidth > 0 && e.alt.length > 40 }")
            ok(f"scène {await image.get_attribute('src')} : chargée, décrite", vue)
    for i in range(3):
        cas = page.locator(".scn").nth(i)
        haut = await cas.evaluate("e => e.querySelector('.scn__choices').getBoundingClientRect().bottom - e.getBoundingClientRect().top")
        barre = await page.locator("header").first.evaluate("e => e.getBoundingClientRect().height")
        ok(f"cas {i + 1} : image, question et choix sur un écran de 1366x700 ({haut + barre:.0f} px)", haut + barre <= 700)
    cas = page.locator(".scn").first
    await cas.locator(".scn__choice").first.click()
    await cas.get_by_role("button", name="Continuer").click()
    ok("cas : la scène ne montre que le départ", await cas.locator(".scene").count() == 0)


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


async def retour_lecture(browser):
    """Un retour sans cache rétablit le passage avant même que les polices arrivent."""
    for largeur, mobile in ((1280, False), (390, True)):
        page = await page_of(browser, largeur, 844, has_touch=mobile, reduced_motion="reduce")
        servir_polices = asyncio.Event()
        servir_polices.set()
        try:
            demandes_en_attente = asyncio.Event()
            site = "http://cours.test"

            async def servir(route):
                fichier = DIST / urlsplit(route.request.url).path.lstrip("/")
                if fichier.suffix == ".woff2" and not servir_polices.is_set():
                    demandes_en_attente.set()
                    await servir_polices.wait()
                if fichier.is_file():
                    await route.fulfill(path=fichier)
                else:
                    await route.fulfill(status=404)

            # Intercepter les requêtes neutralise le cache HTTP. Playwright désactive le cache de navigation de Chromium.
            await page.context.route(f"{site}/**", servir)
            await page.goto(f"{site}/ch3.html")
            await ready(page)
            fiche = page.locator("#ch3-auto")
            await fiche.locator("summary").first.click()
            terme = fiche.locator("button.term").first
            await terme.focus()
            await terme.evaluate("e => e.scrollIntoView({block: 'center'})")
            await page.evaluate("document.fonts.ready.then(() => null)")
            avant = await terme.evaluate("e => e.getBoundingClientRect().top")
            y = await page.evaluate("scrollY")
            await page.locator("header a[href='glossaire.html']").evaluate("a => a.click()")
            await page.wait_for_url("**/glossaire.html")
            await ready(page)
            await page.evaluate("document.fonts.ready.then(() => null)")
            servir_polices.clear()
            await page.go_back(wait_until="commit")
            await asyncio.wait_for(demandes_en_attente.wait(), timeout=8)
            await ready(page)
            try:
                await expect(terme).to_be_focused(timeout=2000)
                maintenant = await terme.evaluate("""e => ({
                    haut: e.getBoundingClientRect().top, volet: e.closest('details').open, polices: document.fonts.status
                })""")
                ok(f"retour à {largeur} px avant les polices : volet, focus et passage",
                   maintenant["volet"] and maintenant["polices"] == "loading" and abs(maintenant["haut"] - avant) <= 2)
            finally:
                if mobile:
                    await page.keyboard.press("Control+Home")
                    await page.wait_for_function("scrollY === 0")
                servir_polices.set()
            await page.evaluate("document.fonts.ready.then(() => new Promise(requestAnimationFrame))")
            apres = await page.evaluate("scrollY")
            ok(f"polices tardives à {largeur} px : {'défilement choisi conservé' if mobile else 'position exacte'}",
               apres <= 2 if mobile else abs(apres - y) <= 2)
        finally:
            servir_polices.set()
            await page.context.close()


async def glossaire_depuis_une_fiche(browser):
    """Le sigle ouvre une définition et le retour retrouve le même appel, y compris au clavier."""
    for tactile in (False, True):
        page = await page_of(browser, 390, 844, has_touch=tactile, reduced_motion="reduce")
        try:
            await go(page, "ch3")
            fiche = page.locator("#ch3-auto")
            await fiche.locator("summary").first.click()
            terme = fiche.get_by_role("button", name="ELADEB", exact=True)
            definition = terme.locator("[role=tooltip]")
            if not tactile:
                await terme.hover()
                await expect(definition).to_be_visible()
                await page.mouse.move(0, 0)
                await terme.focus()
                await page.keyboard.press("Tab")
                await page.keyboard.press("Shift+Tab")
                await expect(definition).to_be_visible()
                await page.keyboard.press("Escape")
                await expect(definition).to_be_hidden()
                await page.keyboard.press("Enter")
                await page.keyboard.press("Escape")
                await expect(terme).to_be_focused()
                await page.keyboard.press("Enter")
                await page.keyboard.press("Tab")
                await expect(page.get_by_role("link", name="Voir dans le glossaire")).to_be_focused()
                await page.keyboard.press("Enter")
            else:
                await terme.tap()
                await page.get_by_role("link", name="Voir dans le glossaire").tap()
            await page.wait_for_url("**/glossaire.html#g-ELADEB")
            await expect(page.locator("#g-ELADEB dt")).to_be_focused()
            if tactile:
                await page.locator("header .barre-retour").tap()
            else:
                await page.go_back(wait_until="commit")
            await page.wait_for_url("**/ch3.html")
            await expect(terme).to_be_focused()
            await expect(fiche.locator("details").first).to_have_attribute("open", "")
            await expect(page.locator(".pop")).to_have_count(0)
            await page.go_forward(wait_until="commit")
            await page.wait_for_url("**/glossaire.html#g-ELADEB")
            await expect(page.locator("#g-ELADEB dt")).to_be_focused()
            ok(f"sigle : définition, entrée du glossaire, retour exact et suivant ({'toucher' if tactile else 'clavier'})")
        finally:
            await page.context.close()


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
    champ = page.locator(".search input")
    for nom, ouvrir in (("touche", page.locator(".haut__chercher").click), ("/", lambda: page.keyboard.press("/")), ("Ctrl+K", lambda: page.keyboard.press("Control+k"))):
        await ouvrir()
        try:
            await expect(champ).to_be_focused(timeout=2000)
            ok(f"recherche ouverte par {nom} : le champ a le focus")
        except AssertionError:
            ok(f"recherche ouverte par {nom} : le champ a le focus", False)
        await page.keyboard.press("Escape")
        await expect(champ).to_have_count(0)  # la fermeture est enregistrée après l'évènement « close »
    await page.keyboard.press("Control+k")
    await champ.fill("transinstitutionnalisation")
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


async def fiche_atteinte(page):
    """Suit « Revoir la notion dans le cours » : la fiche visée s'ouvre et reçoit le focus."""
    lien = page.get_by_role("link", name="Revoir la notion dans le cours").first
    href = await lien.get_attribute("href")
    fiche = href.partition("#")[2]
    await lien.click()
    await page.wait_for_url(f"**/{href}")
    await ready(page)
    a_l_ecran = await opened(page, f"#{fiche}")
    focus = await page.locator(f"#{fiche}").evaluate("""el =>
      document.activeElement === el.querySelector(":scope > h2, :scope > h3, :scope > details[open] > summary")
    """)
    return href, a_l_ecran and focus


async def fiches_et_messages(browser):
    page = await page_of(browser)
    await go(page, "ch1")
    await page.locator("#avant summary").first.click()
    quiz_depart = page.locator("#avant .quiz").first
    ok("nom « Quiz de départ »", lisible(await quiz_depart.locator("h3").inner_text()) == "Quiz de départ")
    await quiz_depart.get_by_role("button", name="Commencer le quiz").click()
    await quiz_depart.get_by_role("button", name="Je ne sais pas").click()
    ok("quiz de départ : la notion est « plus bas dans cette page »", "plus bas dans cette page" in lisible(await quiz_depart.locator(".feedback").inner_text()))
    href, atteinte = await fiche_atteinte(page)
    ok(f"fiche de la même page ouverte avec le focus ({href})", atteinte)

    await go(page, "ch1")
    await page.locator("#avant summary").first.click()
    await finir(page, page.locator("#avant .quiz").first, True)
    fin = page.locator("#avant .result")
    ok("fin du quiz de départ : « Lire le chapitre »", await fin.get_by_role("link", name="Lire le chapitre").get_attribute("href") == "ch1.html#cours")
    ok("fin du quiz de départ : « Revoir mes 4 erreurs »", "Revoir mes 4 erreurs" in lisible(await fin.inner_text()))

    await go(page, "positionnement")
    bloc = page.locator(".quiz").first
    await bloc.get_by_role("button", name="Commencer le quiz").click()
    await bloc.get_by_role("button", name="Je ne sais pas").click()
    ok("positionnement : la notion est « dans le cours »", "expliquée dans le cours" in lisible(await bloc.locator(".feedback").inner_text()))
    href, atteinte = await fiche_atteinte(page)
    ok(f"fiche d’une autre page ouverte avec le focus ({href})", atteinte)
    await go(page, "positionnement")
    await finir(page, page.locator(".quiz").first, True)
    ok("fin du positionnement : comparaison avec l’évaluation finale", "comparé à celui de l’évaluation finale" in lisible(await page.locator(".result").inner_text()))

    await go(page, "bilan1")
    bilan = page.locator(".quiz").first
    ok("nom « Bilan des chapitres 1 à 6 »", lisible(await bilan.locator("h3").inner_text()) == "Bilan des chapitres 1 à 6")
    await finir(page, bilan)
    fin = page.locator(".result")
    liens = await fin.locator(".result__chapitres a").evaluate_all("els => els.map(e => e.getAttribute('href'))")
    texte = lisible(await fin.inner_text())
    attendu = "Ces chapitres méritent" if len(liens) > 1 else "Ce chapitre mérite"
    ok(f"fin du bilan : les chapitres à revoir sont nommés ({len(liens)})", bool(liens) and attendu in texte and all(h.endswith(".html#cours") for h in liens))

    await go(page, "final")
    await page.get_by_role("button", name="Commencer l’évaluation").click()
    total = int((await page.locator(".exam__bar").inner_text()).split("/")[1].split()[0])
    await go(page, "index")
    ok(f"évaluation finale : l’accueil annonce ses {total} questions", f"{total} questions, notées sur 100" in lisible(await page.locator("main").text_content()))

    await go(page, "ch11#outil-erfcs")
    outil = page.locator("#outil-erfcs")
    calculer = outil.get_by_role("button", name="Calculer mes totaux")
    await calculer.click()
    reponse = lisible(await outil.locator("[aria-live=polite]").inner_text())
    ok("ERF-CS sans réponse : message et nombre de réponses manquantes", "Répondez d’abord à au moins une question" in reponse and "Il manque 14 réponses" in reponse)
    await outil.get_by_text("Difficulté présente").first.click()
    await calculer.click()
    ok("ERF-CS : fréquence et pénibilité manquantes comptées", "Il manque 2 réponses" in lisible(await outil.locator("[aria-live=polite]").inner_text()))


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


class FauxPortail:
    """publication.json servi en local ; « mode » : bon, panne, lent ou abime."""

    def __init__(self):
        self.mode, self.fiches, self.demandes = "bon", {}, []
        portail = self

        class Reponse(BaseHTTPRequestHandler):
            def do_GET(self):
                portail.demandes.append({k.lower(): v for k, v in self.headers.items()})
                mode = portail.mode
                if mode == "panne":
                    self.close_connection = True
                    return
                if mode == "lent":
                    time.sleep(6)
                corps = publication(portail.fiches)
                if mode == "abime":
                    corps = corps[: len(corps) // 2]
                try:
                    self.send_response(200)
                    self.send_header("Content-Type", "application/json")
                    self.send_header("Access-Control-Allow-Origin", "*")
                    self.send_header("Cache-Control", "no-store")
                    self.end_headers()
                    self.wfile.write(corps.encode())
                except OSError:
                    pass  # la page a cessé d'attendre

            def log_message(self, *args):
                pass

        self.serveur = ThreadingHTTPServer(("127.0.0.1", 0), Reponse)
        threading.Thread(target=self.serveur.serve_forever, daemon=True).start()
        self.adresse = f"http://127.0.0.1:{self.serveur.server_port}/publication.json"


def construire(portail, dossier):
    """Le site tel qu'il est publié, avec l'adresse du faux portail, et les textes d'origine."""
    env = {**os.environ, "RC_DIST": str(dossier / "site"), "RC_ADAPTATIONS": portail.adresse}
    subprocess.run(["node", "scripts/build.mjs"], cwd=ROOT, env=env, check=True, capture_output=True)
    sortie = dossier / "originaux.json"
    subprocess.run(["node", "tools/adaptations/originaux.mjs", str(sortie)], cwd=ROOT, check=True, capture_output=True)
    return dossier / "site", json.loads(sortie.read_text(encoding="utf-8"))


async def versions(browser):
    portail = FauxPortail()
    with tempfile.TemporaryDirectory() as tmp:
        site, originaux = await asyncio.to_thread(construire, portail, pathlib.Path(tmp))
        fiches = {f["id"]: f for f in originaux["fiches"]}
        tad, jeux = fiches["ch12-tad"]["textes"], fiches["ch12-jeux"]["textes"]
        travail = next(t for t in tad if t.get("titre") == "Mémoire de travail")
        marche = "**Mémoire de travail** : faire le total de ses achats au marché."
        piege = "**Fahatsiarovana** <script>window.__pirate = 1</script> <img src=x onerror=window.__pirate=1>"
        version = lambda langue, textes: {"langue": langue, "auteur": "Infirmière", "relecteur": "Psychologue", "date": "2027-01-15", "textes": textes}
        portail.fiches = {
            "ch12-tad": [version("fr-MG", {travail["cle"]: marche}), version("mg", {travail["cle"]: piege, "0123456789abcdef": "Ancien"})],
            "ch12-jeux": [version("mg", {jeux[0]["cle"]: "Kilalao maro."})],
        }

        ctx = await browser.new_context(viewport={"width": 1280, "height": 800})
        await ctx.add_cookies([{"name": "temoin", "value": "1", "url": portail.adresse}])
        page = await ctx.new_page()
        page.set_default_timeout(8000)
        page.on("pageerror", lambda e: errors.append(f"{page.url} {e}"))
        # Une demande sans réponse s'inscrit d'elle-même à la console : c'est le seul message attendu.
        page.on("console", lambda m: errors.append(f"{page.url} {m.text}") if m.type in ("error", "warning") and "Failed to load resource" not in m.text else None)

        async def ouvrir(fiche="ch12-tad"):
            await page.goto((site / "ch12.html").as_uri())
            await ready(page)
            await page.evaluate("(id) => document.querySelector(`#${id} details`).open = true", fiche)
            return page.locator(f"#{fiche}")

        def touche(bloc, nom):
            return bloc.get_by_role("button", name=nom, exact=True)

        async def texte(bloc):
            return lisible(await bloc.locator(".versions__texte").inner_text())

        bloc = await ouvrir()
        await expect(bloc.get_by_role("group", name="Version affichée").get_by_role("button")).to_have_count(3)
        origine = await texte(bloc)
        ok("versions : l'original d'abord", "avec le ticket" in origine and await touche(bloc, "Version d’origine").get_attribute("aria-pressed") == "true")
        ok("versions : ni auteur ni avis sur l'original", not await bloc.locator(".versions__notes").count())
        entetes = portail.demandes[0]
        ok(f"versions : 1 demande, sans témoin ni adresse de page ({len(portail.demandes)})", len(portail.demandes) == 1 and "cookie" not in entetes and "referer" not in entetes)

        await touche(bloc, "Madagascar").focus()
        await page.keyboard.press("Enter")
        adapte = bloc.locator(".versions__texte span[lang=fr-MG]")
        ok("Madagascar au clavier : texte remplacé, langue posée", await adapte.count() == 1 and "au marché" in await adapte.inner_text())
        attendu = origine.replace("de ses courses en notant au fur et à mesure, puis vérifier avec le ticket", "de ses achats au marché")
        ok("Madagascar : les autres textes sont ceux du cours", await texte(bloc) == attendu)
        notes = lisible(await bloc.locator(".versions__notes").inner_text())
        ok("Madagascar : auteur, relecteur, date, sources", "Version écrite par Infirmière, relue par Psychologue, le 15 janvier 2027." in notes and "Les sources sont dans la version d’origine." in notes and "a changé" not in notes)
        ok("la demande reste unique après un changement de version", len(portail.demandes) == 1)

        await touche(bloc, "Malagasy").focus()
        await page.keyboard.press("Space")
        ok("Malagasy : <script> affiché comme du texte", "<script>window.__pirate = 1</script>" in await bloc.locator("span[lang=mg]").inner_text())
        ok("Malagasy : rien n'est exécuté ni créé", await page.evaluate("window.__pirate") is None and not await bloc.locator(".versions__texte :is(script, img)").count())
        ok("Malagasy : le texte sans original est signalé", "L’original a changé depuis. Les textes concernés sont ceux du cours." in lisible(await bloc.inner_text()))

        autre = page.locator("#ch12-jeux")
        await autre.locator("summary").first.click()
        ok("le choix vaut pour la fiche suivante", "Kilalao maro." in await texte(autre) and await touche(autre, "Malagasy").get_attribute("aria-pressed") == "true")
        await expect(autre.get_by_role("group", name="Version affichée").get_by_role("button")).to_have_count(2)
        bloc = await ouvrir()
        ok("le choix est gardé à la page suivante", await touche(bloc, "Malagasy").get_attribute("aria-pressed") == "true")
        await touche(bloc, "Version d’origine").click()
        ok("retour à l'original, à l'identique", await texte(bloc) == origine and not await bloc.locator("[lang=mg], [lang=fr-MG]").count())

        await touche(bloc, "Madagascar").click()

        for mode in ("panne", "abime", "lent"):
            portail.mode = mode
            debut = time.time()
            bloc = await ouvrir()
            await expect(bloc.locator("span[lang=fr-MG]")).to_be_visible(timeout=5000)
            ok(f"portail {mode} : la dernière réponse bonne sert ({time.time() - debut:.1f} s)", time.time() - debut < 5)

        await page.evaluate("localStorage.clear()")
        for mode in ("panne", "abime", "lent"):
            portail.mode = mode
            bloc = await ouvrir()
            await page.wait_for_timeout(6500 if mode == "lent" else 800)
            ok(f"portail {mode}, sans réponse gardée : le cours seul", not await bloc.locator(".versions").count() and await texte(bloc) == origine)

        portail.mode = "bon"
        bloc = await ouvrir()
        await expect(bloc.locator(".versions")).to_have_count(1)
        portail.fiches = {}
        bloc = await ouvrir()
        await page.wait_for_timeout(800)
        ok("version retirée : les touches partent, même gardées avant", not await bloc.locator(".versions").count() and await texte(bloc) == origine)
        await ctx.close()

        nojs = await browser.new_page(java_script_enabled=False)
        await nojs.goto((site / "ch12.html").as_uri())
        await nojs.locator("#ch12-tad summary").first.click()
        lu = lisible(await nojs.locator("#ch12-tad").inner_text()).replace("\n", " ")
        ok("sans JavaScript : l'original en entier, sans touche de version", all(t["texte"].replace("*", "")[:40] in lu for t in tad) and not await nojs.locator(".versions").count())
        await nojs.close()
    portail.serveur.shutdown()


async def etroit(browser, pages):
    page = await page_of(browser, 320, 700)
    for name in pages:
        await go(page, name)
        await page.evaluate("document.querySelectorAll('details').forEach(d => d.open = true)")
        w = await page.evaluate("document.documentElement.scrollWidth")
        ok(f"320 px sans défilement horizontal : {name} ({w})", w <= 320)


def texte_brut(fichier):
    """Le texte d'un fichier construit, sans les signes invisibles de la typographie, écrits tels quels ou échappés."""
    t = fichier.read_text(encoding="utf-8")
    for insecable in ("\u00a0", "\u202f", "\\u00a0", "\\u202f", "\\u202F"):
        t = t.replace(insecable, " ")
    for gluon in ("\u2060", "\\u2060"):
        t = t.replace(gluon, "")
    return t.replace("’", "'").replace("&#x27;", "'").lower()


def statique_espace():
    """Le lien sur chaque page, madagascar.html sans outil, aucun chiffre de baisse dans le site construit."""
    lus = {f.relative_to(DIST).as_posix(): texte_brut(f) for f in DIST.rglob("*") if f.suffix in (".html", ".js", ".json", ".css", ".svg")}
    html = {nom: (DIST / f"{nom}.html").read_text(encoding="utf-8") for nom in PAGES}
    pieds = {nom: h[h.find("<footer"):h.find("</footer>")] for nom, h in html.items()}
    sans = [nom for nom, pied in pieds.items() if f'href="{ESPACE}"' not in pied]
    ok(f"lien « Espace professionnel » au pied des {len(PAGES)} pages {sans or ''}".rstrip(), not sans)
    fenetres = sorted({nom for nom, h in html.items() for a in h.split("<a ")[1:] if ESPACE in a.split(">")[0] and "target=" in a.split(">")[0]})
    ok(f"espace professionnel : jamais de nouvelle fenêtre {fenetres or ''}".rstrip(), not fenetres)
    menus = [nom for nom, h in html.items() if 'href="madagascar.html' in h]
    ok(f"madagascar.html n'est plus dans les menus {menus or ''}".rstrip(), not menus)
    index = next(DIST.glob("assets/recherche.*.js")).read_text(encoding="utf-8")
    entrees = json.loads(json.loads(index[index.index("JSON.parse(") + 11 : index.rindex(")")]))
    ok("madagascar.html n'est pas dans la recherche", bool(entrees) and all(e["page"] != "madagascar" for e in entrees))
    corps = html["madagascar"][html["madagascar"].find("<main") : html["madagascar"].find("</main>")]
    mots = len(" ".join(morceau.partition(">")[2] for morceau in corps.split("<")).split())
    donnees = lus["madagascar.html"] + "".join(t for nom, t in lus.items() if nom.startswith("assets/page.madagascar."))
    outils = json.loads((ROOT / "contenu/outils.json").read_text(encoding="utf-8"))
    groupes = json.loads((ROOT / "contenu/madagascar.json").read_text(encoding="utf-8"))["groupes"]
    restes = [o["nom"] for o in outils if o["nom"].replace("’", "'").lower() in donnees]
    restes += [ligne["texte"][:40] for g in groupes for ligne in g["lignes"] if ligne["texte"].replace("’", "'").lower()[:40] in donnees]
    ok(f"madagascar.html : courte ({mots} mots), avec le lien, sans outil {restes[:3] or ''}".rstrip(), mots < 60 and f'href="{ESPACE}"' in corps and not restes)
    trouves = sorted({f"{mot} ({nom})" for nom, t in lus.items() for mot in RETIRES if mot.lower() in t})
    ok(f"aucun chiffre de baisse dans le site construit ({len(lus)} fichiers) {trouves or ''}".rstrip(), not trouves)
    ok("aucune vidéo des paliers", not (DIST / "videos/decroissance-hyperbolique.mp4").exists())


def statique():
    fautes = [f.name for f in DIST.glob("*.html") if any("src=" not in s.split(">")[0] for s in f.read_text(encoding="utf-8").split("<script")[1:])]
    ok(f"aucun script en ligne dans les pages {fautes or ''}".rstrip(), not fautes)
    questions = [q for f in (ROOT / "contenu/donnees/questions").glob("*.json") for q in json.loads(f.read_text(encoding="utf-8"))]
    pages = {ch: (DIST / f"{ch}.html").read_text(encoding="utf-8") for ch in CHAPTERS}
    perdues = [q["id"] for q in questions if f'id="{q["fiche"]}"' not in pages[q["fiche"].partition("-")[0]]]
    ok(f"les {len(questions)} questions visent une fiche présente dans sa page {perdues or ''}".rstrip(), not perdues)
    anciens = [f.name for f in [*DIST.glob("*.html"), *DIST.glob("**/*.js")] if any(n in f.read_text(encoding="utf-8") for n in ("d’amorçage", "Bilan de la partie I"))]
    ok(f"anciens noms de quiz absents {anciens or ''}".rstrip(), not anciens)


async def main():
    start = time.time()
    statique()
    statique_espace()
    async with async_playwright() as p:
        browser = await p.chromium.launch(executable_path=CHROMIUM)
        gate = asyncio.Semaphore(4)

        async def run(label, coro):
            async with gate:
                try:
                    await coro
                except Exception as e:  # un scénario qui casse ne masque pas les autres
                    ok(f"{label} : {str(e).splitlines()[0]}", False)

        scenarios = (espace_pro, accueil, premier_ecran, texte_agrandi, scenes, navigation, volets, ancres, retour_lecture,
                     glossaire_depuis_une_fiche, anciennes_adresses, progression, recherche, quiz, fiches_et_messages, pages_annexes, versions)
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
