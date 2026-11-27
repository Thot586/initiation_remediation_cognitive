#!/usr/bin/env python3
"""Migration unique : convertit les pages HTML de la version 1 en modules TSX.

Chaque motif de la v1 (accordéon, idée reçue, citation, sigle, activité…) devient
un composant React typé ; le reste du HTML devient du JSX équivalent.
Produit aussi l'index de recherche (src/content/search-index.ts).

Usage : python3 tools/migration/html2tsx.py <legacy/content> <src/content> <src/data/chapters.ts>
"""
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

VOID = {"br", "img", "input", "hr", "meta", "link", "source", "wbr", "col", "area"}
SVG_TAGS = {"lineargradient": "linearGradient", "radialgradient": "radialGradient", "clippath": "clipPath",
            "textpath": "textPath", "foreignobject": "foreignObject"}
SVG_ATTRS = {"viewbox": "viewBox", "markerwidth": "markerWidth", "markerheight": "markerHeight", "refx": "refX",
             "refy": "refY", "preserveaspectratio": "preserveAspectRatio", "markerunits": "markerUnits",
             "gradientunits": "gradientUnits", "patternunits": "patternUnits", "textlength": "textLength",
             "pathlength": "pathLength", "xlink:href": "xlinkHref", "xml:space": "xmlSpace"}
HTML_ATTRS = {"class": "className", "for": "htmlFor", "tabindex": "tabIndex", "colspan": "colSpan",
              "rowspan": "rowSpan", "readonly": "readOnly", "maxlength": "maxLength", "autocomplete": "autoComplete"}
INLINE_TAGS = {"p", "li", "dt", "dd", "td", "th", "h1", "h2", "h3", "h4", "h5", "summary", "span", "a", "b", "i",
               "em", "strong", "sup", "sub", "label", "figcaption", "small", "button", "abbr", "legend", "caption",
               "text", "tspan", "title", "q", "cite", "mark", "code"}
NO_NOTES = {"table", "summary", "qcard", "opts", "myth", "hero", "widget", "scn", "gloss", "reflist", "flash",
            "quiz", "sheet", "result", "timeline", "tool", "duo", "case"}
NO_TERM_NOTES = NO_NOTES | {"h1", "h2", "h3", "h4", "chips", "tool__need"}
HOSTS = {"exam-host": "ExamHost", "review-host": "ReviewHost", "progress-host": "ProgressHost",
         "gloss-host": "GlossaryHost", "biblio-host": "BibliographyHost", "pathmap": "PathMap"}
SEARCH_TAGS = {"h2", "h3", "h4", "p", "li", "summary", "dd", "td"}
SEARCH_SKIP = {"quiz", "activity", "widget", "scn", "reflect", "sources-note"}
NN = " "


def typo(t):
    t = re.sub(r"^ ([;:!?»])", NN + r"\1", t)
    t = re.sub(r"(\S) ([;:!?»])", r"\1" + NN + r"\2", t)
    t = t.replace("« ", "«" + NN)
    t = re.sub(r"(\d) (?=\d{3}\b)", r"\1" + NN, t)
    return t


class Node:
    def __init__(self, tag, attrs, parent=None):
        self.tag, self.attrs, self.parent, self.children = tag, dict(attrs), parent, []

    @property
    def classes(self):
        return (self.attrs.get("class") or "").split()

    def has(self, cls):
        return cls in self.classes

    def elements(self):
        return [c for c in self.children if isinstance(c, Node)]

    def find(self, pred):
        for c in self.elements():
            if pred(c):
                return c
            f = c.find(pred)
            if f:
                return f
        return None

    def text(self, skip_cites=True):
        out = []
        for c in self.children:
            if isinstance(c, str):
                out.append(c)
            elif not (skip_cites and c.tag == "a" and c.has("cite")):
                out.append(c.text(skip_cites))
        return "".join(out)


class TreeBuilder(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.root = Node("#root", {})
        self.cur = self.root

    def handle_starttag(self, tag, attrs):
        node = Node(tag, attrs, self.cur)
        self.cur.children.append(node)
        if tag not in VOID:
            self.cur = node

    def handle_startendtag(self, tag, attrs):
        self.cur.children.append(Node(tag, attrs, self.cur))

    def handle_endtag(self, tag):
        n = self.cur
        while n is not self.root and n.tag != tag:
            n = n.parent
        if n is not self.root:
            self.cur = n.parent

    def handle_data(self, data):
        self.cur.children.append(data)


def parse(html):
    b = TreeBuilder()
    b.feed(html)
    return b.root


def esc_text(t):
    t = t.replace("&", "&amp;")
    return re.sub(r"[{}<>]", lambda m: '{"' + m.group(0) + '"}', t)


def attr_str(name, value):
    if value is None:
        return name
    if '"' in value or "&" in value or "\\" in value:
        return f"{name}={{{json.dumps(value, ensure_ascii=False)}}}"
    return f'{name}="{value}"'


def camel(s):
    parts = s.split("-")
    return parts[0] + "".join(p[:1].upper() + p[1:] for p in parts[1:])


def style_obj(css):
    items = []
    for decl in css.split(";"):
        if ":" not in decl:
            continue
        k, v = decl.split(":", 1)
        k, v = k.strip(), v.strip()
        if not k:
            continue
        key = json.dumps(k) if k.startswith("--") else (camel(k[1:]) if k.startswith("-") else camel(k))
        if k.startswith("-") and not k.startswith("--"):
            key = key[:1].upper() + key[1:]
        items.append(f"{key}: {json.dumps(v, ensure_ascii=False)}")
    return "{{ " + ", ".join(items) + " }}"


class Ctx:
    def __init__(self, page, title):
        self.page, self.title = page, title
        self.tab = None
        self.cite_order = []
        self.extra = []
        self.used = set()
        self.seen_refs = set()
        self.seen_terms = set()
        self.search = []
        self.warnings = []
        self.takeaways = []

    def use(self, name):
        self.used.add(name)
        return name


def ancestors(node):
    n = node.parent
    while n is not None:
        yield n
        n = n.parent


def inside(node, names):
    for a in ancestors(node):
        if a.tag in names or any(c in names for c in a.classes):
            return True
    return False


def is_inline(node):
    if node.tag in INLINE_TAGS:
        return True
    return any(isinstance(c, str) and c.strip() for c in node.children)


def strip_edges(parts):
    """Supprime les espaces au début et à la fin d'un contenu en ligne."""
    if parts and isinstance(parts[0], str):
        parts[0] = parts[0].lstrip()
    if parts and isinstance(parts[-1], str):
        parts[-1] = parts[-1].rstrip()
    return parts


def inline(node_or_children, ctx, strip=True):
    children = node_or_children.children if isinstance(node_or_children, Node) else node_or_children
    parts = []
    for c in children:
        if isinstance(c, str):
            parts.append(re.sub(r"\s+", " ", c))
        else:
            parts.append(c)
    if strip:
        parts = strip_edges(parts)
    out = []
    for p in parts:
        if isinstance(p, str):
            out.append(esc_text(typo(p)))
        else:
            out.append(convert(p, ctx, 0))
    return "".join(out)


def block(children, ctx, ind):
    lines = []
    for c in children:
        if isinstance(c, str):
            if c.strip():
                lines.append("  " * ind + esc_text(typo(re.sub(r"\s+", " ", c.strip()))))
            continue
        lines.append(convert(c, ctx, ind))
    return "\n".join(l for l in lines if l is not None and l != "")


def jsx_prop(name, children, ctx):
    """Propriété JSX : chaîne simple si possible, sinon fragment."""
    elems = [c for c in children if isinstance(c, Node)]
    if not elems:
        txt = typo(re.sub(r"\s+", " ", "".join(children)).strip())
        return attr_str(name, txt)
    return f"{name}={{<>{inline(children, ctx)}</>}}"


def record_search(node, ctx):
    if not ctx.tab and ctx.page.startswith("ch"):
        return
    if node.tag not in SEARCH_TAGS or inside(node, SEARCH_SKIP) or any(c in SEARCH_SKIP for c in node.classes):
        return
    if node.tag == "li" and node.find(lambda n: n.tag in ("li", "p")):
        return
    t = re.sub(r"\s+", " ", node.text()).strip()
    if len(t) >= 12:
        entry = {"page": ctx.page, "title": ctx.title, "text": typo(t)}
        if ctx.tab:
            entry["tab"] = ctx.tab
        ctx.search.append(entry)


def generic(node, ctx, ind):
    tag = SVG_TAGS.get(node.tag, node.tag)
    attrs = []
    for k, v in node.attrs.items():
        if k == "style":
            attrs.append("style=" + style_obj(v or ""))
            continue
        if k.startswith("data-") or k.startswith("aria-"):
            name = k
        elif k in SVG_ATTRS:
            name = SVG_ATTRS[k]
        elif k in HTML_ATTRS:
            name = HTML_ATTRS[k]
        elif "-" in k:
            name = camel(k)
        else:
            name = k
        attrs.append(attr_str(name, v))
    if tag == "a" and (node.attrs.get("href") or "").startswith("http"):
        if "target" not in node.attrs:
            attrs.append('target="_blank"')
        if "rel" not in node.attrs:
            attrs.append('rel="noopener noreferrer"')
    open_ = "<" + tag + ("" if not attrs else " " + " ".join(attrs))
    pad = "  " * ind
    if node.tag in VOID or not node.children:
        if node.tag in VOID or tag in ("path", "line", "circle", "rect", "ellipse", "polygon", "polyline", "use", "stop"):
            return pad + open_ + " />"
        if not node.children:
            return pad + open_ + f"></{tag}>"
    if is_inline(node):
        return pad + open_ + ">" + inline(node, ctx) + f"</{tag}>"
    inner = block(node.children, ctx, ind + 1)
    return pad + open_ + ">\n" + inner + "\n" + pad + f"</{tag}>"


def wrap(name, props, node_children, ctx, ind, mode="block"):
    pad = "  " * ind
    ctx.use(name)
    p = (" " + " ".join(props)) if props else ""
    kids = [c for c in node_children if not (isinstance(c, str) and not c.strip())]
    if not kids:
        return f"{pad}<{name}{p} />"
    if mode == "inline" or any(isinstance(c, str) and c.strip() for c in node_children):
        return f"{pad}<{name}{p}>{inline(node_children, ctx)}</{name}>"
    return f"{pad}<{name}{p}>\n{block(node_children, ctx, ind + 1)}\n{pad}</{name}>"


def convert(node, ctx, ind):
    pad = "  " * ind
    cls = node.classes
    a = node.attrs
    record_search(node, ctx)

    if node.tag == "a" and "cite" in cls:
        ids = [s.strip() for s in (a.get("data-ref") or "").split(",") if s.strip()]
        notes = []
        eligible = (not inside(node, NO_NOTES)) and any(x.tag in ("p", "li", "dd") or (x.tag == "div" and x.parent is not None and x.parent.has("acc__body")) for x in ancestors(node))
        for i in ids:
            if i not in ctx.cite_order:
                ctx.cite_order.append(i)
            if eligible and i not in ctx.seen_refs:
                ctx.seen_refs.add(i)
                notes.append(i)
        props = [f"ids={{{json.dumps(ids)}}}"]
        if notes:
            props.append(f"notes={{{json.dumps(notes)}}}")
        return pad + f"<{ctx.use('Cite')} " + " ".join(props) + " />"

    if node.tag == "abbr" and "data-g" in a:
        k = a["data-g"]
        note = (not inside(node, NO_TERM_NOTES)) and k not in ctx.seen_terms
        if note:
            ctx.seen_terms.add(k)
        txt = re.sub(r"\s+", " ", node.text()).strip()
        props = [attr_str("k", k)] + (["note"] if note else [])
        if txt == k:
            return pad + f"<{ctx.use('Term')} " + " ".join(props) + " />"
        return pad + f"<{ctx.use('Term')} " + " ".join(props) + f">{inline(node, ctx)}</Term>"

    if node.tag == "details" and "acc" in cls:
        summary = next((c for c in node.elements() if c.tag == "summary"), None)
        body = next((c for c in node.elements() if c.has("acc__body")), None)
        props = []
        if a.get("id"):
            props.append(attr_str("id", a["id"]))
        if summary is not None:
            record_search(summary, ctx)
            sub = next((c for c in summary.elements() if c.has("sum-sub")), None)
            title_children = [c for c in summary.children if c is not sub]
            props.append(jsx_prop("title", title_children, ctx))
            if sub is not None:
                props.append(jsx_prop("sub", sub.children, ctx))
        return wrap("Accordion", props, body.children if body is not None else [], ctx, ind)

    if node.tag == "div" and "myth" in cls:
        claim = next(c for c in node.elements() if c.has("myth__a"))
        answer = next(c for c in node.elements() if c.has("myth__b"))
        claim_text = re.sub(r"\s+", " ", claim.text()).strip()
        if len(claim_text) >= 12 and (ctx.tab or not ctx.page.startswith("ch")):
            ctx.search.append({"page": ctx.page, "title": ctx.title, "text": typo(claim_text), **({"tab": ctx.tab} if ctx.tab else {})})
        return wrap("Myth", [jsx_prop("claim", claim.children, ctx)], answer.children, ctx, ind)

    if node.tag == "section" and ("essentiel" in cls or "aretenir" in cls):
        if "aretenir" in cls:
            for li in node.find(lambda n: n.tag in ("ul", "ol")).elements():
                ctx.takeaways.append(typo(re.sub(r"\s+", " ", li.text()).strip()))
        kids = [c for c in node.children if not (isinstance(c, Node) and c.tag == "h2")]
        return wrap("Essentiel" if "essentiel" in cls else "KeyTakeaways", [], kids, ctx, ind)

    if node.tag == "ol" and "objectifs" in cls:
        return wrap("Objectives", [], node.children, ctx, ind)

    if "quiz" in cls and "data-quiz" in a:
        props = [attr_str("id", a["data-quiz"])]
        if a.get("data-title"):
            props.append(attr_str("title", a["data-title"]))
        return pad + f"<{ctx.use('QuizBlock')} " + " ".join(props) + " />"
    if "activity" in cls and "data-q" in a:
        return pad + f"<{ctx.use('Activity')} " + attr_str("id", a["data-q"]) + " />"
    if "scn" in cls and "data-scn" in a:
        return pad + f"<{ctx.use('ScenarioBlock')} " + attr_str("id", a["data-scn"]) + " />"
    if "widget" in cls and "data-widget" in a:
        return pad + f"<{ctx.use('Widget')} " + attr_str("name", a["data-widget"]) + " />"
    if "data-self" in a:
        return pad + f"<{ctx.use('SelfAssessment')} " + attr_str("which", a["data-self"]) + " />"
    if a.get("id") in HOSTS:
        return pad + f"<{ctx.use(HOSTS[a['id']])} />"
    if node.tag == "span" and "data-count" in a:
        return pad + f"<{ctx.use('Count')} " + attr_str("what", a["data-count"]) + " />"
    if node.tag == "span" and "data-tokens" in a:
        shape, color = (a["data-tokens"].split() + ["ink"])[:2]
        return pad + f'<{ctx.use("Token")} shape="{shape}" color="{color}" />'
    if node.tag == "span" and "fictif" in cls:
        return pad + f"<{ctx.use('Fictif')} />"
    if node.tag == "span" and "pill" in cls:
        level = next((c.split("--")[1] for c in cls if c.startswith("pill--")), "mid")
        return f'{pad}<{ctx.use("Pill")} level="{level}">{inline(node, ctx)}</Pill>'

    if "reflect" in cls:
        props, rest = [], []
        reveal_id = None
        for c in node.elements():
            if c.has("reflect__t"):
                props.append(attr_str("title", typo(c.text().strip())))
            elif c.tag == "label":
                props.append(jsx_prop("prompt", c.children, ctx))
            elif c.tag == "textarea":
                props.append(attr_str("noteId", c.attrs.get("data-note") or c.attrs.get("id")))
            elif c.tag == "button" and "data-reveal" in c.attrs:
                reveal_id = c.attrs["data-reveal"]
                props.append(attr_str("answerLabel", typo(c.text().strip())))
            elif c.tag == "p" and c.has("small") and "navigateur" in c.text():
                continue
            else:
                rest.append(c)
        if reveal_id:
            ans = next((c for c in rest if c.attrs.get("id") == reveal_id), None)
            if ans is not None:
                rest.remove(ans)
                props.append(jsx_prop("answer", ans.children, ctx))
        if rest:
            ctx.warnings.append(f"{ctx.page}/{ctx.tab}: contenu inattendu dans .reflect : {[r.tag for r in rest]}")
        return wrap("Reflection", props, rest, ctx, ind)

    if node.tag == "figure" and "fig" in cls:
        cap = next((c for c in node.elements() if c.tag == "figcaption"), None)
        props = [jsx_prop("caption", cap.children, ctx)] if cap is not None else []
        if cap is not None:
            record_search(cap, ctx)
        return wrap("Figure", props, [c for c in node.children if c is not cap], ctx, ind)

    if node.tag == "div" and "tablewrap" in cls:
        return wrap("TableWrap", [], node.children, ctx, ind)

    if node.tag == "div" and "more" in cls:
        hidden = next((c for c in node.elements() if c.has("more__hidden")), None)
        return wrap("SeeMore", [attr_str("label", a.get("data-label") or "Voir plus")], hidden.children if hidden is not None else [], ctx, ind)

    if node.tag == "div" and "callout" in cls:
        tone = "warn" if "callout--warn" in cls else "ok" if "callout--ok" in cls else "info"
        t = next((c for c in node.elements() if c.has("callout__t")), None)
        props = [f'tone="{tone}"'] + ([jsx_prop("title", t.children, ctx)] if t is not None else [])
        return wrap("Callout", props, [c for c in node.children if c is not t], ctx, ind)

    if node.tag == "div" and "say" in cls:
        rows = []
        for row in node.elements():
            no = next(c for c in row.elements() if c.has("say__no"))
            yes = next(c for c in row.elements() if c.has("say__yes"))
            rows.append("  " * (ind + 1) + f"<{ctx.use('Say')} {jsx_prop('no', no.children, ctx)} {jsx_prop('yes', yes.children, ctx)} />")
        ctx.use("SayList")
        return f"{pad}<SayList>\n" + "\n".join(rows) + f"\n{pad}</SayList>"

    if node.tag == "ol" and "steps" in cls:
        rows = []
        for li in node.elements():
            t = next((c for c in li.elements() if c.has("steps__t")), None)
            rest = [c for c in li.children if c is not t]
            rows.append("  " * (ind + 1) + f"<{ctx.use('Step')} " + attr_str("title", typo(t.text().strip()) if t is not None else "") + f">{inline(rest, ctx)}</Step>")
        ctx.use("Steps")
        return f"{pad}<Steps>\n" + "\n".join(rows) + f"\n{pad}</Steps>"

    if node.tag == "div" and "case" in cls:
        head = next((c for c in node.elements() if c.has("case__t")), None)
        props = []
        if head is not None:
            tok = next((c for c in head.elements() if "data-tokens" in c.attrs), None)
            fict = next((c for c in head.elements() if c.has("fictif")), None)
            title_children = [c for c in head.children if c is not tok and c is not fict]
            props.append(jsx_prop("title", title_children, ctx))
            if tok is not None:
                props.append(attr_str("token", tok.attrs["data-tokens"]))
            if fict is not None:
                props.append("fictif")
        return wrap("CaseCard", props, [c for c in node.children if c is not head], ctx, ind)

    if node.tag == "div" and "duo" in cls:
        return wrap("Duo", [], node.children, ctx, ind)
    if node.tag == "dl" and "defs" in cls:
        return wrap("Definitions", [], node.children, ctx, ind)

    if "chips" in cls and "data-filter-for" in a:
        opts, sel = [], None
        for b in node.elements():
            opts.append([b.attrs.get("data-v"), typo(b.text().strip())])
            if b.attrs.get("aria-pressed") == "true":
                sel = b.attrs.get("data-v")
        props = [attr_str("group", a["data-filter-for"]), attr_str("label", a.get("aria-label") or "Filtrer"),
                 f"options={{{json.dumps(opts, ensure_ascii=False)}}}"]
        if sel and sel != opts[0][0]:
            props.append(attr_str("initial", sel))
        return pad + f"<{ctx.use('FilterChips')} " + " ".join(props) + " />"

    if node.tag == "ol" and "timeline" in cls:
        group = a.get("id") or "frise"
        rows = []
        for li in node.elements():
            year = next((c for c in li.elements() if c.has("tl-year")), None)
            rest = [c for c in li.children if isinstance(c, Node) and not c.has("tl-year") and not c.has("tl-dot")]
            props = [attr_str("group", group), attr_str("year", year.text().strip() if year is not None else ""),
                     attr_str("tags", li.attrs.get("data-geo", ""))]
            rows.append(wrap("TimelineItem", props, rest, ctx, ind + 1))
        ctx.use("Timeline")
        return f"{pad}<Timeline>\n" + "\n".join(rows) + f"\n{pad}</Timeline>"

    if node.tag == "div" and "toolgrid" in cls:
        group = a.get("id") or "tools"
        rows = []
        for d in node.elements():
            summary = next(c for c in d.elements() if c.tag == "summary")
            body = next((c for c in d.elements() if c.has("tool__body")), None)
            tok = next((c for c in summary.elements() if "data-tokens" in c.attrs), None)
            name = next(c for c in summary.elements() if c.has("tool__name"))
            need = next((c for c in summary.elements() if c.has("tool__need")), None)
            record_search(summary, ctx)
            props = [attr_str("group", group), attr_str("tags", d.attrs.get("data-need", "")),
                     attr_str("token", tok.attrs["data-tokens"] if tok is not None else "circle ink"),
                     jsx_prop("name", name.children, ctx)]
            if need is not None:
                props.append(jsx_prop("need", need.children, ctx))
            rows.append(wrap("ToolCard", props, body.children if body is not None else [], ctx, ind + 1))
        ctx.use("ToolGrid")
        return f"{pad}<ToolGrid>\n" + "\n".join(rows) + f"\n{pad}</ToolGrid>"

    if node.tag == "div" and ("frame" in cls or "prose" in cls):
        if "data-extra" in a:
            ctx.extra = [s.strip() for s in a["data-extra"].split(",") if s.strip()]
        return block(node.children, ctx, ind)

    return generic(node, ctx, ind)


def component(name, children, ctx):
    body = block(children, ctx, 3)
    return f"function {name}() {{\n  return (\n    <>\n{body}\n    </>\n  );\n}}\n"


def header(ctx, extra_imports=""):
    names = sorted(ctx.used)
    imp = ""
    if names:
        imp = "import {\n" + "".join(f"  {n},\n" for n in names) + '} from "../../components/content";\n'
    return "// Contenu migré depuis la version 1 (tools/migration/html2tsx.py), puis maintenu à la main.\n" + imp + extra_imports


def convert_chapter(path, out_dir, chapters, index):
    root = parse(path.read_text(encoding="utf-8"))
    page = root.find(lambda n: n.tag == "section" and n.has("page"))
    pid = page.attrs["data-page"]
    ch = chapters[pid]
    ctx = Ctx(pid, f"Chapitre {ch['n']}. {ch['title']}")
    names = {"avant": "Avant", "cours": "Cours", "exercer": "Exercer", "verifier": "Verifier", "sources": "Sources"}
    parts = []
    for panel in page.elements():
        if not panel.has("tabpanel"):
            continue
        ctx.tab = panel.attrs["data-tab"]
        ctx.seen_refs, ctx.seen_terms = set(), set()
        kids = list(panel.children)
        if ctx.tab == "sources":
            ctx.use("SourcesList")
            parts.append(component(names[ctx.tab], kids, ctx).replace("\n    </>", "\n      <SourcesList />\n    </>"))
        else:
            parts.append(component(names[ctx.tab], kids, ctx))
    num = str(ch["n"]).zfill(2)
    meta = (f"\nexport const ch{num}: ChapterContent = {{\n  id: \"{pid}\",\n  citeOrder: {json.dumps(ctx.cite_order)},\n"
            f"  extraRefs: {json.dumps([e for e in ctx.extra if e not in ctx.cite_order])},\n"
            f"  takeaways: {json.dumps(ctx.takeaways, ensure_ascii=False, indent=4)[:-1]}  ],\n"
            "  tabs: { avant: Avant, cours: Cours, exercer: Exercer, verifier: Verifier, sources: Sources }\n};\n")
    src = header(ctx, 'import type { ChapterContent } from "../types";\n') + "\n" + "\n".join(parts) + meta
    (out_dir / "chapters" / f"ch{num}.tsx").write_text(src, encoding="utf-8")
    index.extend(ctx.search)
    for w in ctx.warnings:
        print("ATTENTION", w)
    print(f"ch{num}.tsx : {len(src) // 1024} Ko, {len(ctx.cite_order)} références, composants : {', '.join(sorted(ctx.used))}")


def convert_page(section, out_dir, index, skip_hero=False):
    pid = section.attrs["data-page"]
    title = section.attrs.get("data-title") or pid
    ctx = Ctx(pid, title)
    kids = [c for c in section.children if not (skip_hero and isinstance(c, Node) and c.has("hero"))]
    fname = re.sub(r"[^a-z0-9]", "", pid)
    comp = "Page" + fname[:1].upper() + fname[1:]
    body = component(comp, kids, ctx)
    src = (header(ctx, 'import type { PageContent } from "../types";\n') + "\n" + body +
           f"\nexport const {fname}: PageContent = {{\n  id: \"{pid}\",\n  title: {json.dumps(title, ensure_ascii=False)},\n"
           f"  citeOrder: {json.dumps(ctx.cite_order)},\n  Body: {comp}\n}};\n")
    (out_dir / "pages" / f"{fname}.tsx").write_text(src, encoding="utf-8")
    index.extend(ctx.search)
    for w in ctx.warnings:
        print("ATTENTION", w)
    print(f"pages/{fname}.tsx : {len(src) // 1024} Ko, composants : {', '.join(sorted(ctx.used))}")


def main():
    legacy, out, chapters_ts = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
    raw = chapters_ts.read_text(encoding="utf-8")
    arr = json.loads(raw[raw.index("= [") + 2: raw.rindex("]") + 1])
    chapters = {c["id"]: c for c in arr}
    (out / "chapters").mkdir(parents=True, exist_ok=True)
    (out / "pages").mkdir(parents=True, exist_ok=True)
    index = []
    for f in sorted(legacy.glob("[0-9][0-9]-ch*.html")):
        convert_chapter(f, out, chapters, index)
    for f in ["00-accueil.html", "05z-bilan1.html", "20-final.html", "30-ressources.html"]:
        root = parse((legacy / f).read_text(encoding="utf-8"))
        def walk(n):
            for c in n.elements():
                if c.tag == "section" and c.has("page"):
                    yield c
                else:
                    yield from walk(c)
        for sec in walk(root):
            convert_page(sec, out, index, skip_hero=(sec.attrs["data-page"] == "accueil"))
    seen, uniq = set(), []
    for e in index:
        k = (e["page"], e.get("tab"), e["text"])
        if k not in seen:
            seen.add(k)
            uniq.append(e)
    (out / "search-index.ts").write_text(
        "// Index de recherche généré par tools/migration/html2tsx.py à partir du contenu.\n"
        'import type { SearchEntry } from "../types";\n\n'
        f"export const searchIndex: SearchEntry[] = {json.dumps(uniq, ensure_ascii=False, indent=0)};\n",
        encoding="utf-8")
    print(f"index de recherche : {len(uniq)} entrées")


if __name__ == "__main__":
    main()
