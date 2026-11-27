// Diaporama « Initiation à la remédiation cognitive » : trame de l'oral.
// Construction : npm install puis npm run build (sortie : Initiation_remediation_cognitive.pptx)
const path = require("path");
const fs = require("fs");
const pptxgen = require("pptxgenjs");
const { appliquerTheme } = require("./theme.js");

const OUT = path.join(__dirname, "Initiation_remediation_cognitive.pptx");
const IMG = path.join(__dirname, "img");
const POSTERS = path.join(__dirname, "posters");
const VIDEOS = path.join(__dirname, "..", "public", "videos");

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
const TONES = { blue: "accent1", yellow: "accent2", red: "accent3", green: "accent4", violet: "accent5", pink: "accent6", ink: "text1" };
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
const PNG = (name) => path.join(IMG, `${name}.png`);
function pngSize(file) {
  const b = fs.readFileSync(file);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
}
function figure(slide, name, { x, y, w, h: maxH, alt }) {
  const f = PNG(name);
  const s = pngSize(f);
  let iw = w;
  let ih = (w * s.h) / s.w;
  if (maxH && ih > maxH) {
    ih = maxH;
    iw = (maxH * s.w) / s.h;
  }
  slide.addImage({ path: f, x: x + (w - iw) / 2, y, w: iw, h: ih, altText: fr(alt), objectName: nm("schema") });
  return ih;
}
function video(slide, name, { x, y, w }) {
  const h = (w * 9) / 16;
  const cover = "data:image/png;base64," + fs.readFileSync(path.join(POSTERS, `${name}.png`)).toString("base64");
  slide.addMedia({ type: "video", path: path.join(VIDEOS, `${name}.mp4`), x, y, w, h, cover, objectName: nm("video") });
  return h;
}

/* ---------------------------------------------------------------- plan général */
const PLAN = [
  { part: "Introduction", items: [{ id: "intro", t: "Trois mots, et pourquoi ce sujet" }] },
  {
    part: "Partie I. La réhabilitation psychosociale",
    items: [
      { id: 1, t: "1. Histoire : ce que l’on peut proposer" },
      { id: 2, t: "2. Les postures orientées rétablissement" },
      { id: 3, t: "3. Le parcours et la boîte à outils" },
      { id: 4, t: "4. Le traitement au service du rétablissement" }
    ]
  },
  {
    part: "Partie II. La remédiation cognitive",
    items: [
      { id: 5, t: "5. Pourquoi la cognition compte" },
      { id: 6, t: "6. Les principes de la remédiation" },
      { id: 7, t: "7. Les indications et les programmes" },
      { id: 8, t: "8. Les étapes, dont l’évaluation" },
      { id: 9, t: "9. Efficacité et limites" }
    ]
  },
  { part: "Conclusion", items: [{ id: "fin", t: "Ce qu’il faut retenir" }] }
];
const ORDER = ["intro", 1, 2, 3, 4, 5, 6, 7, 8, 9, "fin"];

function drawPlan(slide, current, { dark = false, y0 = 1.95, compact = false } = {}) {
  const ci = ORDER.indexOf(current);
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
        const cur = idx === ci;
        const past = ci >= 0 && idx < ci;
        if (cur)
          slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x - 0.12, y: y - 0.06, w: 5.75, h: compact ? 0.44 : 0.5, rectRadius: 0.1, fill: { color: dark ? C.background1 : C.accent1 }, line: { color: dark ? C.background1 : C.accent1, width: 1 }, objectName: nm("plan-actif") });
        text(slide, it.t, {
          x, y, w: 5.55, h: compact ? 0.34 : 0.4, fontSize: compact ? 15 : 17, bold: cur,
          color: cur ? (dark ? C.text1 : C.background1) : dark ? C.background2 : past ? C.text2 : C.text1,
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
  text(s, "Seul, puis avec votre voisin : vrai ou faux ? Réponse à main levée.", { x: X, y: 6.62, w: W, h: 0.4, fontSize: 14, italic: true, color: C.text2 });
  return s;
}
function vfAnswers(kicker, items, notes) {
  const s = content(kicker, "Vrai ou faux : les réponses", notes);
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
function grid(slide, { rows, head, y = 1.85, colW, rowH }) {
  const hdr = head.map((h) => ({ text: fr(h), options: { bold: true, color: C.background1, fill: { color: C.text1 }, fontSize: 17, lang: "fr-FR" } }));
  const body = rows.map((r) => r.map((c, j) => ({ text: fr(c), options: { fontSize: 16, bold: j === 0 && head.length > 3, color: C.text1, fill: { color: C.background1 }, lang: "fr-FR" } })));
  slide.addTable([hdr, ...body], { x: X, y, w: W, colW: colW || (head.length === 4 ? [2.2, 3.2, 3.2, 3.2] : head.length === 2 ? [4.4, 7.4] : undefined), border: { type: "solid", pt: 1, color: "B8C1D2" }, margin: [6, 8, 6, 8], rowH, valign: "middle", autoPage: false, objectName: nm("tableau") });
}

/* ================================================================= DIAPOSITIVES */
sect("Ouverture");
{
  const s = pres.addSlide({ masterName: "TITRE", sectionTitle: section });
  s.addText(fr("Initiation à la remédiation cognitive"), { placeholder: "title" });
  s.addText(fr("De la réhabilitation psychosociale à la remédiation cognitive"), { placeholder: "body" });
  s.addText(fr("Dr FENOHASINA T.J. Felicien, Psychiatre, Développeur d’application web"), { placeholder: "credit" });
  s.addNotes(fr("Accueil. Présenter le fil de la demi-journée : d’abord la réhabilitation psychosociale, sa philosophie et ses outils, dont le traitement ; ensuite la remédiation cognitive, un outil parmi d’autres. Une personne fictive, Mme L., nous accompagnera du début à la fin. Le site du module reprend chaque point en détail, avec les sources, des schémas animés et des quiz."));
}
{
  const s = content("Plan général", "Deux parties, un même fil : le projet de la personne", "Présenter le plan. Insister : la partie I donne la philosophie et le cadre, la partie II un outil précis. Le chapitre 4, sur le traitement, fait le pont : réduire ce qui pèse sur la cognition prépare la remédiation.");
  drawPlan(s, null);
}

sect("Introduction");
{
  const s = content("Introduction", "Trois mots à ne pas confondre", "Le rétablissement est le but, défini et vécu par la personne. La réhabilitation psychosociale rassemble les moyens, soins et accompagnements, pour l’atteindre. La remédiation cognitive est l’un de ces moyens. Question à la salle : dans votre service, lequel de ces trois mots entendez-vous le plus ? Le plus souvent, on parle des outils avant de parler du but.");
  const cols = [
    { tone: "green", t: "Rétablissement", b: ["Le but.", "Une vie choisie, porteuse d’espoir et de sens, même avec des symptômes.", "C’est la personne qui le définit."] },
    { tone: "blue", t: "Réhabilitation psychosociale", b: ["Les moyens.", "Soins et accompagnements qui aident à retrouver les rôles sociaux souhaités.", "Ils partent du projet de la personne."] },
    { tone: "yellow", t: "Remédiation cognitive", b: ["Un de ces moyens.", "Un entraînement qui améliore l’attention, la mémoire, le raisonnement…", "Au service d’objectifs de vie."] }
  ];
  cols.forEach((c, i) => card(s, { x: X + i * 4.0, y: 1.95, w: 3.8, h: 4.3, tone: c.tone, title: c.t, body: c.b, titleSize: 23, bodySize: 20, strong: i === 0 }));
  text(s, "Le rétablissement est le but ; la réhabilitation et la remédiation sont au service de ce but.", { x: X, y: 6.45, w: W, h: 0.45, fontSize: 16, italic: true, color: C.text2 });
}
{
  const s = content("Introduction", "La cognition pèse sur la vie quotidienne, et elle se travaille", "Trois chiffres pour l’intérêt du sujet. Quatre personnes sur cinq vivant avec une schizophrénie ont des troubles cognitifs (Franck, 2018), en moyenne d’environ un écart-type sous la population (Heinrichs et Zakzanis, 1998). Ces troubles prédisent le travail, l’autonomie et les relations mieux que les symptômes positifs (Green, 1996 ; Fett et al., 2011), et les antipsychotiques les améliorent peu. La remédiation cognitive améliore la cognition et le fonctionnement : les effets sont modestes en moyenne mais durables (Vita et al., 2021). Préciser ce qu’est une taille d’effet d de 0,2 : un petit effet, comparable à beaucoup de traitements en médecine.");
  stat(s, { x: X, y: 2.05, w: 3.6, value: "4 sur 5", label: "personnes vivant avec une schizophrénie ont des troubles cognitifs (Franck, 2018)" });
  stat(s, { x: X + 4.1, y: 2.05, w: 3.6, value: "1 écart-type", size: 34, label: "sous la population en moyenne, avec une grande variabilité (Heinrichs et Zakzanis, 1998)", tone: "violet" });
  stat(s, { x: X + 8.2, y: 2.05, w: 3.6, value: "d = 0,22", label: "effet de la remédiation sur le fonctionnement ; 0,29 sur la cognition (Vita et al., 2021)", tone: "green" });
  card(s, { x: X, y: 4.65, w: W, h: 1.35, tone: "yellow", title: "Pourquoi c’est important", body: "Les troubles cognitifs prédisent le travail, l’autonomie et les relations mieux que les symptômes positifs (Green, 1996 ; Fett et al., 2011).", titleSize: 17, bodySize: 17 });
}
{
  const s = content("Introduction", "Le rétablissement avance sur quatre dimensions, à des rythmes différents", "Les quatre piliers : clinique, fonctionnelle, sociale, personnelle. Une personne peut aller mieux sur un plan et moins bien sur un autre : il faut les évaluer toutes. La remédiation cognitive agit surtout sur la dimension fonctionnelle, au service des trois autres. Exemple : un emploi retrouvé (dimension sociale) nourrit l’espoir (dimension personnelle).");
  const D = [
    { tone: "blue", t: "Clinique", b: "Symptômes, rechutes, santé physique, effets des traitements. Leviers : traitement ajusté avec la personne, psychoéducation." },
    { tone: "yellow", t: "Fonctionnelle", b: "Autonomie au quotidien, cognition, habiletés. Leviers : remédiation cognitive, ergothérapie, compétences sociales." },
    { tone: "red", t: "Sociale", b: "Logement, travail, études, relations, citoyenneté. Leviers : emploi accompagné, logement d’abord, accès aux droits." },
    { tone: "green", t: "Personnelle", b: "Espoir, identité, sens, pouvoir d’agir. Leviers : pairs, lutte contre l’autostigmatisation, décision partagée." }
  ];
  D.forEach((d, i) => card(s, { x: X + (i % 2) * 6.0, y: 1.9 + Math.floor(i / 2) * 2.3, w: 5.8, h: 2.1, tone: d.tone, title: d.t, body: d.b, titleSize: 22, bodySize: 19, strong: d.t === "Fonctionnelle" }));
}

/* ================================================================= PARTIE I */
sect("Partie I. Réhabilitation psychosociale");
{
  const s = dark("Partie I", "La réhabilitation psychosociale", "Annoncer la partie I : d’où l’on vient, la posture, le parcours et les outils, et le traitement, qui se décide lui aussi avec la personne.");
  drawPlan(s, 1, { dark: true, y0: 2.75 });
}
const VF1 = [
  { q: "Se rétablir suppose la disparition des symptômes.", v: false, why: "On peut mener une vie choisie avec des symptômes ; on peut aussi être en rémission sans se sentir rétabli." },
  { q: "Depuis 2019, une instruction nationale organise la réhabilitation dans chaque région.", v: true, why: "Instruction du 16 janvier 2019 : centres ressources, centres de proximité, lien avec les projets territoriaux." },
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
    "Vit seule ; suivie au CMP.",
    "Traitement : un antipsychotique, un correcteur anticholinergique prescrit lors de son hospitalisation, une benzodiazépine le soir."
  ] });
  card(s, { x: X + 7.4, y: 1.85, w: 4.4, h: 2.3, tone: "yellow", title: "Ce qu’elle dit", titleSize: 20, bodySize: 19, body: "« Je voudrais retravailler et revoir mes amies. Le matin, je suis dans le brouillard. »" });
  card(s, { x: X + 7.4, y: 4.35, w: 4.4, h: 1.9, tone: "blue", title: "À vous", titleSize: 20, bodySize: 19, body: "Par quoi commenceriez-vous ?" });
  foot(s, "Sigles : CMP, centre médico-psychologique.");
}
{
  const s = content("Partie I", "À la fin de cette partie, vous saurez…", "Les trois objectifs de la partie I.");
  [
    "expliquer comment l’offre de soins a évolué jusqu’à la réhabilitation psychosociale ;",
    "adopter une posture orientée rétablissement, en décidant avec la personne ;",
    "proposer une réduction de traitement réfléchie, au service de la cognition et du projet."
  ].forEach((o, i) => {
    text(s, String(i + 1), { x: X, y: 2.0 + i * 1.35, w: 0.8, h: 0.9, fontFace: THEME.headFontFace, fontSize: 40, bold: true, color: C.accent1 });
    text(s, o, { x: X + 1.0, y: 2.15 + i * 1.35, w: 10.6, h: 0.9, fontSize: 21 });
  });
}

/* ---------------- chapitre 1 */
planSlide(1, "Plan général", "Chapitre 1. Histoire : ce que l’on peut proposer", "Ouverture du chapitre 1.");
{
  const s = content("Chapitre 1. Histoire", "En deux siècles, on est passé de l’isolement à la décision partagée", "Parcourir les cinq époques de gauche à droite. Chaque époque ajoute des réponses sans effacer toutes les précédentes. Jusqu’aux années 1950 : asile, travail, contention, comas insuliniques (1933), lobotomie (1936), électrochocs alors sans anesthésie (1938) ; l’électroconvulsivothérapie, aujourd’hui sous anesthésie, garde des indications précises. 1952 : la chlorpromazine ; 1960 : la politique de secteur et le CMP. Années 1990 : retour de la clozapine (1991 en France) et antipsychotiques de deuxième génération ; ils diffèrent davantage par leurs effets indésirables que par leur efficacité (Huhn et al., 2019). Années 2000-2010 : psychoéducation, éducation thérapeutique (loi HPST de 2009), habiletés sociales, remédiation cognitive. Aujourd’hui : pair-aidance, emploi accompagné (loi du 8 août 2016), plans de crise, réduction concertée des traitements. Faire le lien : la question n’est plus seulement « quel traitement ? » mais « quel projet ? ».");
  const E = [
    { when: "jusqu’aux années 1950", t: "On isole", o: ["Asile, travail, contention", "comas insuliniques, lobotomie, électrochocs sans anesthésie"], c: "Protéger, mais à l’écart de la cité", tone: "ink" },
    { when: "à partir de 1952", t: "On ouvre les portes", o: ["Premiers antipsychotiques", "secteur et CMP (1960)"], c: "Sortir de l’hôpital, malgré des effets moteurs", tone: "blue" },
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
  foot(s, "Note. D’après Shorter (1997), Huhn et al. (2019) et les lois de 2009 et 2016. Sigles : CMP, centre médico-psychologique.");
}

/* ---------------- chapitre 2 */
planSlide(2, "Plan général", "Chapitre 2. Les postures orientées rétablissement", "Fin du chapitre 1, ouverture du chapitre 2.");
{
  const s = content("Chapitre 2. Postures", "Les outils ne sont que des outils : la posture décide de leur utilité", "Message central de la partie. Un même outil, la psychoéducation par exemple, peut servir le projet de la personne ou devenir un moyen de la faire « adhérer ». La posture orientée rétablissement part des objectifs de la personne, s’appuie sur ses forces, partage l’information et les décisions, et anticipe les crises avec elle (Slade et al., 2014). Cinq processus soutiennent le rétablissement personnel : lien, espoir, identité, sens, pouvoir d’agir (Leamy et al., 2011).");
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
  const s = content("Chapitre 2. Postures", "Décider ensemble : deux expertises, une décision", "La HAS définit la décision partagée comme un échange d’informations dans les deux sens, notamment sur les preuves, puis une délibération qui aboutit à une décision acceptée d’un commun accord (HAS, 2013). Le professionnel apporte la connaissance des options ; la personne, ses valeurs et ses préférences. Dans la psychose, la décision partagée renforce modestement le pouvoir d’agir (Stovell et al., 2016). Les quatre temps du schéma se répètent : on réajuste.");
  figure(s, "decider-ensemble", { x: X, y: 1.8, w: 6.6, h: 4.75, alt: "Quatre temps en boucle : informer, explorer les préférences, décider ensemble, suivre." });
  bullets(s, [
    [{ text: "Signaler qu’il existe un choix", bold: true }],
    [{ text: "Présenter les options, ce que l’on sait et ce que l’on ignore", bold: true }],
    [{ text: "Explorer ce qui compte pour la personne", bold: true }],
    [{ text: "Décider, ou différer, et prévoir quand réévaluer", bold: true }]
  ], { x: X + 7.0, y: 2.1, w: 4.8, h: 3.6, fontSize: 18 });
  foot(s, "Note. D’après HAS (2013) et Stovell et al. (2016). Sigles : HAS, Haute Autorité de santé.");
}
{
  const s = content("Chapitre 2. Postures", "Pairs et plans de crise rendent le pouvoir d’agir concret", "Deux exemples d’outils qui incarnent la posture. Les directives anticipées réduisent d’environ un quart les hospitalisations sans consentement (de Jong et al., 2016) ; rédigées avec des pairs, elles ont fait leurs preuves en France (Tinland et al., 2022). Le savoir expérientiel des pairs apporte de l’espoir : « quelqu’un comme moi s’en est sorti ». Ces outils ne valent que si la personne en est l’autrice.");
  card(s, { x: X, y: 1.9, w: 5.8, h: 4.3, tone: "violet", title: "Plan de crise, directives anticipées", titleSize: 22, bodySize: 20, body: [
    "Préparer à froid ce qui devra se passer en cas de crise : signes, personnes, souhaits.",
    "Environ un quart d’hospitalisations sans consentement en moins (de Jong et al., 2016).",
    "Avec des pairs, efficaces en France (Tinland et al., 2022)."
  ] });
  card(s, { x: X + 6.0, y: 1.9, w: 5.8, h: 4.3, tone: "yellow", title: "Pair-aidance", titleSize: 22, bodySize: 20, body: [
    "Un soutien fondé sur l’expérience vécue du trouble et du rétablissement.",
    "Espoir, identité, pouvoir d’agir : trois des cinq processus du rétablissement (Leamy et al., 2011).",
    "Le pair soutient sans décider à la place."
  ] });
}
{
  const s = content("Partie I. Cas fil rouge", "Mme L. : ce qui va dans le sens d’une posture orientée rétablissement", "Cas fictif. Grille à remplir ligne par ligne : la première ligne par l’enseignant, la deuxième avec votre voisin, la troisième avec toute la salle. Réponses possibles : va dans ce sens, elle formule un projet, elle questionne son traitement ; va contre, un correcteur poursuivi trois ans sans réévaluation ; attendu mais absent, son avis sur le traitement, un plan de crise, une évaluation cognitive.");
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
planSlide(3, "Plan général", "Chapitre 3. Le parcours et la boîte à outils", "Fin du chapitre 2, ouverture du chapitre 3.");
{
  const s = content("Chapitre 3. Parcours et outils", "Le parcours part d’une évaluation et revient aux objectifs de la personne", "Faire défiler la vidéo étape par étape, en pause à chaque étape : premier contact, évaluation multidisciplinaire en quatre volets (clinique, neuropsychologique, fonctionnel, social), synthèse, restitution, construction du plan de suivi individualisé avec la personne, réévaluation. La personne évalue aussi elle-même sa satisfaction et ses priorités. Le PSI est daté, partagé, révisé : un outil de travail, pas un compte rendu.");
  video(s, "parcours", { x: X, y: 1.8, w: 7.6 });
  bullets(s, [
    "Évaluer les capacités préservées autant que les difficultés",
    "La personne évalue aussi sa satisfaction et ses priorités",
    "Un objectif : choisi, concret, daté",
    "Le PSI est révisé régulièrement"
  ], { x: X + 8.0, y: 1.95, w: 3.8, h: 4.2, fontSize: 17 });
  foot(s, "Vidéo : cliquer pour lire, mettre en pause, avancer. Sigles : PSI, plan de suivi individualisé.");
}
{
  const s = content("Chapitre 3. Parcours et outils", "Un outil se choisit à partir d’un besoin, jamais l’inverse", "Parcourir le tableau. Les niveaux de preuve sont inégaux : très solides pour l’emploi accompagné, les interventions familiales ou le logement d’abord ; plus modestes pour la pair-aidance (Modini et al., 2016 pour l’emploi accompagné). Les outils se combinent : remédiation cognitive et emploi accompagné se renforcent. Cinq questions avant de proposer un outil : à quel objectif répond-il, que disent les études, qu’en pense la personne, avec quoi le combiner, comment saura-t-on que cela aide ?");
  grid(s, {
    head: ["Ce que la personne souhaite", "Outils à discuter"],
    rows: [
      ["Retravailler ou reprendre des études", "Emploi accompagné ; remédiation cognitive en parallèle"],
      ["Comprendre son trouble et ses traitements", "Psychoéducation, éducation thérapeutique ; décision partagée"],
      ["Revoir du monde, s’affirmer", "Compétences sociales ; remédiation de la cognition sociale ; GEM"],
      ["Vivre dans un logement à soi", "Logement d’abord ; suivi intensif dans le milieu de vie"],
      ["Ne plus revivre une crise subie", "Plan de crise conjoint, directives anticipées"],
      ["Retrouver espoir", "Pair-aidance ; lutte contre l’autostigmatisation"]
    ],
    rowH: 0.62
  });
  foot(s, "Sigles : GEM, groupe d’entraide mutuelle.");
}
{
  const s = content("Partie I. Activité", "Du besoin à l’outil : à vous de proposer", "Activité faisable en amphithéâtre. Une minute seul, deux minutes avec le voisin, puis tour de salle à main levée. Pour chaque objectif de Mme L., quel outil discuter avec elle ? Réponses attendues : emploi accompagné et remédiation cognitive ; compétences sociales, cognition sociale, GEM ; révision du traitement (chapitre 4) ; agenda numérique entraîné en séance.");
  const O = [
    ["Emploi", "« Je voudrais retravailler auprès de personnes âgées, à temps partiel. »"],
    ["Amitiés", "« Je voudrais revoir des amies une fois par semaine. »"],
    ["Santé", "« Je voudrais être moins dans le brouillard le matin. »"],
    ["Rendez-vous", "« Je ne veux plus oublier mes rendez-vous. »"]
  ];
  O.forEach((o, i) => card(s, { x: X + (i % 2) * 6.0, y: 1.85 + Math.floor(i / 2) * 1.95, w: 5.8, h: 1.75, tone: "red", title: o[0], body: o[1], titleSize: 20, bodySize: 17 }));
  text(s, "Seul, puis avec votre voisin : quel outil pour chaque objectif ? Réponses à main levée.", { x: X, y: 5.9, w: W, h: 0.5, fontSize: 17, italic: true, color: C.text2 });
}

/* ---------------- chapitre 4 */
planSlide(4, "Plan général", "Chapitre 4. Le traitement au service du rétablissement", "Fin du chapitre 3, ouverture du chapitre 4. Ce chapitre applique la posture au médicament et prépare la partie II.");
{
  const s = content("Chapitre 4. Le traitement", "Trois charges médicamenteuses pèsent sur la cognition", "Les correcteurs anticholinergiques, mais aussi certains antipsychotiques, antidépresseurs et l’hydroxyzine, additionnent leur charge anticholinergique. Chez 1 120 personnes, une charge élevée était associée à de moins bonnes performances dans tous les domaines (Joshi et al., 2021). L’activité anticholinergique sanguine expliquait à elle seule 20 % des différences de gain après un entraînement cognitif (Vinogradov et al., 2009). Réduire les benzodiazépines prises en journée a été suivi d’une amélioration de la mémoire (Kitajima et al., 2012). Les recommandations européennes conseillent d’alléger ces charges (Vita et al., 2022).");
  figure(s, "charges-cognitives", { x: X, y: 1.75, w: 7.2, h: 4.95, alt: "Correcteurs anticholinergiques, benzodiazépines et hypnotiques, antipsychotique au-delà de la dose utile : trois charges qui diminuent l’attention, la mémoire et la vitesse, et le bénéfice de la remédiation." });
  stat(s, { x: X + 7.6, y: 1.95, w: 4.2, value: "20 %", label: "des différences de gain cognitif expliqués par la charge anticholinergique (Vinogradov et al., 2009)", tone: "red" });
  stat(s, { x: X + 7.6, y: 4.3, w: 4.2, value: "1 120", label: "personnes : charge élevée, cognition plus basse dans tous les domaines (Joshi et al., 2021)", tone: "violet" });
}
{
  const s = content("Chapitre 4. Le traitement", "La même baisse en milligrammes n’a pas le même effet sur les récepteurs", "L’imagerie mesure la part des récepteurs D2 occupés. La réponse clinique devient probable au-delà d’environ 65 %, la prolactine s’élève au-delà de 72 % et les effets moteurs apparaissent au-delà de 78 % (Kapur et al., 2000). La relation entre dose et occupation est hyperbolique (Horowitz et al., 2021). Lire le schéma : en haut de la courbe, retirer un quart de la dose fait perdre environ 5 points ; en bas, la dernière marche en fait perdre 50. Courbe théorique, à titre d’illustration.");
  figure(s, "occupation-d2", { x: X, y: 1.75, w: 7.0, h: 4.95, alt: "Courbe hyperbolique : aux fortes doses, retirer un quart de la dose fait perdre 5 points d’occupation ; de 25 % à zéro, 50 points." });
  bullets(s, [
    "Aux fortes doses, baisser change peu",
    "Aux faibles doses, chaque petite baisse compte",
    "Une réduction « linéaire » devient brutale à la fin"
  ], { x: X + 7.4, y: 2.2, w: 4.4, h: 3.6, fontSize: 20 });
  foot(s, "Note. Courbe théorique, d’après Kapur et al. (2000) et Horowitz et al. (2021). Sigles : D2, récepteur dopaminergique de type 2.");
}
{
  const s = content("Chapitre 4. Le traitement", "Réduire d’un quart de la dose en cours, par paliers de plus en plus petits", "Dérouler la vidéo étape par étape. Horowitz et ses collègues proposent de retirer à chaque palier un quart, ou la moitié, de la dernière dose : environ 5, ou 10, points d’occupation. Paliers de 3 à 6 mois pour un antipsychotique, ajustés à la tolérance ; certaines personnes préfèrent 10 % ou moins par mois. La dernière dose avant l’arrêt peut être d’un quarantième d’une dose thérapeutique : formes buvables ou préparations, avec le pharmacien. Le principe est solide ; son bénéfice sur les rechutes reste à démontrer par des essais (Horowitz et al., 2021). Le NICE applique déjà des réductions proportionnelles aux benzodiazépines et hypnotiques (NICE, 2022).");
  video(s, "decroissance-hyperbolique", { x: X, y: 1.8, w: 7.6 });
  bullets(s, [
    "Un quart de la dernière dose à chaque palier",
    "Plusieurs mois entre deux paliers",
    "Retour au palier précédent si besoin",
    "Un médicament à la fois"
  ], { x: X + 8.0, y: 1.95, w: 3.8, h: 4.2, fontSize: 17 });
  foot(s, "Note. D’après Horowitz et al. (2021) et NICE (2022). Sigles : NICE, National Institute for Health and Care Excellence.");
}
{
  const s = content("Chapitre 4. Le traitement", "Réduire un antipsychotique : plus de rechutes au début, un bénéfice possible ensuite", "Présenter honnêtement les quatre résultats. Après un premier épisode : Wunderink, rétablissement à 7 ans de 40 % contre 18 % ; HAMLETT (347 personnes), plus de rechutes et une qualité de vie plus basse la première année, mais un meilleur fonctionnement aux années 3 et 4, avec des doses comparables entre les groupes dès la deuxième année ; trois suicides dans le groupe réduction contre un. Psychoses récurrentes : RADAR, pas de gain de fonctionnement, rechutes sévères 25 % contre 13 %. Méta-analyse multi-épisodes : rechute plus 44 % sous la dose standard. Conclusion : réduire n’est ni interdit ni anodin ; c’est un choix éclairé, avec un filet de sécurité.");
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
  const s = content("Chapitre 4. Le traitement", "Benzodiazépines et correcteurs : deux réductions qui comptent pour la cognition", "Benzodiazépines : la HAS recommande de proposer une stratégie d’arrêt après 30 jours de prise quotidienne ; arrêt progressif, au rythme choisi par la personne, de quelques semaines à un an ou plus ; en cas de signes de sevrage, revenir au palier précédent ; une baisse est déjà un succès (HAS, 2015). Correcteurs : leur bénéfice au long cours est discutable (Desmarais et al., 2012) ; une réduction progressive, sur quatre semaines dans une étude, a permis l’arrêt chez la plupart des personnes, sans retour notable des effets moteurs, avec une meilleure cognition (Ogino et al., 2011 ; Desmarais et al., 2014).");
  card(s, { x: X, y: 1.9, w: 5.8, h: 4.3, tone: "yellow", title: "Benzodiazépines et hypnotiques", titleSize: 21, bodySize: 19, body: [
    "Proposer un arrêt après 30 jours de prise quotidienne.",
    "Réduire progressivement, au rythme de la personne : de quelques semaines à un an.",
    "Signes de sevrage : revenir au palier précédent.",
    "Une baisse est déjà un succès (HAS, 2015)."
  ] });
  card(s, { x: X + 6.0, y: 1.9, w: 5.8, h: 4.3, tone: "violet", title: "Correcteurs anticholinergiques", titleSize: 21, bodySize: 19, body: [
    "Souvent poursuivis des années sans réévaluation.",
    "Réduction sur quelques semaines, s’il n’y a plus d’effets moteurs à corriger.",
    "Arrêt possible chez la plupart, avec une meilleure attention et une meilleure vitesse (Ogino et al., 2011 ; Desmarais et al., 2014)."
  ] });
}
{
  const s = content("Chapitre 4. Le traitement", "Chaque métier a un rôle dans une réduction", "Pour des soignants de toutes professions : chacun contribue. Insister sur les signes : le sevrage apparaît dans les jours qui suivent une baisse et s’atténue en quelques semaines ; les rechutes se regroupent plutôt dans les mois qui suivent (Horowitz et al., 2021). La décision et le plan écrit se font avec la personne et le psychiatre.");
  grid(s, {
    head: ["Qui", "Ce qu’il ou elle peut faire"],
    rows: [
      ["La personne", "Dire ce qu’elle ressent et souhaite ; tenir un journal des signes ; choisir le rythme"],
      ["Infirmier, infirmière", "Repérer somnolence, effets moteurs, signes précoces ; accompagner le calendrier"],
      ["Psychologue, neuropsychologue", "Évaluer la cognition avant et après la modification"],
      ["Pharmacien", "Calculer la charge anticholinergique ; proposer une forme buvable"],
      ["Psychiatre", "Proposer les options, prescrire, écrire le plan avec la personne"],
      ["Pair-aidant, proches", "Partager une expérience ; connaître les signes d’alerte (avec accord)"]
    ],
    rowH: 0.66
  });
}
{
  const s = content("Partie I. Cas fil rouge", "Mme L., trois mois plus tard : « plus réveillée »", "Cas fictif. Ce que l’équipe a proposé, avec elle : un médicament à la fois, en commençant par le correcteur, la charge la plus facile à alléger et la plus liée à sa plainte. Le correcteur a été arrêté en six semaines, sans retour des raideurs. La benzodiazépine du soir est réduite d’un quart toutes les trois semaines, avec un agenda du sommeil. L’antipsychotique sera rediscuté plus tard, si elle le souhaite. Comparer avec les propositions faites par la salle au début de la partie.");
  const steps = [
    { tone: "green", t: "Décidé ensemble", b: "Un médicament à la fois, un plan écrit, ses signes d’alerte, un filet de sécurité." },
    { tone: "violet", t: "Correcteur", b: "Arrêté en six semaines, sans retour des raideurs." },
    { tone: "yellow", t: "Benzodiazépine du soir", b: "Un quart de moins toutes les trois semaines, avec un agenda du sommeil." },
    { tone: "blue", t: "Et ensuite", b: "Bilan cognitif, puis remédiation cognitive : partie II." }
  ];
  steps.forEach((st, i) => card(s, { x: X + i * 2.98, y: 2.0, w: 2.8, h: 3.6, tone: st.tone, title: st.t, body: st.b, titleSize: 20, bodySize: 18, strong: i === 3 }));
  text(s, "« Je suis plus réveillée le matin. »", { x: X, y: 5.9, w: W, h: 0.55, fontFace: THEME.headFontFace, fontSize: 22, italic: true, color: C.accent3 });
}
{
  const s = content("Partie I", "Trois idées à retenir", "Faire reformuler par un participant avant d’afficher. Ces trois idées reviennent dans le quiz.");
  [
    ["Les outils ne sont que des outils", "La posture orientée rétablissement décide de leur utilité."],
    ["On part du projet de la personne", "On décide avec elle, on réévalue avec elle."],
    ["Le traitement se décide aussi ensemble", "Dose minimale efficace ; réduction proportionnelle, lente, un médicament à la fois."]
  ].forEach((r, i) => card(s, { x: X, y: 1.9 + i * 1.5, w: W, h: 1.32, tone: ["blue", "green", "yellow"][i], title: r[0], body: r[1], titleSize: 21, bodySize: 17 }));
}
const QUIZ1 = [
  { q: "Ce qui a d’abord permis à beaucoup de personnes de sortir de l’hôpital :", o: ["La loi de 1838 sur les asiles départementaux", "Les premiers antipsychotiques", "La loi handicap de 2005"], a: 1, why: "À partir de 1952, les antipsychotiques rendent les sorties possibles ; le secteur suit en 1960." },
  { q: "Le rétablissement personnel désigne :", o: ["Une vie choisie et porteuse de sens, même avec des symptômes", "L’absence de symptômes pendant deux ans", "Le retour au niveau de fonctionnement d’avant le premier épisode"], a: 0, why: "Il se distingue du rétablissement clinique, défini de l’extérieur par des critères." },
  { q: "Dans la décision partagée, le professionnel :", o: ["Choisit seul l’option la mieux étayée par les études", "Laisse la personne choisir seule", "Informe, explore les préférences, décide avec elle"], a: 2, why: "Échange d’informations, délibération, décision acceptée d’un commun accord (HAS, 2013)." },
  { q: "Un objectif bien formulé pour un PSI :", o: ["« Améliorer l’autonomie »", "« Réduire l’isolement social »", "« Faire mes courses seule chaque semaine d’ici deux mois »"], a: 2, why: "Choisi par la personne, concret, observable, daté." },
  { q: "On choisit un outil de réhabilitation à partir :", o: ["D’un besoin exprimé dans le plan de suivi", "Du diagnostic posé à l’admission", "Des places disponibles dans les groupes du service"], a: 0, why: "Un outil se choisit à partir d’un besoin, jamais l’inverse." },
  { q: "Quelle charge pèse le plus directement sur la mémoire ?", o: ["Une supplémentation en vitamine D", "Un correcteur anticholinergique", "Des séances d’activité physique adaptée"], a: 1, why: "Charge anticholinergique et cognition plus basse dans tous les domaines (Joshi et al., 2021)." },
  { q: "Principe hyperbolique : à chaque palier, on retire…", o: ["Un quart de la dose en cours", "La même quantité en milligrammes", "La moitié de la dose de départ, chaque semaine"], a: 0, why: "Les marches deviennent de plus en plus petites (Horowitz et al., 2021)." },
  { q: "Dans l’essai RADAR, la réduction progressive a entraîné :", o: ["Un meilleur fonctionnement social", "Autant de rechutes qu’avec le maintien, avec moins d’effets indésirables", "Plus de rechutes sévères, sans gain de fonctionnement"], a: 2, why: "Rechutes sévères 25 % contre 13 % (Moncrieff et al., 2023)." }
];
quizSlides("Partie I. Quiz", QUIZ1, "Quiz formatif, sans nom ni note. Laisser répondre seul, puis comparer avec le voisin.", "Corriger en expliquant chaque réponse ; revenir au chapitre concerné si la salle hésite.");
{
  const s = content("Partie I. Clôture", "Ce que nous avons vu, et ce qui vient", "Clôture de la partie I. Devoir utile : choisir une personne que vous accompagnez, relever ses médicaments sédatifs ou anticholinergiques, et préparer une question à lui poser sur ce qu’ils lui apportent et lui coûtent.");
  drawPlan(s, 5, { y0: 1.8, compact: true });
  card(s, { x: X, y: 6.15, w: W, h: 0.75, tone: "yellow", body: "À faire : pour une personne que vous accompagnez, relevez ses médicaments sédatifs ou anticholinergiques et préparez une question sur ce qu’ils lui apportent et lui coûtent.", bodySize: 15 });
}

/* ================================================================= PARTIE II */
sect("Partie II. Remédiation cognitive");
{
  const s = dark("Partie II", "La remédiation cognitive", "Annoncer la partie II : pourquoi la cognition compte, comment agit la remédiation, pour qui, comment on l’évalue et ce qu’elle apporte.");
  drawPlan(s, 5, { dark: true, y0: 2.75 });
}
const VF2 = [
  { q: "La remédiation cognitive consiste surtout à faire des exercices sur ordinateur, seul.", v: false, why: "Un thérapeute formé et actif, des stratégies et un travail de transfert font partie de la méthode." },
  { q: "L’effet sur la vie quotidienne est plus grand si la remédiation est intégrée à la réhabilitation.", v: true, why: "C’est l’un des modérateurs retrouvés par Vita et al. (2021)." },
  { q: "Une remédiation cognitive se propose seulement une fois tous les symptômes disparus.", v: false, why: "Des symptômes marqués n’empêchent pas d’en bénéficier (Vita et al., 2021) ; on la propose une fois stabilisé." },
  { q: "L’ERF-CS explore les répercussions des troubles de la cognition sociale au quotidien.", v: true, why: "14 questions, 4 domaines, cotées en fréquence et en pénibilité (Peyroux et Gaudelus)." }
];
vfQuestions("Partie II", VF2, "Même déroulé : seul, voisin, main levée, sans donner la réponse.");
vfAnswers("Partie II", VF2, "Commenter chaque réponse ; l’affirmation 4 sera reprise au chapitre 8.");
{
  const s = content("Partie II. Cas fil rouge", "Le bilan de Mme L. montre une lenteur, et un raisonnement préservé", "Cas fictif. Lire le bilan et ce qu’elle dit de son quotidien. Question : la remédiation cognitive est-elle indiquée ? Pour quels objectifs ? Garder les réponses : on les comparera après le chapitre 8.");
  card(s, { x: X, y: 1.85, w: 5.8, h: 4.3, tone: "violet", title: "Le bilan", titleSize: 20, bodySize: 19, body: [
    "Vitesse de traitement ralentie",
    "Attention et mémoire de travail fragiles",
    "Raisonnement préservé",
    "Difficulté à reconnaître la peur et la colère sur les visages"
  ] });
  card(s, { x: X + 6.0, y: 1.85, w: 5.8, h: 2.6, tone: "yellow", title: "Au quotidien", titleSize: 20, bodySize: 19, body: [
    "Oublie environ un rendez-vous sur trois.",
    "« Au travail, j’avais peur de ne pas tenir le rythme. »"
  ] });
  card(s, { x: X + 6.0, y: 4.65, w: 5.8, h: 1.5, tone: "blue", title: "À vous", titleSize: 20, bodySize: 19, body: "Une remédiation cognitive est-elle indiquée ? Pour quels objectifs ?" });
}
{
  const s = content("Partie II", "À la fin de cette partie, vous saurez…", "Les trois objectifs de la partie II.");
  [
    "expliquer pourquoi la cognition compte et comment agit la remédiation ;",
    "poser une indication et choisir un programme avec la personne ;",
    "évaluer avec l’ERF et l’ERF-CS, puis fixer des objectifs avec la personne."
  ].forEach((o, i) => {
    text(s, String(i + 1), { x: X, y: 2.0 + i * 1.35, w: 0.8, h: 0.9, fontFace: THEME.headFontFace, fontSize: 40, bold: true, color: C.accent1 });
    text(s, o, { x: X + 1.0, y: 2.15 + i * 1.35, w: 10.6, h: 0.9, fontSize: 21 });
  });
  foot(s, "Sigles : ERF, évaluation des répercussions fonctionnelles ; ERF-CS, échelle de répercussion fonctionnelle des troubles de la cognition sociale.");
}

/* ---------------- chapitre 5 */
planSlide(5, "Plan général", "Chapitre 5. Pourquoi la cognition compte", "Ouverture du chapitre 5.");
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
  const s = content("Chapitre 5. La cognition", "Une tâche ordinaire mobilise plusieurs fonctions à la fois", "Dérouler la vidéo : une tâche du quotidien décomposée en fonctions cognitives. Demander à la salle de citer une tâche de Mme L. qui mobilise la vitesse et l’attention : suivre le rythme au travail, ne pas oublier un rendez-vous. La plainte ne suffit pas : il faut une évaluation objective et fonctionnelle.");
  video(s, "tache-quotidienne", { x: X + 1.6, y: 1.8, w: 8.6 });
}

/* ---------------- chapitre 6 */
planSlide(6, "Plan général", "Chapitre 6. Les principes de la remédiation", "Fin du chapitre 5, ouverture du chapitre 6.");
{
  const s = content("Chapitre 6. Principes", "Restaurer, compenser, aménager : trois façons d’agir", "On restaure en entraînant la fonction ; on compense en contournant la difficulté par des stratégies et des aides externes ; on aménage l’environnement. La plupart des programmes combinent les trois. Exemple pour Mme L. : entraîner la vitesse, utiliser un agenda avec alarmes, poser ses clés au même endroit.");
  figure(s, "restaurer-compenser-amenager", { x: X + 1.4, y: 1.75, w: 9.0, h: 4.95, alt: "Restaurer : entraîner la fonction. Compenser : aides externes. Aménager : réduire la charge de l’environnement." });
}
{
  const s = content("Chapitre 6. Principes", "Quatre ingrédients font l’efficacité, et le transfert ne se fait pas tout seul", "Les quatre ingrédients consensuels : un thérapeute formé et actif, des exercices répétés et gradués, le développement de stratégies, des procédures de transfert vers la vie quotidienne (Bowie et al., 2020). Techniques clés : apprentissage sans erreur, étayage puis estompage des aides, verbalisation, questionnement métacognitif. La motivation est un ingrédient à part entière (Medalia et Saperstein, 2011). Le transfert se prépare dès le premier jour : objectifs fonctionnels, tâches à domicile, lien avec l’équipe et les proches.");
  const I = [
    { t: "Un thérapeute", b: "formé, actif, qui questionne", tone: "blue" },
    { t: "Des exercices", b: "répétés, gradués", tone: "yellow" },
    { t: "Des stratégies", b: "explicites, réutilisables", tone: "red" },
    { t: "Le transfert", b: "vers la vie réelle", tone: "green" }
  ];
  I.forEach((it, i) => card(s, { x: X + i * 2.98, y: 1.95, w: 2.8, h: 1.65, tone: it.tone, title: it.t, body: it.b, titleSize: 20, bodySize: 18, align: "center", strong: i === 3 }));
  figure(s, "transfert", { x: X + 1.6, y: 3.8, w: 8.6, h: 2.95, alt: "Transfert proche puis lointain, de l’exercice en séance à la vie quotidienne ; il se prépare dès le premier jour." });
  foot(s, "Note. D’après Bowie et al. (2020) et Medalia et Saperstein (2011).");
}

/* ---------------- chapitre 7 */
planSlide(7, "Plan général", "Chapitre 7. Les indications et les programmes", "Fin du chapitre 6, ouverture du chapitre 7.");
{
  const s = content("Chapitre 7. Indications", "On propose une remédiation quand un objectif bute sur une difficulté cognitive", "L’indication part d’une plainte, d’une observation ou d’un objectif du PSI qui bute sur une difficulté cognitive objectivée. On la propose en période stabilisée, après avoir allégé ce qui pèse sur la cognition (chapitre 4) (Franck, 2023). Ni un faible niveau d’études ni des symptômes marqués n’empêchent d’en bénéficier (Vita et al., 2021). Les recommandations européennes la recommandent pour les personnes ayant des troubles cognitifs (Vita et al., 2022).");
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
  const s = content("Chapitre 7. Programmes", "Le programme se choisit selon la cible et la personne", "Neurocognition : CRT, RECOS, NEAR, CIRCuiTS ; cognition sociale : Gaïa, RC2S, ToMRemed, SCIT ; biais de raisonnement : MCT ; approche intégrative : IPT. Aucun programme n’est « le meilleur » : RECOS et CRT ont une efficacité globalement comparable. On choisit à partir des fonctions altérées qui retentissent au quotidien, des objectifs et des préférences de la personne, puis selon les ressources disponibles. Pour Mme L. : RECOS (vitesse, attention) et un programme sur la reconnaissance des émotions, à discuter avec elle.");
  figure(s, "carte-programmes", { x: X + 1.0, y: 1.75, w: 9.8, h: 4.85, alt: "Programmes rangés par cible (neurocognition, cognition sociale, biais de raisonnement) et par format (individuel, groupe)." });
  foot(s, "Sigles : CRT, Cognitive Remediation Therapy ; RECOS, remédiation cognitive pour la schizophrénie ; MCT, entraînement métacognitif ; IPT, thérapie psychologique intégrée.");
}

/* ---------------- chapitre 8 */
planSlide(8, "Plan général", "Chapitre 8. Les étapes, dont l’évaluation", "Fin du chapitre 7, ouverture du chapitre 8.");
{
  const s = content("Chapitre 8. Étapes", "Dix étapes, de l’indication à la réévaluation", "Parcourir les dix étapes : indication ; information et psychoéducation sur la cognition ; évaluation ; restitution et deux ou trois objectifs avec ses mots ; choix du programme et du cadre ; séances ; transfert ; point intermédiaire ; réévaluation avec les mêmes outils ; compte rendu et mise à jour du PSI. La remédiation part d’un objectif et y revient.");
  figure(s, "dix-etapes", { x: X + 0.6, y: 1.85, w: 10.6, h: 4.8, alt: "Dix étapes : indication, information, évaluation, restitution et objectifs, programme et cadre, séances, transfert, point intermédiaire, réévaluation, compte rendu et suite du PSI." });
}
{
  const s = content("Chapitre 8. Évaluation", "On évalue à trois niveaux, et l’on finit par des objectifs", "Trois niveaux : les performances au bilan neuropsychologique, en période stabilisée, lues comme un profil de forces et de faiblesses ; les répercussions au quotidien avec l’ERF, l’ERF-CS et des mises en situation ; le vécu de la personne, sa plainte, ses priorités, sa motivation. On termine toujours par des objectifs formulés avec elle, et l’on refait les mêmes évaluations après le programme.");
  figure(s, "trois-niveaux-evaluation", { x: X + 1.4, y: 1.75, w: 9.0, h: 4.9, alt: "Performance au bilan, répercussions au quotidien (ERF, ERF-CS), vécu de la personne : trois niveaux qui convergent vers des objectifs formulés avec elle." });
  foot(s, "Sigles : ERF, évaluation des répercussions fonctionnelles ; ERF-CS, échelle de répercussion fonctionnelle des troubles de la cognition sociale.");
}
{
  const s = content("Chapitre 8. Évaluation", "L’ERF et l’ERF-CS recueillent les difficultés là où elles se vivent", "ERF (Vianin, 2017) : entretien semi-structuré sur le dernier mois, six domaines qui correspondent aux modules de RECOS ; la cotation s’appuie sur les réponses et sur l’observation ; il se conclut par la question décisive des priorités. ERF-CS (Peyroux et Gaudelus) : 14 questions, quatre domaines ; pour chaque réponse positive, demander des exemples concrets, puis coter la fréquence et la pénibilité de 1 à 5. L’ERF-CS est disponible sur le site du centre ressource.");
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
  const s = content("Partie II. Activité", "D’une réponse à l’ERF-CS à un objectif", "Activité en amphithéâtre : une minute seul, deux minutes avec le voisin, réponses à main levée. Exemple de reformulation : « Dans le bus, je voudrais pouvoir rester jusqu’à mon arrêt sans descendre avant, d’ici deux mois. » Rappeler les critères : choisi, concret, observable, daté.");
  card(s, { x: X, y: 1.9, w: W, h: 1.7, tone: "red", title: "Question 9 (style attributionnel), réponse de Mme L.", titleSize: 20, bodySize: 19, body: "« Dans le bus, j’ai l’impression que les gens m’en veulent ; alors je descends avant mon arrêt. »" });
  card(s, { x: X, y: 3.85, w: W, h: 1.6, tone: "blue", title: "À vous", titleSize: 20, bodySize: 18, body: "Formulez avec ses mots un objectif choisi, concret, observable et daté." });
  text(s, "Seul, puis avec votre voisin. Réponses à main levée.", { x: X, y: 5.75, w: W, h: 0.5, fontSize: 17, italic: true, color: C.text2 });
}
{
  const s = content("Partie II. Cas fil rouge", "Mme L. : la remédiation est indiquée, au service de son projet d’emploi", "Cas fictif. Grille ligne par ligne : enseignant, voisin, salle. Réponses possibles : va dans ce sens, un objectif d’emploi qui bute sur la lenteur, un traitement allégé, un raisonnement préservé ; va contre, rien de rédhibitoire ; attendu mais absent, l’ERF et l’ERF-CS, la mesure de sa motivation, l’articulation avec l’emploi accompagné.");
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
planSlide(9, "Plan général", "Chapitre 9. Efficacité et limites", "Fin du chapitre 8, ouverture du chapitre 9.");
{
  const s = content("Chapitre 9. Efficacité", "La remédiation améliore la cognition et le fonctionnement, modestement mais durablement", "Quatre méta-analyses concordent : effets petits à moyens sur la cognition (d de 0,29 à 0,45) et sur le fonctionnement (d de 0,2 à 0,4), durables (McGurk et al., 2007 ; Wykes et al., 2011 ; Vita et al., 2021 ; Lejeune et al., 2021). L’effet sur le fonctionnement est plus fort quand la remédiation est intégrée à la réhabilitation, fondée sur les stratégies, avec un thérapeute actif et formé (Vita et al., 2021).");
  figure(s, "meta-neurocognition", { x: X, y: 1.8, w: 7.2, h: 4.8, alt: "Tailles d’effet sur la cognition et le fonctionnement dans quatre méta-analyses, de 0,19 à 0,45." });
  card(s, { x: X + 7.5, y: 1.9, w: 4.3, h: 4.4, tone: "green", title: "Ce qui augmente l’effet", titleSize: 20, bodySize: 18, body: [
    "Intégrée à la réhabilitation",
    "Développement de stratégies",
    "Thérapeute formé et actif",
    "Travail de transfert"
  ] });
  foot(s, "Note. D’après McGurk et al. (2007), Wykes et al. (2011), Vita et al. (2021) et Lejeune et al. (2021).");
}
{
  const s = content("Chapitre 9. Limites", "Des limites à connaître : effets modestes, transfert, accès", "Les effets moyens sont modestes et variables d’une personne à l’autre. Le transfert vers la vie réelle ne se fait pas tout seul. L’accès reste insuffisant. Une charge anticholinergique élevée réduit le bénéfice (Vinogradov et al., 2009), d’où le chapitre 4. Le piège principal en pratique : des exercices sans objectif fonctionnel ni travail de transfert.");
  [
    { t: "Effets modestes et variables", b: "Un petit effet moyen, de grandes différences entre personnes.", tone: "yellow" },
    { t: "Un transfert à organiser", b: "Sans tâches à domicile ni lien avec la vie réelle, peu de bénéfice.", tone: "red" },
    { t: "Un accès inégal", b: "Thérapeutes formés et programmes encore inégalement répartis.", tone: "blue" },
    { t: "Une ordonnance à alléger", b: "La charge anticholinergique réduit le gain (Vinogradov et al., 2009).", tone: "violet" }
  ].forEach((c, i) => card(s, { x: X + (i % 2) * 6.0, y: 1.9 + Math.floor(i / 2) * 2.25, w: 5.8, h: 2.05, tone: c.tone, title: c.t, body: c.b, titleSize: 21, bodySize: 19 }));
}
{
  const s = content("Partie II. Cas fil rouge", "Mme L., six mois plus tard : un poste à temps partiel en vue", "Cas fictif. Elle a suivi les modules attention et vitesse de RECOS, avec des tâches à domicile ; un agenda numérique avec alarmes est entraîné en séance. En parallèle, l’emploi accompagné l’aide à préparer un poste à temps partiel. À la réévaluation : objectifs « rendez-vous » atteint, « rythme de travail » partiellement atteint. Le PSI est mis à jour avec elle.");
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
  const s = content("Partie II", "Trois idées à retenir", "Faire reformuler avant d’afficher.");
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
  const s = content("Partie II. Clôture", "Ce que nous avons vu", "Clôture de la partie II. Devoir utile : lire l’ERF-CS et repérer deux questions à poser dès demain à une personne que vous accompagnez.");
  drawPlan(s, "fin", { y0: 1.8, compact: true });
  card(s, { x: X, y: 6.15, w: W, h: 0.75, tone: "yellow", body: "À faire : lisez l’ERF-CS et repérez deux questions que vous pourriez poser dès demain à une personne que vous accompagnez.", bodySize: 15 });
}

/* ================================================================= CONCLUSION */
sect("Conclusion");
{
  const s = content("Conclusion", "Le parcours de Mme L. tient en une ligne : son projet, du début à la fin", "Récapituler le cas fictif : chaque étape a servi son projet. Revenir aux trois mots de l’introduction : le rétablissement est le but, la réhabilitation et la remédiation sont des moyens.");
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
  "Fett, A. K., et al. (2011). The relationship between neurocognition and social cognition with functional outcomes in schizophrenia. Neuroscience & Biobehavioral Reviews, 35(3), 573-588.",
  "Franck, N. (2018). Remédiation cognitive dans la schizophrénie. Santé mentale, 231.",
  "Franck, N. (dir.) (2023). Remédiation cognitive (3e éd.). Elsevier Masson.",
  "Green, M. F. (1996). What are the functional consequences of neurocognitive deficits in schizophrenia? American Journal of Psychiatry, 153(3), 321-330.",
  "HAS (2013). Patient et professionnels de santé : décider ensemble.",
  "HAS (2015). Arrêt des benzodiazépines et médicaments apparentés : démarche du médecin traitant en ambulatoire.",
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
  text(s, "Dr FENOHASINA T.J. Felicien, Psychiatre, Développeur d’application web", { x: X, y: 6.2, w: 10.8, h: 0.5, fontSize: 15, color: C.background2 });
}

/* ---------------------------------------------------------------- écriture */
(async () => {
  await pres.writeFile({ fileName: OUT });
  await appliquerTheme(OUT, THEME);
  console.log("écrit :", OUT);
})();
