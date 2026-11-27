// Diaporama « Initiation à la remédiation cognitive » : trame de l'oral.
// Construction : npm install puis npm run build (sortie : Initiation_remediation_cognitive.pptx)
const path = require("path");
const fs = require("fs");
const pptxgen = require("pptxgenjs");
const { appliquerTheme } = require("./theme.js");

const OUT = path.join(__dirname, "Initiation_remediation_cognitive.pptx");
const LOGOS = path.join(__dirname, "logos");

const THEME = {
  name: "Initiation remediation cognitive",
  headFontFace: "Century Schoolbook",
  bodyFontFace: "Century Gothic",
  colors: {
    dk1: "1C2B4B", lt1: "FFFFFF", dk2: "45557A", lt2: "EFF2F7",
    accent1: "2B59D9", accent2: "F2B33D", accent3: "D9474F", accent4: "23936A", accent5: "7A57C8", accent6: "E39AA8",
    hlink: "2B59D9", folHlink: "1E43AD"
  }
};

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13,333 × 7,5 pouces
pres.title = "Initiation à la remédiation cognitive";
pres.author = "Dr FENOHASINA T.J. Felicien";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;

/* ---------------------------------------------------------------- typographie française */
const NB = " ";
function fr(s) {
  return String(s)
    .replace(/'/g, "’")
    .replace(/(?<=\S) ([;:!?»])/g, NB + "$1")
    .replace(/« /g, "«" + NB)
    .replace(/(\d) %/g, "$1" + NB + "%")
    .replace(/(\d) (?=\d{3}\b)/g, "$1" + NB)
    .replace(/\b(Mme|M\.|Dr) /g, "$1" + NB);
}
const runs = (arr) => arr.map((r) => (typeof r === "string" ? { text: fr(r) } : { ...r, text: fr(r.text) }));

/* ---------------------------------------------------------------- dispositions */
const X = 0.95;
const W = 11.8;
const MARGIN_LINE = () => ({ line: { x: 0.62, y: 0, w: 0, h: 7.5, line: { color: C.accent6, width: 1.5 } } });

pres.defineSlideMaster({
  title: "TITRE",
  background: { color: C.text1 },
  objects: [
    MARGIN_LINE(),
    { placeholder: { options: { name: "title", type: "title", x: X, y: 2.0, w: 10.8, h: 1.9, fontFace: THEME.headFontFace, fontSize: 44, bold: true, color: C.background1, valign: "bottom", align: "left", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: X, y: 4.05, w: 10.8, h: 0.9, fontSize: 22, color: C.background2, valign: "top", align: "left", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "credit", type: "body", x: X, y: 6.2, w: 10.8, h: 0.6, fontSize: 15, color: C.background2, valign: "bottom", align: "left", margin: 0 }, text: "" } }
  ]
});
pres.defineSlideMaster({
  title: "PARTIE",
  background: { color: C.text1 },
  objects: [
    MARGIN_LINE(),
    { placeholder: { options: { name: "kicker", type: "body", x: X, y: 0.7, w: 10, h: 0.45, fontSize: 16, bold: true, color: C.accent6, align: "left", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "title", type: "title", x: X, y: 1.15, w: 11.4, h: 1.3, fontFace: THEME.headFontFace, fontSize: 36, bold: true, color: C.background1, valign: "top", align: "left", margin: 0 }, text: "" } }
  ],
  slideNumber: { x: 12.25, y: 7.0, w: 0.6, h: 0.3, fontSize: 11, color: C.background2, align: "right" }
});
pres.defineSlideMaster({
  title: "DIVISION",
  background: { color: C.text1 },
  objects: [
    MARGIN_LINE(),
    { placeholder: { options: { name: "kicker", type: "body", x: X, y: 2.75, w: 10, h: 0.45, fontSize: 18, bold: true, color: C.accent6, align: "left", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "title", type: "title", x: X, y: 3.25, w: 11.4, h: 1.4, fontFace: THEME.headFontFace, fontSize: 40, bold: true, color: C.background1, valign: "top", align: "left", margin: 0 }, text: "" } }
  ],
  slideNumber: { x: 12.25, y: 7.0, w: 0.6, h: 0.3, fontSize: 11, color: C.background2, align: "right" }
});
pres.defineSlideMaster({
  title: "CONTENU",
  background: { color: C.background1 },
  objects: [
    MARGIN_LINE(),
    { placeholder: { options: { name: "kicker", type: "body", x: X, y: 0.3, w: 10.5, h: 0.36, fontSize: 13, bold: true, color: C.accent1, align: "left", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "title", type: "title", x: X, y: 0.66, w: W, h: 1.0, fontFace: THEME.headFontFace, fontSize: 26, bold: true, color: C.text1, valign: "top", align: "left", margin: 0 }, text: "" } }
  ],
  slideNumber: { x: 12.25, y: 7.0, w: 0.6, h: 0.3, fontSize: 11, color: C.text2, align: "right" }
});

/* ---------------------------------------------------------------- outils de mise en page */
const TONES = { blue: "accent1", yellow: "accent2", red: "accent3", green: "accent4", violet: "accent5", pink: "accent6", ink: "text1", slate: "text2" };
let objN = 0;
const nm = (p) => `${p}-${++objN}`;

function text(slide, t, o) {
  slide.addText(Array.isArray(t) ? runs(t) : fr(t), { isTextBox: true, lang: "fr-FR", margin: 0, color: C.text1, fontSize: 18, valign: "top", objectName: nm("texte"), ...o });
}
function bullets(slide, items, o) {
  const arr = items.map((it, i) => {
    const r = typeof it === "string" ? [{ text: it }] : it;
    return r.map((part, j) => ({
      text: fr(part.text),
      options: { bold: part.bold, italic: part.italic, color: part.color, ...(j === 0 ? { bullet: { indent: 18 }, paraSpaceAfter: 9 } : {}), ...(j === r.length - 1 && i < items.length - 1 ? { breakLine: true } : {}) }
    }));
  });
  slide.addText(arr.flat(), { isTextBox: true, lang: "fr-FR", margin: 0, color: C.text1, fontSize: 18, valign: "top", objectName: nm("liste"), ...o });
}
function card(slide, { x, y, w, h, tone = "blue", title, body, titleSize = 20, bodySize = 18, strong = false, align = "left", fillOnly = false }) {
  const col = C[TONES[tone]];
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x, y, w, h, rectRadius: 0.12, objectName: nm("carte"),
    fill: { color: col, transparency: tone === "ink" ? 92 : 86 },
    line: { color: strong ? C.text1 : col, width: strong ? 2.25 : 1.25 }
  });
  if (fillOnly) return;
  const parts = [];
  if (title) parts.push({ text: fr(title), options: { bold: true, fontSize: titleSize, breakLine: !!body } });
  if (body) (Array.isArray(body) ? body : [body]).forEach((b, i, a) => parts.push({ text: fr(b), options: { fontSize: bodySize, color: C.text1, breakLine: i < a.length - 1, paraSpaceBefore: i === 0 && title ? 6 : 4, ...(a.length > 1 && align === "left" ? { bullet: { indent: 14 } } : {}) } }));
  slide.addText(parts, { isTextBox: true, lang: "fr-FR", x: x + 0.18, y: y + 0.14, w: w - 0.36, h: h - 0.28, margin: 0, color: C.text1, valign: "top", align, objectName: nm("carte-texte") });
}
function stat(slide, { x, y, w, value, label, tone = "blue", size = 44 }) {
  text(slide, value, { x, y, w, h: 0.95, fontFace: THEME.headFontFace, fontSize: size, bold: true, color: C[TONES[tone]] });
  text(slide, label, { x, y: y + 0.98, w, h: 1.2, fontSize: 16, color: C.text1 });
}
function foot(slide, t) {
  text(slide, t, { x: X, y: 6.86, w: 11.0, h: 0.42, fontSize: 11, color: C.text2, valign: "bottom" });
}
/* Trait entre deux points (en pouces), avec flèche facultative à l'arrivée. */
function seg(slide, x1, y1, x2, y2, { color = C.text2, width = 2, arrow = false, dash } = {}) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  slide.addShape(pres.shapes.LINE, {
    x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(dx), h: Math.abs(dy),
    flipH: dx < 0, flipV: dy < 0,
    line: { color, width, dashType: dash, endArrowType: arrow ? "triangle" : undefined },
    objectName: nm(arrow ? "fleche" : "trait")
  });
}
/* Disque teinté avec texte centré. */
function disc(slide, { cx, cy, r, tone, label, size = 17, strong = false }) {
  const col = C[TONES[tone]];
  slide.addShape(pres.shapes.OVAL, { x: cx - r, y: cy - r, w: 2 * r, h: 2 * r, fill: { color: col }, line: { color: strong ? C.text1 : col, width: strong ? 3 : 1 }, objectName: nm("disque") });
  text(slide, label, { x: cx - r + 0.1, y: cy - r, w: 2 * r - 0.2, h: 2 * r, fontSize: size, bold: true, color: C.background1, align: "center", valign: "middle" });
}
/* Ligne brisée (courbe échantillonnée) en coordonnées de diapositive. */
function polyline(slide, pts, { color = C.accent1, width = 3 } = {}) {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs);
  const y0 = Math.min(...ys);
  const w = Math.max(0.01, Math.max(...xs) - x0);
  const h = Math.max(0.01, Math.max(...ys) - y0);
  slide.addShape(pres.shapes.CUSTOM_GEOMETRY, { x: x0, y: y0, w, h, points: pts.map(([x, y], i) => ({ x: x - x0, y: y - y0, ...(i === 0 ? { moveTo: true } : {}) })), line: { color, width }, fill: { type: "none" }, objectName: nm("courbe") });
}
/* Carte avec titre et paragraphes libres (sans puces). */
function note(slide, { x, y, w, h, tone = "blue", title, paras = [], titleSize = 20, bodySize = 17, strong = false, align = "left" }) {
  card(slide, { x, y, w, h, tone, strong, fillOnly: true });
  const parts = [];
  if (title) parts.push({ text: fr(title), options: { bold: true, fontSize: titleSize, breakLine: paras.length > 0 } });
  paras.forEach((p, i) => {
    const o = typeof p === "string" ? { text: p } : p;
    parts.push({ text: fr(o.text), options: { fontSize: o.size || bodySize, italic: !!o.italic, color: o.muted ? C.text2 : C.text1, breakLine: i < paras.length - 1, paraSpaceBefore: i === 0 && title ? 6 : 6 } });
  });
  slide.addText(parts, { isTextBox: true, lang: "fr-FR", x: x + 0.18, y: y + 0.14, w: w - 0.36, h: h - 0.28, margin: 0, color: C.text1, valign: "top", align, objectName: nm("carte-texte") });
}
/* Logos du centre ressource et de Psy-Kôzy Madagascar, sur fond blanc. */
function logos(slide, { x, y, h = 0.95 }) {
  const L = [
    { f: "crr.jpg", w: 286, hh: 173, alt: "Centre ressource de réhabilitation psychosociale" },
    { f: "psykozy.jpg", w: 450, hh: 203, alt: "Association Psy-Kôzy Madagascar" }
  ];
  let cx = x;
  L.forEach((l) => {
    const ih = h - 0.2;
    const iw = (ih * l.w) / l.hh;
    slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: cx, y, w: iw + 0.3, h, rectRadius: 0.1, fill: { color: C.background1 }, line: { color: C.background1, width: 0.5 }, objectName: nm("logo-fond") });
    slide.addImage({ path: path.join(LOGOS, l.f), x: cx + 0.15, y: y + 0.1, w: iw, h: ih, altText: l.alt, objectName: nm("logo") });
    cx += iw + 0.3 + 0.25;
  });
}

/* ---------------------------------------------------------------- plan général */
const PLAN = [
  { part: "Introduction", items: [{ id: "intro", t: "Définitions et enjeux" }] },
  {
    part: "Partie I. La réhabilitation psychosociale",
    items: [
      { id: 1, t: "1. Histoire de l’offre de soins" },
      { id: 2, t: "2. Les postures orientées rétablissement" },
      { id: 3, t: "3. Le parcours et les outils" },
      { id: 4, t: "4. Le traitement au service du rétablissement" }
    ]
  },
  {
    part: "Partie II. La remédiation cognitive",
    items: [
      { id: 5, t: "5. La cognition et le fonctionnement" },
      { id: 6, t: "6. Les principes de la remédiation" },
      { id: 7, t: "7. Les indications et les programmes" },
      { id: 8, t: "8. Les étapes et l’évaluation" },
      { id: 9, t: "9. Efficacité et limites" }
    ]
  },
  { part: "Conclusion", items: [{ id: "fin", t: "Synthèse" }] }
];
const ORDER = ["intro", 1, 2, 3, 4, 5, 6, 7, 8, 9, "fin"];

function drawPlan(slide, current, { dark = false, y0 = 1.95, compact = false, done } = {}) {
  const ci = ORDER.indexOf(current);
  const di = done === undefined ? -1 : ORDER.indexOf(done);
  const cols = [
    [PLAN[0], PLAN[1]],
    [PLAN[2], PLAN[3]]
  ];
  cols.forEach((col, k) => {
    let y = y0;
    const x = X + k * 6.05;
    col.forEach((grp) => {
      text(slide, grp.part, { x, y, w: 5.7, h: 0.4, fontSize: 15, bold: true, color: dark ? C.accent6 : C.accent1 });
      y += compact ? 0.42 : 0.48;
      grp.items.forEach((it) => {
        const idx = ORDER.indexOf(it.id);
        const cur = ci >= 0 && idx === ci;
        const past = ci >= 0 && idx < ci;
        const covered = di >= 0 && idx <= di;
        if (cur)
          slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x - 0.12, y: y - 0.06, w: 5.75, h: compact ? 0.44 : 0.5, rectRadius: 0.1, fill: { color: dark ? C.background1 : C.accent1 }, line: { color: dark ? C.background1 : C.accent1, width: 1 }, objectName: nm("plan-actif") });
        text(slide, it.t, {
          x, y, w: 5.55, h: compact ? 0.34 : 0.4, fontSize: compact ? 15 : 17, bold: cur || covered,
          color: cur ? (dark ? C.text1 : C.background1) : dark ? C.background2 : covered ? C.text1 : past || di >= 0 ? C.text2 : C.text1,
          valign: "middle"
        });
        y += compact ? 0.47 : 0.56;
      });
      y += compact ? 0.2 : 0.3;
    });
  });
}

/* ---------------------------------------------------------------- création des diapositives */
let section = "";
function sect(t) {
  section = t;
  pres.addSection({ title: t });
}
function content(kicker, title, notes) {
  const s = pres.addSlide({ masterName: "CONTENU", sectionTitle: section });
  if (kicker) s.addText(fr(kicker), { placeholder: "kicker" });
  s.addText(fr(title), { placeholder: "title" });
  if (notes) s.addNotes(fr(notes));
  return s;
}
function dark(kicker, title, notes) {
  const s = pres.addSlide({ masterName: "PARTIE", sectionTitle: section });
  if (kicker) s.addText(fr(kicker), { placeholder: "kicker" });
  s.addText(fr(title), { placeholder: "title" });
  if (notes) s.addNotes(fr(notes));
  return s;
}
function divider(kicker, title, notes) {
  const s = pres.addSlide({ masterName: "DIVISION", sectionTitle: section });
  s.addText(fr(kicker), { placeholder: "kicker" });
  s.addText(fr(title), { placeholder: "title" });
  if (notes) s.addNotes(fr(notes));
  return s;
}
function planSlide(current, kicker, title, notes) {
  const s = content(kicker, title, notes);
  drawPlan(s, current);
  return s;
}

/* Vrai ou faux : questions d'abord, réponses ensuite */
function vfQuestions(kicker, items, notes) {
  const s = content(kicker, "Vrai ou faux ?", notes);
  items.forEach((it, i) => {
    const y = 1.85 + i * 1.18;
    card(s, { x: X, y, w: W, h: 1.0, tone: "ink", fillOnly: true });
    text(s, String(i + 1), { x: X + 0.25, y: y + 0.2, w: 0.5, h: 0.6, fontFace: THEME.headFontFace, fontSize: 28, bold: true, color: C.accent1 });
    text(s, it.q, { x: X + 0.9, y: y + 0.16, w: W - 1.2, h: 0.7, fontSize: 19, valign: "middle" });
  });
  text(s, "Réflexion individuelle, puis avec votre voisin ; vote à main levée.", { x: X, y: 6.62, w: W, h: 0.4, fontSize: 14, italic: true, color: C.text2 });
  return s;
}
function vfAnswers(kicker, items, notes) {
  const s = content(kicker, "Vrai ou faux : réponses", notes);
  items.forEach((it, i) => {
    const y = 1.8 + i * 1.24;
    const tone = it.v ? "green" : "red";
    card(s, { x: X, y, w: W, h: 1.14, tone, fillOnly: true });
    text(s, it.v ? "Vrai" : "Faux", { x: X + 0.25, y: y + 0.12, w: 1.1, h: 0.4, fontSize: 20, bold: true, color: C[TONES[tone]] });
    text(s, it.q, { x: X + 1.4, y: y + 0.1, w: W - 1.65, h: 0.42, fontSize: 16, bold: true, fit: "shrink" });
    text(s, it.why, { x: X + 1.4, y: y + 0.56, w: W - 1.65, h: 0.5, fontSize: 15, color: C.text1 });
  });
  return s;
}
/* Quiz : 4 questions par diapositive, puis les réponses */
function quizSlides(kicker, qs, notesQ, notesA) {
  for (let p = 0; p < qs.length; p += 4) {
    const s = content(kicker, `Quiz : questions ${p + 1} à ${p + 4}`, notesQ);
    qs.slice(p, p + 4).forEach((q, k) => {
      const x = X + (k % 2) * 6.0;
      const y = 1.75 + Math.floor(k / 2) * 2.55;
      card(s, { x, y, w: 5.8, h: 2.45, tone: "ink", fillOnly: true });
      const parts = [{ text: fr(`${p + k + 1}. ${q.q}`), options: { bold: true, fontSize: 16, breakLine: true, paraSpaceAfter: 6 } }];
      q.o.forEach((o, j) => parts.push({ text: fr(`${"ABC"[j]}. ${o}`), options: { fontSize: 15, breakLine: j < q.o.length - 1, paraSpaceAfter: 3 } }));
      s.addText(parts, { isTextBox: true, lang: "fr-FR", x: x + 0.2, y: y + 0.15, w: 5.4, h: 2.15, margin: 0, color: C.text1, valign: "top", objectName: nm("quiz") });
    });
  }
  for (let p = 0; p < qs.length; p += 4) {
    const s = content(kicker, `Quiz : réponses ${p + 1} à ${p + 4}`, notesA);
    qs.slice(p, p + 4).forEach((q, k) => {
      const x = X + (k % 2) * 6.0;
      const y = 1.75 + Math.floor(k / 2) * 2.55;
      card(s, { x, y, w: 5.8, h: 2.45, tone: "green", fillOnly: true });
      const parts = [
        { text: fr(`${p + k + 1}. ${q.q}`), options: { bold: true, fontSize: 15, breakLine: true, paraSpaceAfter: 6 } },
        { text: fr(`Réponse ${"ABC"[q.a]} : ${q.o[q.a]}`), options: { bold: true, fontSize: 16, color: C.accent4, breakLine: true, paraSpaceAfter: 6 } },
        { text: fr(q.why), options: { fontSize: 15 } }
      ];
      s.addText(parts, { isTextBox: true, lang: "fr-FR", x: x + 0.2, y: y + 0.15, w: 5.4, h: 2.15, margin: 0, color: C.text1, valign: "top", objectName: nm("quiz-rep") });
    });
  }
}
function grid(slide, { rows, head, x = X, y = 1.85, w = W, colW, rowH, size = 16, boldFirst }) {
  const hdr = head.map((h) => ({ text: fr(h), options: { bold: true, color: C.background1, fill: { color: C.text1 }, fontSize: size + 1, lang: "fr-FR" } }));
  const body = rows.map((r) => r.map((c, j) => ({ text: fr(c), options: { fontSize: size, bold: j === 0 && (boldFirst ?? head.length > 3), color: C.text1, fill: { color: C.background1 }, lang: "fr-FR" } })));
  slide.addTable([hdr, ...body], { x, y, w, colW: colW || (head.length === 4 ? [2.2, 3.2, 3.2, 3.2] : head.length === 2 ? [4.4, 7.4] : undefined), border: { type: "solid", pt: 1, color: "B8C1D2" }, margin: [6, 8, 6, 8], rowH, valign: "middle", autoPage: false, objectName: nm("tableau") });
}

/* ================================================================= DIAPOSITIVES */
sect("Ouverture");
{
  const s = pres.addSlide({ masterName: "TITRE", sectionTitle: section });
  logos(s, { x: X, y: 0.6, h: 1.0 });
  s.addText(fr("Initiation à la remédiation cognitive"), { placeholder: "title" });
  s.addText(fr("De la réhabilitation psychosociale à la remédiation cognitive"), { placeholder: "body" });
  s.addText(fr("Dr FENOHASINA T.J. Felicien, Psychiatre, Développeur d’application web"), { placeholder: "credit" });
  s.addNotes(fr("Accueil. Présenter le fil de la demi-journée : d’abord la réhabilitation psychosociale, sa philosophie et ses outils, dont le traitement ; ensuite la remédiation cognitive, un outil parmi d’autres. Une personne fictive, Mme L., nous accompagnera du début à la fin. Le site du module reprend chaque point en détail, avec les sources, des vidéos et des quiz."));
}
{
  const s = content("Ouverture", "Plan de la présentation", "Présenter le plan. Insister : la partie I donne la philosophie et le cadre, la partie II un outil précis. Le chapitre 4, sur le traitement, fait le pont : réduire ce qui pèse sur la cognition prépare la remédiation.");
  drawPlan(s, null);
}

sect("Introduction");
{
  const s = content("Introduction", "Le rétablissement est le but, la réhabilitation et la remédiation sont des moyens", "Le rétablissement est le but, défini et vécu par la personne. La réhabilitation psychosociale rassemble les moyens, soins et accompagnements, pour l’atteindre. La remédiation cognitive est l’un de ces moyens. Question à la salle : dans votre service, lequel de ces trois mots entendez-vous le plus ? Le plus souvent, on parle des outils avant de parler du but.");
  const cols = [
    { tone: "green", t: "Rétablissement", b: ["Le but.", "Une vie choisie, porteuse d’espoir et de sens, même avec des symptômes.", "C’est la personne qui le définit."] },
    { tone: "blue", t: "Réhabilitation psychosociale", b: ["Les moyens.", "Soins et accompagnements qui aident à retrouver les rôles sociaux souhaités.", "Ils partent du projet de la personne."] },
    { tone: "yellow", t: "Remédiation cognitive", b: ["Un de ces moyens.", "Un entraînement qui améliore l’attention, la mémoire, le raisonnement…", "Au service d’objectifs de vie."] }
  ];
  cols.forEach((c, i) => card(s, { x: X + i * 4.0, y: 1.95, w: 3.8, h: 4.3, tone: c.tone, title: c.t, body: c.b, titleSize: 23, bodySize: 20, strong: i === 0 }));
}
{
  const s = content("Introduction", "Les troubles cognitifs sont fréquents et retentissent sur la vie quotidienne", "Trois chiffres pour l’intérêt du sujet. Quatre personnes sur cinq vivant avec une schizophrénie ont des troubles cognitifs (Franck, 2018), en moyenne d’environ un écart-type sous la population (Heinrichs et Zakzanis, 1998). Ces troubles prédisent le travail, l’autonomie et les relations mieux que les symptômes positifs (Green, 1996 ; Fett et al., 2011), et les antipsychotiques les améliorent peu. La remédiation cognitive améliore la cognition et le fonctionnement : les effets sont modestes en moyenne mais durables (Vita et al., 2021). Préciser ce qu’est une taille d’effet d de 0,2 : un petit effet, comparable à beaucoup de traitements en médecine.");
  stat(s, { x: X, y: 2.05, w: 3.6, value: "4 sur 5", label: "personnes vivant avec une schizophrénie ont des troubles cognitifs (Franck, 2018)" });
  stat(s, { x: X + 4.1, y: 2.05, w: 3.6, value: "1 écart-type", size: 34, label: "sous la population en moyenne, avec une grande variabilité (Heinrichs et Zakzanis, 1998)", tone: "violet" });
  stat(s, { x: X + 8.2, y: 2.05, w: 3.6, value: "d = 0,22", label: "effet de la remédiation sur le fonctionnement ; 0,29 sur la cognition (Vita et al., 2021)", tone: "green" });
  card(s, { x: X, y: 4.65, w: W, h: 1.35, tone: "yellow", title: "Un levier pour le fonctionnement", body: "Les troubles cognitifs prédisent le travail, l’autonomie et les relations mieux que les symptômes positifs (Green, 1996 ; Fett et al., 2011).", titleSize: 17, bodySize: 17 });
}
{
  const s = content("Introduction", "Les quatre dimensions du rétablissement", "Le rétablissement personnel est au centre : les trois autres dimensions y contribuent, dans des proportions qui varient d’une personne à l’autre (Franck, 2017, adapté de van der Stel, 2012). Clinique : rémission des symptômes, à laquelle contribuent les soins psychologiques et médicamenteux. Fonctionnelle : affronter les situations, se saisir de ses capacités et de ses limitations ; la remédiation cognitive agit surtout ici. Sociale : logement, emploi, revenu, relations. Personnelle : sens de l’existence, responsabilisation, espoir. Les dimensions avancent à des rythmes différents : il faut les évaluer toutes. Exemple : un emploi retrouvé nourrit l’espoir.");
  const P = { social: [6.67, 2.7], perso: [6.67, 4.95], clin: [3.77, 5.82], fonc: [9.57, 5.82] };
  [[P.social, P.clin], [P.social, P.fonc], [P.clin, P.fonc], [P.perso, P.social], [P.perso, P.clin], [P.perso, P.fonc]].forEach(([a, b]) => seg(s, a[0], a[1], b[0], b[1], { color: C.text2, width: 3 }));
  disc(s, { cx: P.social[0], cy: P.social[1], r: 1.0, tone: "blue", label: "Rétablissement social", size: 16 });
  disc(s, { cx: P.clin[0], cy: P.clin[1], r: 1.0, tone: "slate", label: "Rétablissement clinique", size: 16 });
  disc(s, { cx: P.fonc[0], cy: P.fonc[1], r: 1.0, tone: "red", label: "Rétablissement fonctionnel", size: 16 });
  disc(s, { cx: P.perso[0], cy: P.perso[1], r: 1.0, tone: "green", label: "Rétablissement personnel", size: 16, strong: true });
  text(s, "Autonomie en termes de logement, d’emploi, de revenu et de relations sociales", { x: 7.85, y: 2.0, w: 4.4, h: 0.85, fontSize: 15, italic: true });
  text(s, "Sens de l’existence, responsabilisation, espoir", { x: 7.9, y: 3.75, w: 2.45, h: 0.8, fontSize: 15, italic: true, fill: { color: C.background1 } });
  text(s, "Rémission des symptômes ; soins psychologiques et médicamenteux", { x: X, y: 3.85, w: 2.7, h: 0.85, fontSize: 15, italic: true, align: "right" });
  text(s, "Affronter les situations, se saisir de ses capacités et de ses limitations", { x: 10.7, y: 4.85, w: 2.1, h: 1.4, fontSize: 15, italic: true });
  foot(s, "Note. D’après Franck (2017), adapté de van der Stel (2012).");
}

/* ================================================================= PARTIE I */
sect("Partie I. Réhabilitation psychosociale");
divider("Partie I", "La réhabilitation psychosociale", "Annoncer la partie I : d’où l’on vient, la posture, le parcours et les outils, et le traitement, qui se décide lui aussi avec la personne.");
const VF1 = [
  { q: "Se rétablir suppose la disparition des symptômes.", v: false, why: "On peut mener une vie choisie avec des symptômes ; on peut aussi être en rémission sans se sentir rétabli." },
  { q: "L’OMS recommande des services de proximité, fondés sur les droits et orientés vers le rétablissement.", v: true, why: "Orientations de l’OMS sur les services communautaires de santé mentale (OMS, 2021)." },
  { q: "Quand une personne va bien depuis longtemps, un arrêt brutal est la méthode la plus sûre.", v: false, why: "L’arrêt brutal est la façon la plus susceptible de provoquer rechute et sevrage (Horowitz et al., 2021)." },
  { q: "Un correcteur anticholinergique peut aggraver les troubles de mémoire.", v: true, why: "Une charge anticholinergique élevée va avec une cognition plus basse dans tous les domaines (Joshi et al., 2021)." }
];
vfQuestions("Partie I", VF1, "Laisser une minute seul, puis une minute avec le voisin. Faire voter à main levée pour chaque affirmation, sans donner la réponse : elle viendra sur la diapositive suivante.");
vfAnswers("Partie I", VF1, "Commenter chaque réponse en une phrase. Les affirmations 3 et 4 seront reprises au chapitre 4.");
{
  const s = content("Partie I. Cas fil rouge", "Mme L. voudrait retravailler et revoir ses amies", "Cas fictif. Lire la situation. Question à la salle : par quoi commenceriez-vous ? Noter quelques réponses au tableau ; on y reviendra après le chapitre 2, puis après le chapitre 4.");
  card(s, { x: X, y: 1.85, w: 7.1, h: 4.4, tone: "red", strong: true, title: "Mme L., 34 ans", titleSize: 22, bodySize: 19, body: [
    "Vit avec une schizophrénie depuis neuf ans.",
    "Ancienne aide-soignante auprès de personnes âgées ; sans emploi depuis quatre ans.",
    "Vit seule ; suivie en consultation de psychiatrie.",
    "Traitement : un antipsychotique, un correcteur anticholinergique prescrit lors de son hospitalisation, une benzodiazépine le soir."
  ] });
  card(s, { x: X + 7.4, y: 1.85, w: 4.4, h: 2.3, tone: "yellow", title: "Ce qu’elle dit", titleSize: 20, bodySize: 19, body: "« Je voudrais retravailler et revoir mes amies. Le matin, je suis dans le brouillard. »" });
  card(s, { x: X + 7.4, y: 4.35, w: 4.4, h: 1.9, tone: "blue", title: "Question pour la salle", titleSize: 20, bodySize: 19, body: "Par quoi commenceriez-vous ?" });
}
{
  const s = content("Partie I", "Objectifs de la première partie", "Les trois objectifs de la partie I.");
  [
    "Expliquer comment l’offre de soins a évolué jusqu’à la réhabilitation psychosociale",
    "Adopter une posture orientée rétablissement, en décidant avec la personne",
    "Proposer une réduction de traitement réfléchie, au service de la cognition et du projet"
  ].forEach((o, i) => {
    text(s, String(i + 1), { x: X, y: 2.0 + i * 1.35, w: 0.8, h: 0.9, fontFace: THEME.headFontFace, fontSize: 40, bold: true, color: C.accent1 });
    text(s, o, { x: X + 1.0, y: 2.15 + i * 1.35, w: 10.6, h: 0.9, fontSize: 21 });
  });
}

/* ---------------- chapitre 1 */
planSlide(1, "Partie I", "Chapitre 1. Histoire de l’offre de soins", "Ouverture du chapitre 1.");
{
  const s = content("Chapitre 1. Histoire", "L’offre de soins est passée de l’isolement à la décision partagée", "Parcourir les cinq époques de gauche à droite. Chaque époque ajoute des réponses sans effacer toutes les précédentes. Jusqu’aux années 1950 : asile, travail, contention, comas insuliniques (1933), lobotomie (1936), électrochocs alors sans anesthésie (1938) ; l’électroconvulsivothérapie, aujourd’hui sous anesthésie, garde des indications précises. 1952 : la chlorpromazine ; puis les soins de proximité se développent, à des rythmes très différents selon les pays (par exemple la politique de secteur en France en 1960, la loi Basaglia en Italie en 1978). Années 1990 : retour de la clozapine et antipsychotiques de deuxième génération ; ils diffèrent davantage par leurs effets indésirables que par leur efficacité (Huhn et al., 2019). Années 2000-2010 : psychoéducation, éducation thérapeutique, habiletés sociales, remédiation cognitive. Aujourd’hui : pair-aidance, emploi accompagné, plans de crise, réduction concertée des traitements ; l’OMS appelle à des services de proximité fondés sur les droits et orientés vers le rétablissement (OMS, 2021). Demander à la salle où en sont les services qu’elle connaît : chaque pays, chaque région combine ces époques à sa façon. Faire le lien : la question n’est plus seulement « quel traitement ? » mais « quel projet ? ».");
  const E = [
    { when: "jusqu’aux années 1950", t: "On isole", o: ["Asile, travail, contention", "comas insuliniques, lobotomie, électrochocs sans anesthésie"], c: "Protéger, mais à l’écart de la cité", tone: "ink" },
    { when: "à partir de 1952", t: "On ouvre les portes", o: ["Premiers antipsychotiques", "soins de proximité, hors de l’hôpital"], c: "Sortir de l’hôpital, malgré des effets moteurs", tone: "blue" },
    { when: "années 1990", t: "On choisit selon la tolérance", o: ["Retour de la clozapine", "antipsychotiques de 2e génération"], c: "Choisir selon les effets indésirables", tone: "violet" },
    { when: "années 2000-2010", t: "On soigne le fonctionnement", o: ["Psychoéducation, éducation thérapeutique", "habiletés sociales, remédiation"], c: "Agir sur la vie quotidienne", tone: "yellow" },
    { when: "aujourd’hui", t: "On décide avec la personne", o: ["Pair-aidance, emploi accompagné", "plan de crise, réduction concertée"], c: "Le projet de la personne guide les soins", tone: "green" }
  ];
  s.addShape(pres.shapes.LINE, { x: X, y: 1.9, w: W, h: 0, line: { color: C.text2, width: 1.5, endArrowType: "triangle" }, objectName: nm("fleche") });
  E.forEach((e, i) => {
    const x = X + i * 2.38;
    text(s, e.when, { x, y: 2.0, w: 2.25, h: 0.35, fontSize: 13, color: C.text2 });
    card(s, { x, y: 2.4, w: 2.25, h: 4.2, tone: e.tone, fillOnly: true, strong: i === 4 });
    text(s, e.t, { x: x + 0.15, y: 2.55, w: 1.95, h: 0.8, fontFace: THEME.headFontFace, fontSize: 16, bold: true });
    text(s, "On propose", { x: x + 0.15, y: 3.4, w: 1.95, h: 0.3, fontSize: 12, bold: true, color: C.text2 });
    text(s, e.o.join(" ; "), { x: x + 0.15, y: 3.72, w: 1.95, h: 1.7, fontSize: 14 });
    text(s, "Ce que cela change", { x: x + 0.15, y: 5.5, w: 1.95, h: 0.3, fontSize: 12, bold: true, color: C.text2 });
    text(s, e.c, { x: x + 0.15, y: 5.8, w: 1.95, h: 0.75, fontSize: 14, italic: true });
  });
  foot(s, "Note. D’après Shorter (1997), Huhn et al. (2019) et OMS (2021).");
}

/* ---------------- chapitre 2 */
planSlide(2, "Partie I", "Chapitre 2. Les postures orientées rétablissement", "Fin du chapitre 1, ouverture du chapitre 2.");
{
  const s = content("Chapitre 2. Postures", "La posture compte davantage que les outils", "Message central de la partie. Un même outil, la psychoéducation par exemple, peut servir le projet de la personne ou devenir un moyen de la faire « adhérer ». La posture orientée rétablissement part des objectifs de la personne, s’appuie sur ses forces, partage l’information et les décisions, et anticipe les crises avec elle (Slade et al., 2014). Cinq processus soutiennent le rétablissement personnel : lien, espoir, identité, sens, pouvoir d’agir (Leamy et al., 2011).");
  const rows = [
    ["Qu’est-ce qui ne va pas ?", "Qu’est-ce qui compte pour vous ?"],
    ["Le patient doit adhérer au traitement.", "On cherche ensemble ce qui l’aide."],
    ["Les objectifs de l’équipe", "Les objectifs de la personne, avec ses mots"],
    ["Les déficits", "Les forces et les ressources"],
    ["La crise subie", "La crise anticipée, avec un plan de crise"]
  ];
  text(s, "Centrée sur la maladie", { x: X, y: 1.85, w: 5.7, h: 0.4, fontSize: 17, bold: true, color: C.accent3 });
  text(s, "Orientée rétablissement", { x: X + 6.1, y: 1.85, w: 5.7, h: 0.4, fontSize: 17, bold: true, color: C.accent4 });
  rows.forEach((r, i) => {
    const y = 2.35 + i * 0.82;
    card(s, { x: X, y, w: 5.7, h: 0.7, tone: "red", fillOnly: true });
    card(s, { x: X + 6.1, y, w: 5.7, h: 0.7, tone: "green", fillOnly: true });
    text(s, r[0], { x: X + 0.2, y, w: 5.3, h: 0.7, fontSize: 16, valign: "middle" });
    text(s, r[1], { x: X + 6.3, y, w: 5.3, h: 0.7, fontSize: 16, valign: "middle", bold: true });
  });
  foot(s, "Note. D’après Slade et al. (2014) et Leamy et al. (2011).");
}
{
  const s = content("Chapitre 2. Postures", "La décision partagée associe l’expertise du soignant et celle de la personne", "Le modèle d’Elwyn tient en trois temps : signaler qu’il existe un choix, présenter les options, aider la personne à explorer ses préférences et à décider (Elwyn et al., 2012). Le professionnel apporte la connaissance des options ; la personne, ses valeurs et ses préférences. Dans la psychose, la décision partagée renforce modestement le pouvoir d’agir (Stovell et al., 2016). Les quatre temps se répètent : on réajuste. Dans beaucoup de cultures, la famille prend part aux décisions de santé : l’associer, avec l’accord de la personne.");
  const Bx = [
    { x: 2.95, y: 1.9, t: "Informer", b: "options, bénéfices, risques, inconnues", tone: "blue" },
    { x: 4.95, y: 3.45, t: "Explorer", b: "préférences, craintes, projets", tone: "yellow" },
    { x: 2.95, y: 5.0, t: "Décider ensemble", b: "un accord, un plan écrit", tone: "green", strong: true },
    { x: 0.95, y: 3.45, t: "Suivre", b: "signes à surveiller, ajustements", tone: "violet" }
  ];
  Bx.forEach((b) => note(s, { x: b.x, y: b.y, w: 2.6, h: 1.25, tone: b.tone, strong: b.strong, title: b.t, paras: [b.b], titleSize: 18, bodySize: 15, align: "center" }));
  seg(s, 5.55, 2.55, 6.35, 3.4, { arrow: true, color: C.text1 });
  seg(s, 6.35, 4.75, 5.55, 5.6, { arrow: true, color: C.text1 });
  seg(s, 2.95, 5.6, 2.15, 4.75, { arrow: true, color: C.text1 });
  seg(s, 2.15, 3.4, 2.95, 2.55, { arrow: true, color: C.text1 });
  text(s, "avec la personne", { x: 3.6, y: 3.6, w: 1.3, h: 0.95, fontSize: 16, bold: true, align: "center", valign: "middle" });
  bullets(s, [
    [{ text: "Signaler qu’il existe un choix", bold: true }],
    [{ text: "Présenter les options, ce que l’on sait et ce que l’on ignore", bold: true }],
    [{ text: "Explorer ce qui compte pour la personne", bold: true }],
    [{ text: "Décider, ou différer, et prévoir quand réévaluer", bold: true }],
    [{ text: "Associer la famille si la personne le souhaite", bold: true }]
  ], { x: 8.1, y: 2.0, w: 4.65, h: 4.3, fontSize: 18 });
  foot(s, "Note. D’après Elwyn et al. (2012) et Stovell et al. (2016).");
}
{
  const s = content("Chapitre 2. Postures", "Le plan de crise et la pair-aidance renforcent le pouvoir d’agir", "Deux exemples d’outils qui incarnent la posture. Les directives anticipées réduisent d’environ un quart les hospitalisations sans consentement (de Jong et al., 2016) ; rédigées avec un pair, elles ont aussi réduit les hospitalisations sans consentement dans un essai randomisé (Tinland et al., 2022). Le savoir expérientiel des pairs apporte de l’espoir : « quelqu’un comme moi s’en est sorti ». Ces outils ne valent que si la personne en est l’autrice.");
  card(s, { x: X, y: 1.9, w: 5.8, h: 4.3, tone: "violet", title: "Plan de crise, directives anticipées", titleSize: 22, bodySize: 20, body: [
    "Préparer à froid ce qui devra se passer en cas de crise : signes, personnes, souhaits.",
    "Environ un quart d’hospitalisations sans consentement en moins (de Jong et al., 2016).",
    "Rédigées avec un pair, elles réduisent aussi les hospitalisations sans consentement (Tinland et al., 2022)."
  ] });
  card(s, { x: X + 6.0, y: 1.9, w: 5.8, h: 4.3, tone: "yellow", title: "Pair-aidance", titleSize: 22, bodySize: 20, body: [
    "Un soutien fondé sur l’expérience vécue du trouble et du rétablissement.",
    "Espoir, identité, pouvoir d’agir : trois des cinq processus du rétablissement (Leamy et al., 2011).",
    "Le pair soutient sans décider à la place."
  ] });
}
{
  const s = content("Partie I. Cas fil rouge", "Analyse de la situation de Mme L. selon une posture orientée rétablissement", "Cas fictif. Grille à remplir ligne par ligne : la première ligne par l’enseignant, la deuxième avec votre voisin, la troisième avec toute la salle. Réponses possibles : va dans ce sens, elle formule un projet, elle questionne son traitement ; va contre, un correcteur poursuivi trois ans sans réévaluation ; attendu mais absent, son avis sur le traitement, un plan de crise, une évaluation cognitive.");
  grid(s, {
    head: ["Remplie par", "Va dans ce sens", "Va contre", "Attendu mais absent"],
    rows: [
      ["L’enseignant", "Elle exprime un projet professionnel avec ses mots", "Un correcteur poursuivi trois ans sans réévaluation", "Son avis sur ce que le traitement lui apporte et lui coûte"],
      ["Vous et votre voisin", "", "", ""],
      ["La salle", "", "", ""]
    ],
    y: 1.9,
    rowH: [0.55, 1.35, 1.35, 1.35]
  });
}

/* ---------------- chapitre 3 */
planSlide(3, "Partie I", "Chapitre 3. Le parcours et les outils", "Fin du chapitre 2, ouverture du chapitre 3.");
{
  const s = content("Chapitre 3. Parcours et outils", "Le parcours de réhabilitation se construit avec la personne, en six étapes", "Parcourir les six étapes. Premier contact : on vérifie l’indication et surtout la demande. Évaluation multidisciplinaire en quatre volets (clinique, neuropsychologique, fonctionnel, social), qui explore les capacités autant que les difficultés. Synthèse : les intervenants croisent leurs regards sans décider à la place de la personne. Restitution : les résultats lui sont expliqués, en commençant par ses ressources. Plan de suivi individualisé : avec elle, on choisit les domaines prioritaires et on formule les objectifs avec ses mots ; la personne évalue aussi sa satisfaction. Réévaluation à échéance convenue, souvent à six mois : la boucle repart. Le PSI est daté, partagé, révisé : un outil de travail, pas un compte rendu.");
  const steps = [
    { x: 0.95, y: 1.85, t: "1. Premier contact", b: "la demande de la personne", tone: "blue" },
    { x: 5.15, y: 1.85, t: "2. Évaluation", b: "clinique, neuropsychologique, fonctionnelle, sociale", tone: "violet" },
    { x: 9.35, y: 1.85, t: "3. Synthèse", b: "regards croisés en équipe", tone: "yellow" },
    { x: 9.35, y: 4.75, t: "4. Restitution", b: "à la personne, ses ressources d’abord", tone: "red" },
    { x: 5.15, y: 4.75, t: "5. Plan de suivi (PSI)", b: "objectifs choisis, avec ses mots", tone: "green", strong: true },
    { x: 0.95, y: 4.75, t: "6. Réévaluation", b: "souvent à six mois, ou à sa demande", tone: "slate" }
  ];
  steps.forEach((st) => note(s, { x: st.x, y: st.y, w: 3.4, h: 1.5, tone: st.tone, strong: st.strong, title: st.t, paras: [st.b], titleSize: 19, bodySize: 16 }));
  seg(s, 4.38, 2.6, 5.12, 2.6, { arrow: true, color: C.text1 });
  seg(s, 8.58, 2.6, 9.32, 2.6, { arrow: true, color: C.text1 });
  seg(s, 11.05, 3.38, 11.05, 4.72, { arrow: true, color: C.text1 });
  seg(s, 9.32, 5.5, 8.58, 5.5, { arrow: true, color: C.text1 });
  seg(s, 5.12, 5.5, 4.38, 5.5, { arrow: true, color: C.text1 });
  seg(s, 2.65, 4.72, 2.65, 3.38, { arrow: true, color: C.text1 });
  text(s, "On évalue les capacités préservées autant que les difficultés.", { x: 3.2, y: 3.6, w: 6.9, h: 0.9, fontSize: 17, italic: true, color: C.text2, align: "center", valign: "middle" });
  foot(s, "Sigles : PSI, plan de suivi individualisé.");
}
{
  const s = content("Chapitre 3. Parcours et outils", "Les outils se choisissent à partir des besoins de la personne", "Parcourir le tableau. Les niveaux de preuve sont inégaux : très solides pour l’emploi accompagné, les interventions familiales ou le logement d’abord ; plus modestes pour la pair-aidance (Modini et al., 2016 pour l’emploi accompagné). Les outils se combinent : remédiation cognitive et emploi accompagné se renforcent. Adapter aux ressources locales : associations d’usagers, familles, réseaux communautaires, soignants de proximité. Cinq questions avant de proposer un outil : à quel objectif répond-il, que disent les études, qu’en pense la personne, avec quoi le combiner, comment saura-t-on que cela aide ?");
  grid(s, {
    head: ["Ce que la personne souhaite", "Outils à discuter"],
    rows: [
      ["Retravailler ou reprendre des études", "Emploi accompagné ; remédiation cognitive en parallèle"],
      ["Comprendre son trouble et ses traitements", "Psychoéducation, éducation thérapeutique ; décision partagée"],
      ["Revoir du monde, s’affirmer", "Compétences sociales ; remédiation de la cognition sociale ; groupe d’entraide"],
      ["Vivre dans un logement à soi", "Logement d’abord ; suivi intensif dans le milieu de vie"],
      ["Ne plus revivre une crise subie", "Plan de crise conjoint, directives anticipées"],
      ["Retrouver espoir", "Pair-aidance ; lutte contre l’autostigmatisation"]
    ],
    rowH: 0.62
  });
}
{
  const s = content("Partie I. Mise en pratique", "Quels outils proposer à Mme L. pour chacun de ses objectifs ?", "Activité faisable en amphithéâtre. Une minute seul, deux minutes avec le voisin, puis tour de salle à main levée. Pour chaque objectif de Mme L., quel outil discuter avec elle ? Réponses attendues : emploi accompagné et remédiation cognitive ; compétences sociales, cognition sociale, groupe d’entraide ; révision du traitement (chapitre 4) ; agenda numérique entraîné en séance.");
  const O = [
    ["Emploi", "« Je voudrais retravailler auprès de personnes âgées, à temps partiel. »"],
    ["Amitiés", "« Je voudrais revoir des amies une fois par semaine. »"],
    ["Santé", "« Je voudrais être moins dans le brouillard le matin. »"],
    ["Rendez-vous", "« Je ne veux plus oublier mes rendez-vous. »"]
  ];
  O.forEach((o, i) => card(s, { x: X + (i % 2) * 6.0, y: 1.85 + Math.floor(i / 2) * 1.95, w: 5.8, h: 1.75, tone: "red", title: o[0], body: o[1], titleSize: 20, bodySize: 17 }));
  text(s, "Réflexion individuelle, puis avec votre voisin ; mise en commun à main levée.", { x: X, y: 5.9, w: W, h: 0.5, fontSize: 17, italic: true, color: C.text2 });
}

/* ---------------- chapitre 4 */
planSlide(4, "Partie I", "Chapitre 4. Le traitement au service du rétablissement", "Fin du chapitre 3, ouverture du chapitre 4. Ce chapitre applique la posture au médicament et prépare la partie II.");
{
  const s = content("Chapitre 4. Le traitement", "Certains médicaments altèrent la cognition et réduisent le bénéfice de la remédiation", "Les correcteurs anticholinergiques, mais aussi certains antipsychotiques, antidépresseurs et l’hydroxyzine, additionnent leur charge anticholinergique. Chez 1 120 personnes, une charge élevée était associée à de moins bonnes performances dans tous les domaines (Joshi et al., 2021). L’activité anticholinergique sanguine expliquait à elle seule 20 % des différences de gain après un entraînement cognitif (Vinogradov et al., 2009). Réduire les benzodiazépines prises en journée a été suivi d’une amélioration de la mémoire (Kitajima et al., 2012). Les recommandations européennes conseillent d’alléger ces charges (Vita et al., 2022).");
  const L = [
    { y: 1.85, t: "Correcteurs anticholinergiques", b: "souvent poursuivis sans réévaluation", tone: "violet" },
    { y: 3.33, t: "Benzodiazépines et hypnotiques", b: "sédation, oublis", tone: "yellow" },
    { y: 4.81, t: "Antipsychotique au-delà de la dose utile", b: "ralentissement", tone: "blue" }
  ];
  L.forEach((l) => {
    note(s, { x: X, y: l.y, w: 3.7, h: 1.38, tone: l.tone, title: l.t, paras: [{ text: l.b, italic: true }], titleSize: 17, bodySize: 15 });
    seg(s, X + 3.72, l.y + 0.69, 5.25, 3.8, { arrow: true, color: C.text1 });
  });
  note(s, { x: 5.3, y: 3.1, w: 2.9, h: 1.4, tone: "red", strong: true, title: "Attention, mémoire, vitesse", paras: ["s’ajoutent aux troubles liés à la maladie"], titleSize: 17, bodySize: 15, align: "center" });
  seg(s, 6.75, 4.52, 6.75, 5.1, { arrow: true, color: C.text1 });
  note(s, { x: 5.3, y: 5.15, w: 2.9, h: 1.0, tone: "ink", title: "Moins de bénéfice de la remédiation", titleSize: 16, align: "center" });
  stat(s, { x: 8.75, y: 1.95, w: 4.0, value: "20 %", label: "des différences de gain cognitif expliqués par la charge anticholinergique (Vinogradov et al., 2009)", tone: "red" });
  stat(s, { x: 8.75, y: 4.3, w: 4.0, value: "1 120", label: "personnes : charge élevée, cognition plus basse dans tous les domaines (Joshi et al., 2021)", tone: "violet" });
}
{
  const s = content("Chapitre 4. Le traitement", "L’occupation des récepteurs D2 n’est pas proportionnelle à la dose", "L’imagerie mesure la part des récepteurs D2 occupés. La réponse clinique devient probable au-delà d’environ 65 %, la prolactine s’élève au-delà de 72 % et les effets moteurs apparaissent au-delà de 78 % (Kapur et al., 2000). La relation entre dose et occupation est hyperbolique (Horowitz et al., 2021). Lire la courbe : en haut, retirer un quart de la dose fait perdre environ 5 points ; en bas, la dernière marche en fait perdre 50. Courbe théorique, à titre d’illustration.");
  const OX = 1.95, OY = 6.1, SW = 5.9, SH = 4.0;
  const px = (d) => OX + (d / 100) * SW;
  const py = (o) => OY - (o / 100) * SH;
  const occ = (d) => (100 * d) / (d + 25);
  [65, 72, 78].forEach((o) => seg(s, OX, py(o), OX + SW, py(o), { color: C.text2, width: 1, dash: "dash" }));
  seg(s, OX, OY, OX + SW + 0.1, OY, { color: C.text2, width: 1.5 });
  seg(s, OX, OY, OX, py(100) - 0.1, { color: C.text2, width: 1.5 });
  [0, 25, 50, 75, 100].forEach((v) => {
    text(s, `${v} %`, { x: px(v) - 0.45, y: OY + 0.06, w: 0.9, h: 0.3, fontSize: 14, color: C.text2, align: "center" });
    text(s, `${v} %`, { x: OX - 1.0, y: py(v) - 0.15, w: 0.88, h: 0.3, fontSize: 14, color: C.text2, align: "right" });
  });
  text(s, "dose, en % de la dose habituelle", { x: OX, y: OY + 0.38, w: SW, h: 0.3, fontSize: 14, color: C.text2, align: "center" });
  text(s, "récepteurs D2 occupés", { x: OX + 0.1, y: 1.72, w: 3.0, h: 0.3, fontSize: 14, bold: true, color: C.text2 });
  const curve = (a, b) => { const pts = []; for (let d = a; d <= b + 1e-9; d += 1) pts.push([px(d), py(occ(d))]); return pts; };
  polyline(s, curve(0, 100), { color: C.accent1, width: 3 });
  polyline(s, curve(0, 25), { color: C.accent3, width: 6 });
  polyline(s, curve(75, 100), { color: C.accent4, width: 6 });
  [["78 % : effets moteurs", 78], ["72 % : prolactine", 72], ["65 % : réponse clinique", 65]].forEach(([t, o]) => text(s, t, { x: OX + 0.08, y: py(o) - 0.13, w: 2.25, h: 0.26, fontSize: 14, color: C.text1, fill: { color: C.background1 }, valign: "middle" }));
  text(s, "−25 % de dose : −5 points", { x: px(52), y: py(96), w: px(100) - px(52), h: 0.32, fontSize: 15, bold: true, color: C.accent4, align: "right" });
  text(s, "de 25 % à 0 : −50 points", { x: px(28), y: py(36), w: 3.0, h: 0.32, fontSize: 15, bold: true, color: C.accent3 });
  bullets(s, [
    "Aux fortes doses, baisser change peu",
    "Aux faibles doses, chaque petite baisse compte",
    "Une réduction « linéaire » devient brutale à la fin"
  ], { x: 8.55, y: 2.2, w: 4.2, h: 3.6, fontSize: 19 });
  foot(s, "Note. Courbe théorique, d’après Kapur et al. (2000) et Horowitz et al. (2021). Sigles : D2, récepteur dopaminergique de type 2.");
}
{
  const s = content("Chapitre 4. Le traitement", "La réduction hyperbolique procède par paliers de plus en plus petits", "Comparer deux façons de réduire en dix paliers. Retirer chaque fois 10 % de la dose de départ : presque rien n’est perdu au début, mais près de 30 points d’occupation au dernier palier ; la fin est brutale. Retirer chaque fois un quart de la dose en cours : chaque palier fait perdre entre 5 et 7 points. Horowitz et ses collègues proposent de retirer à chaque palier un quart, ou la moitié, de la dernière dose. Paliers de 3 à 6 mois pour un antipsychotique, ajustés à la tolérance ; retour au palier précédent si besoin ; un médicament à la fois. La dernière dose avant l’arrêt peut être d’un quarantième d’une dose thérapeutique : formes buvables ou préparations, avec le pharmacien. Le principe est solide ; son bénéfice sur les rechutes reste à démontrer par des essais (Horowitz et al., 2021). Le NICE applique déjà des réductions proportionnelles aux benzodiazépines et hypnotiques (NICE, 2022). Le site du module propose une vidéo qui déroule les paliers un à un.");
  const occ = (d) => (100 * d) / (d + 25);
  const cats = [], lin = [], prop = [];
  for (let k = 1; k <= 10; k++) {
    cats.push(String(k));
    lin.push(Math.round((occ(100 - 10 * (k - 1)) - occ(100 - 10 * k)) * 10) / 10);
    prop.push(Math.round((occ(100 * 0.75 ** (k - 1)) - occ(100 * 0.75 ** k)) * 10) / 10);
  }
  s.addText(fr("Points d’occupation des récepteurs D2 perdus à chaque palier"), { isTextBox: true, lang: "fr-FR", x: X, y: 1.75, w: 7.6, h: 0.35, margin: 0, fontSize: 16, bold: true, color: C.text1, objectName: nm("titre-graphique") });
  s.addChart(pres.charts.BAR, [
    { name: fr("10 % de la dose de départ"), labels: cats, values: lin },
    { name: fr("Un quart de la dose en cours"), labels: cats, values: prop }
  ], {
    x: X, y: 2.1, w: 7.6, h: 4.6, barDir: "col", barGrouping: "clustered", barGapWidthPct: 55,
    chartColors: ["B85C24", THEME.colors.accent1],
    showLegend: true, legendPos: "t", legendFontSize: 15, legendFontFace: "+mn-lt", legendColor: THEME.colors.dk1,
    catAxisLabelFontSize: 14, valAxisLabelFontSize: 14, catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt",
    catAxisLabelColor: THEME.colors.dk2, valAxisLabelColor: THEME.colors.dk2,
    showCatAxisTitle: true, catAxisTitle: fr("palier"), catAxisTitleFontSize: 14, catAxisTitleColor: THEME.colors.dk2, catAxisTitleFontFace: "+mn-lt",
    valAxisMaxVal: 30, valAxisMajorUnit: 10, valGridLine: { color: "D5DBE6", size: 0.75 }, catGridLine: { style: "none" },
    showValue: false, objectName: nm("graphique")
  });
  text(s, "−29 points", { x: 8.85, y: 1.95, w: 3.9, h: 0.75, fontFace: THEME.headFontFace, fontSize: 36, bold: true, color: "B85C24" });
  text(s, "au dernier palier, en retirant chaque fois 10 % de la dose de départ", { x: 8.85, y: 2.72, w: 3.9, h: 0.85, fontSize: 16 });
  text(s, "5 à 7 points", { x: 8.85, y: 3.85, w: 3.9, h: 0.75, fontFace: THEME.headFontFace, fontSize: 36, bold: true, color: C.accent1 });
  text(s, "à chaque palier, en retirant un quart de la dose en cours", { x: 8.85, y: 4.62, w: 3.9, h: 0.85, fontSize: 16 });
  text(s, "Plusieurs mois entre deux paliers ; un médicament à la fois.", { x: 8.85, y: 5.75, w: 3.9, h: 0.8, fontSize: 16, italic: true, color: C.text2 });
  foot(s, "Note. Calcul théorique d’après Horowitz et al. (2021). Sigles : D2, récepteur dopaminergique de type 2.");
}
{
  const s = content("Chapitre 4. Le traitement", "Les essais de réduction des antipsychotiques donnent des résultats contrastés", "Présenter honnêtement les quatre résultats. Après un premier épisode : Wunderink, rétablissement à 7 ans de 40 % contre 18 % ; HAMLETT (347 personnes), plus de rechutes et une qualité de vie plus basse la première année, mais un meilleur fonctionnement aux années 3 et 4, avec des doses comparables entre les groupes dès la deuxième année ; trois suicides dans le groupe réduction contre un. Psychoses récurrentes : RADAR, pas de gain de fonctionnement, rechutes sévères 25 % contre 13 %. Méta-analyse multi-épisodes : rechute plus 44 % sous la dose standard. Conclusion : réduire n’est ni interdit ni anodin ; c’est un choix éclairé, avec un filet de sécurité.");
  grid(s, {
    head: ["Étude", "Personnes", "Ce qui a été observé"],
    colW: [3.3, 3.4, 5.1],
    rows: [
      ["Wunderink et al., 2013", "Premier épisode, suivi 7 ans", "Plus de rechutes au début ; rétablissement 40 % contre 18 %"],
      ["Sommer et al., 2026 (HAMLETT)", "Premier épisode, 347 personnes, 4 ans", "Plus de rechutes la 1re année ; meilleur fonctionnement aux années 3 et 4"],
      ["Moncrieff et al., 2023 (RADAR)", "Psychoses récurrentes, 253 personnes", "Pas de gain de fonctionnement ; rechutes sévères 25 % contre 13 %"],
      ["Højlund et al., 2021", "Multi-épisodes, 22 études", "Sous la dose standard : rechutes + 44 %"]
    ],
    rowH: [0.55, 0.85, 0.85, 0.85, 0.85]
  });
}
{
  const s = content("Chapitre 4. Le traitement", "Réduire les benzodiazépines et les correcteurs anticholinergiques", "Benzodiazépines : réévaluer la prescription à chaque consultation ; ne jamais arrêter brutalement ; réduire progressivement, au rythme choisi par la personne, souvent sur plusieurs mois ; en cas de signes de sevrage, ralentir ou revenir au palier précédent ; réduire sans viser l’arrêt est aussi une option (NICE, 2022). Correcteurs : leur bénéfice au long cours est discutable (Desmarais et al., 2012) ; une réduction progressive, sur quatre semaines dans une étude, a permis l’arrêt chez la plupart des personnes, sans retour notable des effets moteurs, avec une meilleure cognition (Ogino et al., 2011 ; Desmarais et al., 2014).");
  card(s, { x: X, y: 1.9, w: 5.8, h: 4.3, tone: "yellow", title: "Benzodiazépines et hypnotiques", titleSize: 21, bodySize: 19, body: [
    "Réévaluer la prescription avec la personne, à chaque consultation.",
    "Réduire progressivement, à son rythme : souvent sur plusieurs mois.",
    "Signes de sevrage : ralentir ou revenir au palier précédent.",
    "Réduire sans viser l’arrêt est aussi une option (NICE, 2022)."
  ] });
  card(s, { x: X + 6.0, y: 1.9, w: 5.8, h: 4.3, tone: "violet", title: "Correcteurs anticholinergiques", titleSize: 21, bodySize: 19, body: [
    "Souvent poursuivis des années sans réévaluation.",
    "Réduction sur quelques semaines, s’il n’y a plus d’effets moteurs à corriger.",
    "Arrêt possible chez la plupart, avec une meilleure attention et une meilleure vitesse (Ogino et al., 2011 ; Desmarais et al., 2014)."
  ] });
}
{
  const s = content("Chapitre 4. Le traitement", "Une réduction de traitement mobilise toute l’équipe", "Pour des soignants de toutes professions : chacun contribue. Insister sur les signes : le sevrage apparaît dans les jours qui suivent une baisse et s’atténue en quelques semaines ; les rechutes se regroupent plutôt dans les mois qui suivent (Horowitz et al., 2021). La décision et le plan écrit se font avec la personne et le médecin. Là où les psychiatres sont peu nombreux, le guide d’intervention mhGAP de l’OMS, disponible en français, aide les médecins et les soignants non spécialistes à prendre en charge les psychoses (OMS, 2016).");
  grid(s, {
    head: ["Qui", "Ce qu’il ou elle peut faire"],
    rows: [
      ["La personne", "Dire ce qu’elle ressent et souhaite ; tenir un journal des signes ; choisir le rythme"],
      ["Infirmier, infirmière", "Repérer somnolence, effets moteurs, signes précoces ; accompagner le calendrier"],
      ["Psychologue, neuropsychologue", "Évaluer la cognition avant et après la modification"],
      ["Pharmacien", "Calculer la charge anticholinergique ; proposer une forme buvable"],
      ["Psychiatre, médecin", "Proposer les options, prescrire, écrire le plan avec la personne"],
      ["Pair-aidant, proches", "Partager une expérience ; connaître les signes d’alerte (avec accord)"]
    ],
    rowH: 0.66
  });
}
{
  const s = content("Partie I. Cas fil rouge", "Mme L., trois mois plus tard", "Cas fictif. Ce que l’équipe a proposé, avec elle : un médicament à la fois, en commençant par le correcteur, la charge la plus facile à alléger et la plus liée à sa plainte. Le correcteur a été arrêté en six semaines, sans retour des raideurs. La benzodiazépine du soir est réduite d’un quart toutes les trois semaines, avec un agenda du sommeil. L’antipsychotique sera rediscuté plus tard, si elle le souhaite. Comparer avec les propositions faites par la salle au début de la partie.");
  const steps = [
    { tone: "green", t: "Décidé ensemble", b: "Un médicament à la fois, un plan écrit, ses signes d’alerte, un filet de sécurité." },
    { tone: "violet", t: "Correcteur", b: "Arrêté en six semaines, sans retour des raideurs." },
    { tone: "yellow", t: "Benzodiazépine du soir", b: "Un quart de moins toutes les trois semaines, avec un agenda du sommeil." },
    { tone: "blue", t: "Suite du parcours", b: "Bilan cognitif, puis remédiation cognitive : partie II." }
  ];
  steps.forEach((st, i) => card(s, { x: X + i * 2.98, y: 2.0, w: 2.8, h: 3.6, tone: st.tone, title: st.t, body: st.b, titleSize: 20, bodySize: 18, strong: i === 3 }));
  text(s, "« Je suis plus réveillée le matin. »", { x: X, y: 5.9, w: W, h: 0.55, fontFace: THEME.headFontFace, fontSize: 22, italic: true, color: C.accent3 });
}
{
  const s = content("Partie I", "À retenir de la première partie", "Faire reformuler par un participant avant d’afficher. Ces trois idées reviennent dans le quiz.");
  [
    ["Les outils ne sont que des outils", "La posture orientée rétablissement décide de leur utilité."],
    ["On part du projet de la personne", "On décide avec elle, on réévalue avec elle."],
    ["Le traitement se décide aussi ensemble", "Dose minimale efficace ; réduction proportionnelle, lente, un médicament à la fois."]
  ].forEach((r, i) => card(s, { x: X, y: 1.9 + i * 1.5, w: W, h: 1.32, tone: ["blue", "green", "yellow"][i], title: r[0], body: r[1], titleSize: 21, bodySize: 17 }));
}
const QUIZ1 = [
  { q: "Ce qui a d’abord permis à beaucoup de personnes de sortir de l’hôpital :", o: ["La construction de nouveaux asiles", "Les premiers antipsychotiques", "Les comas insuliniques"], a: 1, why: "À partir de 1952, les antipsychotiques rendent les sorties possibles ; les soins de proximité se développent ensuite." },
  { q: "Le rétablissement personnel désigne :", o: ["Une vie choisie et porteuse de sens, même avec des symptômes", "L’absence de symptômes pendant deux ans", "Le retour au niveau de fonctionnement d’avant le premier épisode"], a: 0, why: "Il se distingue du rétablissement clinique, défini de l’extérieur par des critères." },
  { q: "Dans la décision partagée, le professionnel :", o: ["Choisit seul l’option la mieux étayée par les études", "Laisse la personne choisir seule", "Informe, explore les préférences, décide avec elle"], a: 2, why: "Présenter les options, explorer les préférences, décider ensemble (Elwyn et al., 2012)." },
  { q: "Un objectif bien formulé pour un PSI :", o: ["« Améliorer l’autonomie »", "« Réduire l’isolement social »", "« Faire mes courses seule chaque semaine d’ici deux mois »"], a: 2, why: "Choisi par la personne, concret, observable, daté." },
  { q: "On choisit un outil de réhabilitation à partir :", o: ["D’un besoin exprimé dans le plan de suivi", "Du diagnostic posé à l’admission", "Des places disponibles dans les groupes du service"], a: 0, why: "Un outil se choisit à partir d’un besoin, jamais l’inverse." },
  { q: "Quelle charge pèse le plus directement sur la mémoire ?", o: ["Une supplémentation en vitamine D", "Un correcteur anticholinergique", "Des séances d’activité physique adaptée"], a: 1, why: "Charge anticholinergique et cognition plus basse dans tous les domaines (Joshi et al., 2021)." },
  { q: "Principe hyperbolique : à chaque palier, on retire…", o: ["Un quart de la dose en cours", "La même quantité en milligrammes", "La moitié de la dose de départ, chaque semaine"], a: 0, why: "Les marches deviennent de plus en plus petites (Horowitz et al., 2021)." },
  { q: "Dans l’essai RADAR, la réduction progressive a entraîné :", o: ["Un meilleur fonctionnement social", "Autant de rechutes qu’avec le maintien, avec moins d’effets indésirables", "Plus de rechutes sévères, sans gain de fonctionnement"], a: 2, why: "Rechutes sévères 25 % contre 13 % (Moncrieff et al., 2023)." }
];
quizSlides("Partie I. Quiz", QUIZ1, "Quiz formatif, sans nom ni note. Laisser répondre seul, puis comparer avec le voisin.", "Corriger en expliquant chaque réponse ; revenir au chapitre concerné si la salle hésite.");
{
  const s = content("Partie I. Clôture", "Synthèse de la première partie", "Clôture de la partie I. Devoir utile : choisir une personne que vous accompagnez, relever ses médicaments sédatifs ou anticholinergiques, et préparer une question à lui poser sur ce qu’ils lui apportent et lui coûtent.");
  drawPlan(s, null, { y0: 1.8, compact: true, done: 4 });
  card(s, { x: X, y: 6.15, w: W, h: 0.75, tone: "yellow", body: "Travail personnel : pour une personne que vous accompagnez, relevez ses médicaments sédatifs ou anticholinergiques et préparez une question sur ce qu’ils lui apportent et lui coûtent.", bodySize: 15 });
}

/* ================================================================= PARTIE II */
sect("Partie II. Remédiation cognitive");
divider("Partie II", "La remédiation cognitive", "Annoncer la partie II : le lien entre cognition et fonctionnement, les principes de la remédiation, ses indications, son évaluation et ce qu’elle apporte.");
const VF2 = [
  { q: "La remédiation cognitive consiste surtout à faire des exercices sur ordinateur, seul.", v: false, why: "Un thérapeute formé et actif, des stratégies et un travail de transfert font partie de la méthode." },
  { q: "L’effet sur la vie quotidienne est plus grand si la remédiation est intégrée à la réhabilitation.", v: true, why: "C’est l’un des modérateurs retrouvés par Vita et al. (2021)." },
  { q: "Une remédiation cognitive se propose seulement une fois tous les symptômes disparus.", v: false, why: "Des symptômes marqués n’empêchent pas d’en bénéficier (Vita et al., 2021) ; on la propose une fois stabilisé." },
  { q: "L’ERF-CS explore les répercussions des troubles de la cognition sociale au quotidien.", v: true, why: "14 questions, 4 domaines, cotées en fréquence et en pénibilité (Peyroux et Gaudelus)." }
];
vfQuestions("Partie II", VF2, "Même déroulé : seul, voisin, main levée, sans donner la réponse.");
vfAnswers("Partie II", VF2, "Commenter chaque réponse ; l’affirmation 4 sera reprise au chapitre 8.");
{
  const s = content("Partie II. Cas fil rouge", "Le bilan de Mme L. montre un raisonnement préservé et une lenteur qui la gêne au quotidien", "Cas fictif. Lire le bilan comme on le restitue : d’abord les ressources, puis les difficultés, puis ce qu’elle en dit. Question à la salle : la remédiation cognitive est-elle indiquée ? Pour quels objectifs ? Garder les réponses : on les comparera après le chapitre 8.");
  card(s, { x: X, y: 1.9, w: 3.8, h: 3.3, tone: "green", title: "Ses ressources", titleSize: 20, bodySize: 17, body: [
    "Raisonnement préservé",
    "Expérience d’aide-soignante",
    "Un projet qui la motive"
  ] });
  card(s, { x: X + 4.0, y: 1.9, w: 3.8, h: 3.3, tone: "violet", title: "Ses difficultés", titleSize: 20, bodySize: 17, body: [
    "Vitesse de traitement ralentie",
    "Attention et mémoire de travail fragiles",
    "Reconnaître la peur et la colère sur les visages"
  ] });
  card(s, { x: X + 8.0, y: 1.9, w: 3.8, h: 3.3, tone: "yellow", title: "Au quotidien", titleSize: 20, bodySize: 17, body: [
    "Oublie environ un rendez-vous sur trois.",
    "« Au travail, j’avais peur de ne pas tenir le rythme. »"
  ] });
  card(s, { x: X, y: 5.4, w: W, h: 1.05, tone: "blue", title: "Question pour la salle", titleSize: 18, bodySize: 18, body: "Une remédiation cognitive est-elle indiquée ? Pour quels objectifs ?" });
}
{
  const s = content("Partie II", "Objectifs de la deuxième partie", "Les trois objectifs de la partie II.");
  [
    "Expliquer pourquoi la cognition compte et comment agit la remédiation",
    "Poser une indication et choisir un programme avec la personne",
    "Évaluer avec l’ERF et l’ERF-CS, puis fixer des objectifs avec la personne"
  ].forEach((o, i) => {
    text(s, String(i + 1), { x: X, y: 2.0 + i * 1.35, w: 0.8, h: 0.9, fontFace: THEME.headFontFace, fontSize: 40, bold: true, color: C.accent1 });
    text(s, o, { x: X + 1.0, y: 2.15 + i * 1.35, w: 10.6, h: 0.9, fontSize: 21 });
  });
  foot(s, "Sigles : ERF, évaluation des répercussions fonctionnelles ; ERF-CS, échelle de répercussion fonctionnelle des troubles de la cognition sociale.");
}

/* ---------------- chapitre 5 */
planSlide(5, "Partie II", "Chapitre 5. La cognition et le fonctionnement", "Ouverture du chapitre 5.");
{
  const s = content("Chapitre 5. La cognition", "La cognition prédit le fonctionnement mieux que les symptômes positifs", "La cognition regroupe la neurocognition (attention, mémoire, fonctions exécutives, vitesse), la cognition sociale (émotions, théorie de l’esprit, attributions) et la métacognition. Dès 1996, Green montre que les troubles neurocognitifs expliquent une part importante des difficultés fonctionnelles, davantage que les symptômes positifs ; une méta-analyse confirme les liens de la neurocognition et de la cognition sociale avec le fonctionnement (Fett et al., 2011). Les antipsychotiques améliorent peu la cognition.");
  const B = [
    { x: 0, t: "Neurocognition", b: "attention, mémoire, vitesse, fonctions exécutives", tone: "blue" },
    { x: 4.0, t: "Cognition sociale", b: "émotions, intentions d’autrui, attributions", tone: "red" },
    { x: 8.0, t: "Fonctionnement", b: "travail, autonomie, relations", tone: "green" }
  ];
  B.forEach((b) => card(s, { x: X + b.x, y: 2.2, w: 3.6, h: 1.7, tone: b.tone, title: b.t, body: b.b, titleSize: 20, bodySize: 18, align: "center", strong: b.t === "Fonctionnement" }));
  [[3.6, 4.0], [7.6, 8.0]].forEach(([a, b]) => s.addShape(pres.shapes.LINE, { x: X + a + 0.05, y: 3.05, w: b - a - 0.1, h: 0, line: { color: C.text1, width: 2, endArrowType: "triangle" }, objectName: nm("fleche") }));
  text(s, "La neurocognition agit aussi directement sur le fonctionnement ; la motivation et l’environnement modulent ces liens.", { x: X, y: 4.15, w: W, h: 0.5, fontSize: 15, italic: true, color: C.text2, align: "center" });
  card(s, { x: X, y: 4.95, w: W, h: 1.35, tone: "yellow", title: "Conséquence", body: "Améliorer la cognition, développer des stratégies et organiser leur transfert est l’un des leviers les plus directs vers les objectifs de vie.", titleSize: 17, bodySize: 17 });
  foot(s, "Note. D’après Green (1996) et Fett et al. (2011).");
}
{
  const s = content("Chapitre 5. La cognition", "Prendre le bus pour un rendez-vous sollicite presque toutes les fonctions cognitives", "Parcourir le tableau ligne par ligne. Demander ensuite à la salle de citer une tâche de Mme L. qui mobilise la vitesse et l’attention : suivre le rythme au travail, ne pas oublier un rendez-vous. La plainte ne suffit pas : il faut une évaluation objective et fonctionnelle. Le site du module propose une vidéo qui déroule l’exemple pas à pas.");
  grid(s, {
    head: ["Ce que fait la personne", "Fonction sollicitée"],
    colW: [6.6, 5.2],
    size: 18,
    boldFirst: false,
    rows: [
      ["Penser au rendez-vous de jeudi, 14 h", "Mémoire épisodique"],
      ["Préparer le trajet et l’heure de départ", "Fonctions exécutives : planifier"],
      ["Retenir « ligne 12 » jusqu’à l’arrêt", "Mémoire de travail"],
      ["Repérer son bus dans le bruit et la foule", "Attention, vitesse de traitement"],
      ["Le bus ne passe pas : changer de plan", "Flexibilité"],
      ["Demander son chemin", "Cognition sociale"]
    ],
    rowH: 0.66
  });
}

/* ---------------- chapitre 6 */
planSlide(6, "Partie II", "Chapitre 6. Les principes de la remédiation", "Fin du chapitre 5, ouverture du chapitre 6.");
{
  const s = content("Chapitre 6. Principes", "La remédiation peut restaurer, compenser ou aménager", "On restaure en entraînant la fonction ; on compense en contournant la difficulté par des stratégies et des aides externes ; on aménage l’environnement. La plupart des programmes combinent les trois. Exemple pour Mme L. : entraîner la vitesse, utiliser un agenda avec alarmes, poser ses clés au même endroit.");
  const A = [
    { t: "Restaurer", b: "Entraîner la fonction, développer des stratégies internes.", e: "Exemple : regrouper une liste de courses par catégories pour mieux la retenir.", tone: "green" },
    { t: "Compenser", b: "S’appuyer sur des aides externes et sur les fonctions préservées.", e: "Exemple : agenda, alarmes, photos, listes.", tone: "blue" },
    { t: "Aménager", b: "Réduire la charge cognitive de l’environnement.", e: "Exemple : poser ses clés toujours au même endroit.", tone: "violet" }
  ];
  A.forEach((a, i) => note(s, { x: X + i * 4.0, y: 1.95, w: 3.8, h: 3.9, tone: a.tone, title: a.t, paras: [a.b, { text: a.e, italic: true }], titleSize: 23, bodySize: 18 }));
  text(s, "Les trois approches se combinent souvent.", { x: X, y: 6.1, w: W, h: 0.45, fontSize: 17, italic: true, color: C.text2 });
}
{
  const s = content("Chapitre 6. Principes", "Quatre ingrédients conditionnent l’efficacité de la remédiation", "Les quatre ingrédients consensuels : un thérapeute formé et actif, des exercices répétés et gradués, le développement de stratégies, des procédures de transfert vers la vie quotidienne (Bowie et al., 2020). Techniques clés : apprentissage sans erreur, étayage puis estompage des aides, verbalisation, questionnement métacognitif. La motivation est un ingrédient à part entière (Medalia et Saperstein, 2011). Le transfert proche porte sur d’autres tâches cognitives ; le transfert lointain, sur la vie quotidienne : c’est lui qui compte, et il se prépare dès le premier jour.");
  const I = [
    { t: "Un thérapeute", b: "formé, actif, qui questionne", tone: "blue" },
    { t: "Des exercices", b: "répétés, gradués", tone: "yellow" },
    { t: "Des stratégies", b: "explicites, réutilisables", tone: "red" },
    { t: "Le transfert", b: "vers la vie réelle", tone: "green" }
  ];
  I.forEach((it, i) => card(s, { x: X + i * 2.98, y: 1.9, w: 2.8, h: 1.55, tone: it.tone, title: it.t, body: it.b, titleSize: 20, bodySize: 17, align: "center", strong: i === 3 }));
  const T = [
    { x: 0.95, t: "Exercice en séance", tone: "ink" },
    { x: 5.52, t: "Autres tâches cognitives", tone: "ink" },
    { x: 10.08, t: "Vie quotidienne", tone: "green", strong: true }
  ];
  T.forEach((b) => note(s, { x: b.x, y: 4.05, w: 2.67, h: 0.95, tone: b.tone, strong: b.strong, title: b.t, titleSize: 17, align: "center" }));
  seg(s, 3.65, 4.52, 5.49, 4.52, { arrow: true, color: C.text1 });
  seg(s, 8.22, 4.52, 10.05, 4.52, { arrow: true, color: C.text1 });
  text(s, "transfert proche", { x: 3.62, y: 4.12, w: 1.9, h: 0.32, fontSize: 15, bold: true, color: C.text2, align: "center" });
  text(s, "transfert lointain", { x: 8.19, y: 4.12, w: 1.9, h: 0.32, fontSize: 15, bold: true, color: C.accent4, align: "center" });
  note(s, { x: X, y: 5.3, w: W, h: 1.3, tone: "ink", title: "Il se prépare dès le premier jour", paras: ["Objectifs fonctionnels, stratégies explicites, tâches à domicile, lien avec l’équipe et les proches."], titleSize: 18, bodySize: 17 });
  foot(s, "Note. D’après Bowie et al. (2020) et Medalia et Saperstein (2011).");
}

/* ---------------- chapitre 7 */
planSlide(7, "Partie II", "Chapitre 7. Les indications et les programmes", "Fin du chapitre 6, ouverture du chapitre 7.");
{
  const s = content("Chapitre 7. Indications", "La remédiation est indiquée lorsqu’un objectif de vie se heurte à une difficulté cognitive", "L’indication part d’une plainte, d’une observation ou d’un objectif du PSI qui bute sur une difficulté cognitive objectivée. On la propose en période stabilisée, après avoir allégé ce qui pèse sur la cognition (chapitre 4) (Franck, 2023). Ni un faible niveau d’études ni des symptômes marqués n’empêchent d’en bénéficier (Vita et al., 2021). Les recommandations européennes la recommandent pour les personnes ayant des troubles cognitifs (Vita et al., 2022).");
  card(s, { x: X, y: 1.9, w: 5.8, h: 4.35, tone: "green", title: "Ce qui va dans le sens d’une indication", titleSize: 21, bodySize: 19, body: [
    "Un objectif de vie qui bute sur la cognition",
    "Des troubles objectivés au bilan, qui retentissent au quotidien",
    "Une période stabilisée, un traitement allégé si possible",
    "L’envie de la personne, et un projet à servir"
  ] });
  card(s, { x: X + 6.0, y: 1.9, w: 5.8, h: 4.35, tone: "red", title: "Ce qui invite à différer ou à adapter", titleSize: 21, bodySize: 19, body: [
    "Une crise en cours",
    "Une plainte sans retentissement ni objectif",
    "Une charge médicamenteuse sédative non discutée",
    "Faible niveau d’études, symptômes marqués : pas une contre-indication"
  ] });
  foot(s, "Note. D’après Franck (2023), Vita et al. (2021, 2022). Sigles : PSI, plan de suivi individualisé.");
}
{
  const s = content("Chapitre 7. Programmes", "Le choix du programme dépend de la cible et des préférences de la personne", "Neurocognition : CRT, RECOS, CIRCuiTS, Cognitus et Moi chez l’enfant, en individuel ; NEAR en groupe. Cognition sociale : Gaïa, RC2S en individuel ; ToMRemed, SCIT en groupe. Biais de raisonnement : MCT, en groupe. Approche intégrative : IPT, en groupe, qui couvre neurocognition et cognition sociale. Aucun programme n’est « le meilleur » : RECOS et CRT ont une efficacité globalement comparable. On choisit à partir des fonctions altérées qui retentissent au quotidien, des objectifs et des préférences de la personne, puis selon les ressources disponibles. Pour Mme L. : RECOS (vitesse, attention) et un programme sur la reconnaissance des émotions, à discuter avec elle.");
  grid(s, {
    head: ["Cible", "En individuel", "En groupe"],
    colW: [3.3, 4.6, 3.9],
    size: 18,
    boldFirst: true,
    rows: [
      ["Neurocognition", "CRT, RECOS, CIRCuiTS ; Cognitus & Moi (enfants)", "NEAR ; IPT"],
      ["Cognition sociale", "Gaïa, RC2S", "ToMRemed, SCIT ; IPT"],
      ["Biais de raisonnement", "", "MCT"]
    ],
    rowH: [0.55, 0.95, 0.95, 0.8]
  });
  note(s, { x: X, y: 5.35, w: W, h: 1.2, tone: "yellow", paras: ["Aucun programme n’est « le meilleur » : on choisit selon les difficultés qui retentissent au quotidien, les objectifs et les préférences de la personne, puis selon les ressources disponibles. Certains sont gratuits et traduits dans de nombreuses langues, comme le MCT."], bodySize: 17 });
  foot(s, "Sigles : CRT, Cognitive Remediation Therapy ; RECOS, remédiation cognitive pour la schizophrénie ; MCT, entraînement métacognitif ; IPT, thérapie psychologique intégrée.");
}

/* ---------------- chapitre 8 */
planSlide(8, "Partie II", "Chapitre 8. Les étapes et l’évaluation", "Fin du chapitre 7, ouverture du chapitre 8.");
{
  const s = content("Chapitre 8. Étapes", "Une remédiation cognitive se déroule en dix étapes", "Parcourir les dix étapes : indication ; information et psychoéducation sur la cognition ; évaluation ; restitution et deux ou trois objectifs avec ses mots ; choix du programme et du cadre ; séances ; transfert ; point intermédiaire ; réévaluation avec les mêmes outils ; compte rendu et mise à jour du PSI. La remédiation part d’un objectif et y revient.");
  const E = ["Indication", "Information", "Évaluation", "Restitution et objectifs", "Programme et cadre", "Séances", "Transfert", "Point intermédiaire", "Réévaluation", "Compte rendu, suite du PSI"];
  const tone = (i) => (i === 2 || i === 8 ? "violet" : i === 6 ? "green" : i === 3 ? "red" : "blue");
  E.forEach((e, i) => {
    const row = Math.floor(i / 5);
    const col = i % 5;
    const cx = X + 1.18 + col * 2.36;
    const cy = 2.5 + row * 2.35;
    if (col < 4) seg(s, cx + 0.44, cy, cx + 2.36 - 0.44, cy, { arrow: true, color: C.text2, width: 2 });
    disc(s, { cx, cy, r: 0.4, tone: tone(i), label: String(i + 1), size: 20 });
    text(s, e, { x: cx - 1.15, y: cy + 0.52, w: 2.3, h: 0.85, fontSize: 17, align: "center" });
  });
  foot(s, "Sigles : PSI, plan de suivi individualisé.");
}
{
  const s = content("Chapitre 8. Évaluation", "L’évaluation porte sur trois niveaux complémentaires", "Trois niveaux : les performances au bilan neuropsychologique, en période stabilisée, lues comme un profil de forces et de faiblesses (par exemple vitesse, attention, mémoire, fonctions exécutives, reconnaissance des émotions, théorie de l’esprit) ; les répercussions au quotidien avec l’ERF, l’ERF-CS et des mises en situation ; le vécu de la personne, sa plainte, ses priorités, sa motivation. On termine toujours par des objectifs formulés avec elle, et l’on refait les mêmes évaluations après le programme.");
  const N = [
    { t: "Performance", q: "Que réussit-elle en test, par rapport à une population de référence ?", o: "bilan neuropsychologique", tone: "violet" },
    { t: "Répercussions", q: "Comment les difficultés se voient-elles au quotidien ?", o: "ERF, ERF-CS, mises en situation", tone: "yellow" },
    { t: "Vécu", q: "Qu’est-ce qui la gêne, que veut-elle changer ?", o: "entretien, plainte, priorités", tone: "red" }
  ];
  N.forEach((n, i) => {
    note(s, { x: X + i * 4.0, y: 1.9, w: 3.8, h: 2.75, tone: n.tone, title: n.t, paras: [n.q, { text: n.o, italic: true, muted: true }], titleSize: 21, bodySize: 17 });
    seg(s, X + i * 4.0 + 1.9, 4.68, 6.67 + (i - 1) * 1.2, 5.2, { arrow: true, color: C.text1 });
  });
  note(s, { x: 3.67, y: 5.25, w: 6.0, h: 1.15, tone: "green", strong: true, title: "Objectifs de remédiation", paras: ["formulés avec la personne"], titleSize: 20, bodySize: 17, align: "center" });
  foot(s, "Sigles : ERF, évaluation des répercussions fonctionnelles ; ERF-CS, échelle de répercussion fonctionnelle des troubles de la cognition sociale.");
}
{
  const s = content("Chapitre 8. Évaluation", "Le recueil des plaintes s’appuie sur des situations concrètes", "Questions utiles à toutes les professions, en entretien. Partir d’exemples concrets plutôt que de termes techniques : « Arrivez-vous à suivre une conversation à plusieurs ? », « Vous arrive-t-il d’oublier un rendez-vous ? ». Pour chaque difficulté : depuis quand, à quelle fréquence, comment elle évolue, ce qu’elle empêche. La plainte oriente l’évaluation mais ne suffit pas : elle se complète par les échelles de répercussions et le bilan.");
  const D = [
    { t: "Attention", b: "suivre le fil d’une conversation, rester concentré en réunion", tone: "blue" },
    { t: "Fonctions exécutives", b: "décider, organiser ses journées, s’adapter à l’imprévu", tone: "violet" },
    { t: "Mémoire", b: "oublis récents ou anciens, retenir plusieurs informations, se repérer dans le temps", tone: "yellow" },
    { t: "Émotions", b: "gérer la colère, la tristesse, l’anxiété, le stress", tone: "red" },
    { t: "Autonomie", b: "médicaments, repas, courses, ménage, argent, transports", tone: "green" },
    { t: "Relations", b: "converser, gérer un conflit, garder des liens, obtenir et garder un emploi", tone: "slate" }
  ];
  D.forEach((d, i) => note(s, { x: X + (i % 3) * 4.0, y: 1.85 + Math.floor(i / 3) * 2.1, w: 3.8, h: 1.9, tone: d.tone, title: d.t, paras: [d.b], titleSize: 19, bodySize: 16 }));
  text(s, "Pour chaque plainte : depuis quand ? À quelle fréquence ? Comment évolue-t-elle ?", { x: X, y: 6.12, w: W, h: 0.45, fontSize: 17, italic: true, color: C.text2 });
}
{
  const s = content("Chapitre 8. Évaluation", "L’ERF et l’ERF-CS évaluent les répercussions au quotidien", "ERF (Vianin, 2017) : entretien semi-structuré sur le dernier mois, six domaines qui correspondent aux modules de RECOS ; la cotation s’appuie sur les réponses et sur l’observation ; il se conclut par la question décisive des priorités. ERF-CS (Peyroux et Gaudelus) : 14 questions, quatre domaines ; pour chaque réponse positive, demander des exemples concrets, puis coter la fréquence et la pénibilité de 1 à 5. L’ERF-CS est disponible sur le site du centre ressource.");
  card(s, { x: X, y: 1.85, w: 5.8, h: 4.45, tone: "blue", title: "ERF : la neurocognition au quotidien", titleSize: 20, bodySize: 18, body: [
    "Entretien semi-structuré, sur le dernier mois.",
    "Six domaines : mémoire verbale, mémoire visuo-spatiale, raisonnement, attention, fonctions exécutives, vitesse.",
    "Domaines des modules de RECOS : guide le choix des modules.",
    "Question finale : que voulez-vous travailler en priorité ?"
  ] });
  card(s, { x: X + 6.0, y: 1.85, w: 5.8, h: 4.45, tone: "red", title: "ERF-CS : la cognition sociale au quotidien", titleSize: 20, bodySize: 18, body: [
    "14 questions, quatre domaines : émotions (1 à 4), théorie de l’esprit (5 à 8), style attributionnel (9 à 11), perception sociale (12 à 14).",
    "Pour chaque réponse positive : des exemples concrets.",
    "Fréquence et pénibilité cotées de 1 à 5."
  ] });
  foot(s, "Note. D’après Vianin (2017) et Peyroux et Gaudelus. Sigles : ERF, ERF-CS, RECOS (voir diapositives précédentes).");
}
{
  const s = content("Partie II. Mise en pratique", "Formuler avec Mme L. un objectif concret", "Activité en amphithéâtre : une minute seul, deux minutes avec le voisin, réponses à main levée. Exemple de reformulation : « Dans le bus, je voudrais pouvoir rester jusqu’à mon arrêt sans descendre avant, d’ici deux mois. » Rappeler les critères : choisi, concret, observable, daté.");
  card(s, { x: X, y: 1.9, w: W, h: 1.7, tone: "red", title: "Question 9 (style attributionnel), réponse de Mme L.", titleSize: 20, bodySize: 19, body: "« Dans le bus, j’ai l’impression que les gens m’en veulent ; alors je descends avant mon arrêt. »" });
  card(s, { x: X, y: 3.85, w: W, h: 1.6, tone: "blue", title: "Consigne", titleSize: 20, bodySize: 18, body: "Formulez avec ses mots un objectif choisi, concret, observable et daté." });
  text(s, "Réflexion individuelle, puis avec votre voisin ; mise en commun à main levée.", { x: X, y: 5.75, w: W, h: 0.5, fontSize: 17, italic: true, color: C.text2 });
}
{
  const s = content("Partie II. Cas fil rouge", "Pour Mme L., l’indication repose sur son projet professionnel", "Cas fictif. Grille ligne par ligne : enseignant, voisin, salle. Réponses possibles : va dans ce sens, un objectif d’emploi qui bute sur la lenteur, un traitement allégé, un raisonnement préservé ; va contre, rien de rédhibitoire ; attendu mais absent, l’ERF et l’ERF-CS, la mesure de sa motivation, l’articulation avec l’emploi accompagné.");
  grid(s, {
    head: ["Remplie par", "Va dans ce sens", "Va contre", "Attendu mais absent"],
    rows: [
      ["L’enseignant", "Un objectif d’emploi qui bute sur la lenteur et l’attention", "", "L’ERF et l’ERF-CS, avec ses priorités"],
      ["Vous et votre voisin", "", "", ""],
      ["La salle", "", "", ""]
    ],
    y: 1.9,
    rowH: [0.55, 1.35, 1.35, 1.35]
  });
}

/* ---------------- chapitre 9 */
planSlide(9, "Partie II", "Chapitre 9. Efficacité et limites", "Fin du chapitre 8, ouverture du chapitre 9.");
{
  const s = content("Chapitre 9. Efficacité", "La remédiation améliore la cognition et le fonctionnement, avec des effets modestes et durables", "Quatre méta-analyses concordent : effets petits à moyens sur la cognition (d de 0,19 à 0,45) et sur le fonctionnement (d de 0,21 à 0,42), durables (McGurk et al., 2007 ; Wykes et al., 2011 ; Vita et al., 2021 ; Lejeune et al., 2021). L’effet sur le fonctionnement est plus fort quand la remédiation est intégrée à la réhabilitation, fondée sur les stratégies, avec un thérapeute actif et formé (Vita et al., 2021). Repère : d = 0,2 correspond à un petit effet, d = 0,5 à un effet moyen.");
  grid(s, {
    head: ["Méta-analyse", "Cognition", "Fonctionnement"],
    x: X, w: 7.3, colW: [2.75, 2.15, 2.4],
    size: 17,
    boldFirst: false,
    rows: [
      ["McGurk et al., 2007", "d = 0,41", "d = 0,36"],
      ["Wykes et al., 2011", "d = 0,45", "d = 0,42"],
      ["Vita et al., 2021", "d = 0,29", "d = 0,22"],
      ["Lejeune et al., 2021", "d = 0,19 à 0,33", "d = 0,21"]
    ],
    rowH: 0.7
  });
  text(s, "Repère : d = 0,2, petit effet ; d = 0,5, effet moyen.", { x: X, y: 5.65, w: 7.2, h: 0.45, fontSize: 16, italic: true, color: C.text2 });
  card(s, { x: X + 7.5, y: 1.85, w: 4.3, h: 4.4, tone: "green", title: "Ce qui augmente l’effet", titleSize: 20, bodySize: 18, body: [
    "Intégrée à la réhabilitation",
    "Développement de stratégies",
    "Thérapeute formé et actif",
    "Travail de transfert"
  ] });
  foot(s, "Note. D’après McGurk et al. (2007), Wykes et al. (2011), Vita et al. (2021) et Lejeune et al. (2021).");
}
{
  const s = content("Chapitre 9. Limites", "Les limites de la remédiation cognitive", "Les effets moyens sont modestes et variables d’une personne à l’autre. Le transfert vers la vie réelle ne se fait pas tout seul. L’accès reste insuffisant. Une charge anticholinergique élevée réduit le bénéfice (Vinogradov et al., 2009), d’où le chapitre 4. Le piège principal en pratique : des exercices sans objectif fonctionnel ni travail de transfert.");
  [
    { t: "Effets modestes et variables", b: "Un petit effet moyen, de grandes différences entre personnes.", tone: "yellow" },
    { t: "Un transfert à organiser", b: "Sans tâches à domicile ni lien avec la vie réelle, peu de bénéfice.", tone: "red" },
    { t: "Un accès inégal", b: "Peu de thérapeutes formés dans de nombreux pays ; les formats en groupe et les programmes gratuits élargissent l’accès.", tone: "blue" },
    { t: "Une ordonnance à alléger", b: "La charge anticholinergique réduit le gain (Vinogradov et al., 2009).", tone: "violet" }
  ].forEach((c, i) => card(s, { x: X + (i % 2) * 6.0, y: 1.9 + Math.floor(i / 2) * 2.25, w: 5.8, h: 2.05, tone: c.tone, title: c.t, body: c.b, titleSize: 21, bodySize: 19 }));
}
{
  const s = content("Partie II. Cas fil rouge", "Mme L., six mois plus tard", "Cas fictif. Elle a suivi les modules attention et vitesse de RECOS, avec des tâches à domicile ; un agenda numérique avec alarmes est entraîné en séance. En parallèle, l’emploi accompagné l’aide à préparer un poste à temps partiel. À la réévaluation : objectifs « rendez-vous » atteint, « rythme de travail » partiellement atteint. Le PSI est mis à jour avec elle.");
  const steps = [
    { tone: "violet", t: "Bilan et objectifs", b: "ERF : vitesse et attention en priorité, choisies par elle." },
    { tone: "yellow", t: "Programme", b: "Modules attention et vitesse ; tâches à domicile ; agenda avec alarmes." },
    { tone: "blue", t: "En parallèle", b: "Emploi accompagné : un poste à temps partiel se prépare." },
    { tone: "green", t: "Réévaluation", b: "Rendez-vous : atteint. Rythme de travail : partiellement atteint." }
  ];
  steps.forEach((st, i) => card(s, { x: X + i * 2.98, y: 2.0, w: 2.8, h: 3.6, tone: st.tone, title: st.t, body: st.b, titleSize: 20, bodySize: 18, strong: i === 3 }));
  text(s, "« Je n’oublie plus mes rendez-vous. Pour le travail, j’avance. »", { x: X, y: 5.9, w: W, h: 0.55, fontFace: THEME.headFontFace, fontSize: 22, italic: true, color: C.accent3 });
}
{
  const s = content("Partie II", "À retenir de la deuxième partie", "Faire reformuler avant d’afficher.");
  [
    ["La cognition prédit le fonctionnement", "La remédiation vise la vie quotidienne, pas le score au test."],
    ["Thérapeute, exercices, stratégies, transfert", "Sans transfert, peu de bénéfice ; intégrée à la réhabilitation, plus d’effet."],
    ["Évaluer à trois niveaux, puis fixer des objectifs avec la personne", "Bilan, ERF et ERF-CS, vécu ; mêmes outils à la réévaluation."]
  ].forEach((r, i) => card(s, { x: X, y: 1.9 + i * 1.5, w: W, h: 1.32, tone: ["blue", "green", "yellow"][i], title: r[0], body: r[1], titleSize: 21, bodySize: 17 }));
}
const QUIZ2 = [
  { q: "Dans la schizophrénie, les troubles cognitifs concernent environ :", o: ["Une personne sur dix, surtout après 50 ans", "La moitié des personnes", "Quatre personnes sur cinq"], a: 2, why: "Environ quatre personnes sur cinq, dès le premier épisode (Franck, 2018)." },
  { q: "Thérapeute formé, exercices répétés, stratégies et…", o: ["Transfert", "Médicament", "Évaluation annuelle"], a: 0, why: "Les quatre ingrédients consensuels (Bowie et al., 2020)." },
  { q: "Utiliser un agenda avec alarmes, c’est :", o: ["Restaurer", "Compenser", "Aménager l’environnement"], a: 1, why: "On contourne la difficulté par une aide externe." },
  { q: "Une remédiation est indiquée quand :", o: ["Un objectif bute sur une difficulté cognitive", "Le bilan montre un score bas, même sans plainte ni projet", "La personne n’a plus aucun symptôme"], a: 0, why: "L’indication part d’un objectif de la personne." },
  { q: "L’ERF-CS explore :", o: ["La vitesse et la mémoire de travail mesurées en test chronométré", "Les symptômes positifs", "Les répercussions de la cognition sociale au quotidien"], a: 2, why: "14 questions, 4 domaines, fréquence et pénibilité." },
  { q: "L’effet sur le fonctionnement est plus fort quand la remédiation est :", o: ["Proposée seule, sans autre soin", "Intégrée à la réhabilitation psychosociale", "Faite sans thérapeute"], a: 1, why: "Modérateur retrouvé par Vita et al. (2021)." },
  { q: "Rappel. Dimensions du rétablissement : clinique, fonctionnelle, sociale et…", o: ["Médicale", "Personnelle", "Administrative et financière"], a: 1, why: "Espoir, identité, sens, pouvoir d’agir." },
  { q: "Rappel. Avant une remédiation, on revoit l’ordonnance, car :", o: ["Les charges anticholinergique et sédative freinent les progrès", "Elle est incompatible avec un antipsychotique", "On arrête les médicaments pendant le programme"], a: 0, why: "Vinogradov et al. (2009) ; chapitre 4." }
];
quizSlides("Partie II. Quiz", QUIZ2, "Quiz formatif, sans nom ni note ; les questions 7 et 8 reviennent sur la partie I.", "Corriger en expliquant chaque réponse.");
{
  const s = content("Partie II. Clôture", "Synthèse de la deuxième partie", "Clôture de la partie II. Devoir utile : lire l’ERF-CS et repérer deux questions à poser dès demain à une personne que vous accompagnez.");
  drawPlan(s, null, { y0: 1.8, compact: true, done: 9 });
  card(s, { x: X, y: 6.15, w: W, h: 0.75, tone: "yellow", body: "Travail personnel : lisez l’ERF-CS et repérez deux questions que vous pourriez poser dès demain à une personne que vous accompagnez.", bodySize: 15 });
}

/* ================================================================= CONCLUSION */
sect("Conclusion");
{
  const s = content("Conclusion", "Le projet de Mme L. a guidé chaque étape", "Récapituler le cas fictif : chaque étape a servi son projet. Revenir aux définitions de l’introduction : le rétablissement est le but, la réhabilitation et la remédiation sont des moyens.");
  const P = [
    { t: "Son projet", b: "retravailler, revoir ses amies", tone: "red" },
    { t: "La posture", b: "décider avec elle", tone: "green" },
    { t: "Le traitement", b: "allégé, pas à pas", tone: "yellow" },
    { t: "Le bilan", b: "trois niveaux", tone: "violet" },
    { t: "La remédiation", b: "et l’emploi accompagné", tone: "blue" }
  ];
  P.forEach((p, i) => {
    card(s, { x: X + i * 2.38, y: 2.3, w: 2.2, h: 1.9, tone: p.tone, title: p.t, body: p.b, titleSize: 20, bodySize: 18, align: "center", strong: i === 0 });
    if (i < P.length - 1) s.addShape(pres.shapes.LINE, { x: X + i * 2.38 + 2.2, y: 3.25, w: 0.18, h: 0, line: { color: C.text1, width: 2, endArrowType: "triangle" }, objectName: nm("fleche") });
  });
  text(s, "Le rétablissement appartient à la personne ; les outils, dont la remédiation cognitive, sont à son service.", { x: X, y: 4.8, w: W, h: 1.0, fontFace: THEME.headFontFace, fontSize: 24, bold: true, color: C.text1, align: "center" });
}
const REFS = [
  "Bowie, C. R., et al. (2020). Cognitive remediation for schizophrenia: An expert working group white paper on core techniques. Schizophrenia Research, 215, 49-53.",
  "de Jong, M. H., et al. (2016). Interventions to reduce compulsory psychiatric admissions. JAMA Psychiatry, 73(7), 657-664.",
  "Desmarais, J. E., et al. (2012). Anticholinergics in the era of atypical antipsychotics. Journal of Psychopharmacology, 26(9), 1167-1174.",
  "Desmarais, J. E., et al. (2014). Effects of discontinuing anticholinergic treatment. Therapeutic Advances in Psychopharmacology, 4(6), 257-267.",
  "Elwyn, G., et al. (2012). Shared decision making: A model for clinical practice. Journal of General Internal Medicine, 27(10), 1361-1367.",
  "Fett, A. K., et al. (2011). The relationship between neurocognition and social cognition with functional outcomes in schizophrenia. Neuroscience & Biobehavioral Reviews, 35(3), 573-588.",
  "Franck, N. (2018). Remédiation cognitive dans la schizophrénie. Santé mentale, 231.",
  "Franck, N. (dir.) (2023). Remédiation cognitive (3e éd.). Elsevier Masson.",
  "Green, M. F. (1996). What are the functional consequences of neurocognitive deficits in schizophrenia? American Journal of Psychiatry, 153(3), 321-330.",
  "Heinrichs, R. W., et Zakzanis, K. K. (1998). Neurocognitive deficit in schizophrenia. Neuropsychology, 12(3), 426-445.",
  "Højlund, M., et al. (2021). Standard versus reduced dose of antipsychotics for relapse prevention in multi-episode schizophrenia. Lancet Psychiatry, 8(6), 471-486.",
  "Horowitz, M. A., et al. (2021). A method for tapering antipsychotic treatment that may minimize the risk of relapse. Schizophrenia Bulletin, 47(4), 1116-1129.",
  "Huhn, M., et al. (2019). Comparative efficacy and tolerability of 32 oral antipsychotics. Lancet, 394(10202), 939-951.",
  "Joshi, Y. B., et al. (2021). Anticholinergic medication burden-associated cognitive impairment in schizophrenia. American Journal of Psychiatry, 178(9), 838-847.",
  "Kapur, S., et al. (2000). Relationship between dopamine D2 occupancy, clinical response, and side effects. American Journal of Psychiatry, 157(4), 514-520.",
  "Kitajima, R., et al. (2012). Effects of tapering of long-term benzodiazepines on cognitive function. Progress in Neuro-Psychopharmacology & Biological Psychiatry, 36(2), 300-306.",
  "Leamy, M., et al. (2011). Conceptual framework for personal recovery in mental health. British Journal of Psychiatry, 199(6), 445-452.",
  "Lejeune, J. A., et al. (2021). A meta-analysis of cognitive remediation for schizophrenia. Schizophrenia Bulletin, 47(4), 997-1006.",
  "McGurk, S. R., et al. (2007). A meta-analysis of cognitive remediation in schizophrenia. American Journal of Psychiatry, 164(12), 1791-1802.",
  "Medalia, A., et Saperstein, A. (2011). The role of motivation for treatment success. Schizophrenia Bulletin, 37(Suppl. 2), S122-S128.",
  "Modini, M., et al. (2016). Supported employment for people with severe mental illness. British Journal of Psychiatry, 209(1), 14-22.",
  "Moncrieff, J., et al. (2023). Antipsychotic dose reduction and discontinuation versus maintenance treatment (the RADAR trial). Lancet Psychiatry, 10(11), 848-859.",
  "NICE (2022). Medicines associated with dependence or withdrawal symptoms (NG215).",
  "Ogino, S., et al. (2011). Effects of discontinuation of long-term biperiden use on cognitive function. Progress in Neuro-Psychopharmacology & Biological Psychiatry, 35(1), 78-83.",
  "OMS (2016). Guide d’intervention mhGAP pour la prise en charge des troubles mentaux, neurologiques et liés à l’utilisation de substances psychoactives dans les structures de soins non spécialisées, version 2.0. Organisation mondiale de la santé.",
  "OMS (2021). Guidance on community mental health services: Promoting person-centred and rights-based approaches. Organisation mondiale de la santé.",
  "Peyroux, E., et Gaudelus, B. Échelle de répercussion fonctionnelle des troubles de la cognition sociale (ERF-CS). CH Le Vinatier.",
  "Shorter, E. (1997). A history of psychiatry: From the era of the asylum to the age of Prozac. Wiley.",
  "Slade, M., et al. (2014). Uses and abuses of recovery. World Psychiatry, 13(1), 12-20.",
  "Sommer, I. E., et al. (2026). Early dose reduction or discontinuation vs maintenance antipsychotics after first psychotic episode remission. JAMA Psychiatry, 83(1), 68-73.",
  "Stovell, D., et al. (2016). Shared treatment decision-making and empowerment-related outcomes in psychosis. British Journal of Psychiatry, 209(1), 23-28.",
  "Tinland, A., et al. (2022). Effect of psychiatric advance directives facilitated by peer workers on compulsory admission. JAMA Psychiatry, 79(8), 752-759.",
  "Vianin, P. (2017). Évaluation des répercussions fonctionnelles (ERF).",
  "Vinogradov, S., et al. (2009). The cognitive cost of anticholinergic burden. American Journal of Psychiatry, 166(9), 1055-1062.",
  "Vita, A., et al. (2021). Effectiveness, core elements, and moderators of response of cognitive remediation for schizophrenia. JAMA Psychiatry, 78(8), 848-858.",
  "Vita, A., et al. (2022). European Psychiatric Association guidance on treatment of cognitive impairment in schizophrenia. European Psychiatry, 65(1), e57.",
  "Wunderink, L., et al. (2013). Recovery in remitted first-episode psychosis at 7 years of follow-up. JAMA Psychiatry, 70(9), 913-920.",
  "Wykes, T., et al. (2011). A meta-analysis of cognitive remediation for schizophrenia. American Journal of Psychiatry, 168(5), 472-485."
];
for (let p = 0, k = 1; p < REFS.length; p += 19, k++) {
  const s = content("Conclusion", `Références (${k}/2)`, "Toutes les références citées. Le site du module donne les liens et les DOI.");
  const chunk = REFS.slice(p, p + 19);
  const half = Math.ceil(chunk.length / 2);
  [chunk.slice(0, half), chunk.slice(half)].forEach((col, j) => {
    s.addText(col.map((r, i) => ({ text: fr(r), options: { fontSize: 11, breakLine: i < col.length - 1, paraSpaceAfter: 4, indentLevel: 0 } })), { isTextBox: true, x: X + j * 6.0, y: 1.75, w: 5.75, h: 5.1, margin: 0, color: C.text1, valign: "top", objectName: nm("refs") });
  });
}
{
  const s = dark("Merci", "Questions et échanges", "Ouvrir les questions. Rappeler que le site du module reprend chaque chapitre en détail, avec des quiz, des schémas, des vidéos et des ressources à explorer.");
  logos(s, { x: X, y: 4.85, h: 1.0 });
  text(s, "Dr FENOHASINA T.J. Felicien, Psychiatre, Développeur d’application web", { x: X, y: 6.2, w: 10.8, h: 0.5, fontSize: 15, color: C.background2 });
}

/* ---------------------------------------------------------------- écriture */
(async () => {
  await pres.writeFile({ fileName: OUT });
  await appliquerTheme(OUT, THEME);
  console.log("écrit :", OUT);
})();
