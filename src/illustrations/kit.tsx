/*
 * Nécessaire de dessin des schémas et des animations.
 * Repère : unités du viewBox. Version large : 680 unités ; version étroite (téléphone) : 296.
 * Corps, couleurs, polices et rayons sont ceux de styles/jetons.css (voir styles/media.css). Les dessins restent à plat.
 * La version large ne s'affiche qu'à partir de 640 px et l'étroite tient dès 280 px : le texte le plus petit
 * (17 unités) reste donc à 16 px affichés au moins.
 */
import type { ReactNode } from "react";

export const W = 680;
export const WN = 296;

/** Teinte d'après les jetons --fig-1 à --fig-5 ; « neutre » : encre sur feuille. */
export type Tone = "fig1" | "fig2" | "fig3" | "fig4" | "fig5" | "neutre";
export type Pt = [number, number];
/** Les cinq corps des jetons. */
export type Size = 17 | 19 | 22 | 28 | 40;
const LEADING: Record<Size, number> = { 17: 22, 19: 24, 22: 28, 28: 34, 40: 46 };

/** Arrondi au centième : les fonctions trigonométriques peuvent différer d'un chiffre entre Node et le navigateur. */
export const r2 = (v: number) => Math.round(v * 100) / 100;

/* ---------------------------------------------------------------- temps (animations) */
export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
/** Avancement de 0 à 1 entre `start` et `start + dur` (secondes). */
export const prog = (t: number, start: number, dur = 0.6) => clamp01((t - start) / dur);
/** Accélération puis décélération douces. */
export const ease = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
/** Netteté d'un élément mis en retrait pendant la lecture (0) ou non (1) : à 0,85, son texte reste à 4,5:1. */
export const net = (p: number) => 0.85 + 0.15 * p;
/** Apparition (0 → 1) à partir de `start` ; ce qui est là dès le départ l'est dès la première image. */
export const fade = (t: number, start: number, dur = 0.6) => (start <= 0 ? 1 : ease(prog(t, start, dur)));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

/* ---------------------------------------------------------------- texte */
interface TxtProps {
  x: number;
  y: number;
  /** Une ligne (children) ou plusieurs (lines) ; y est la ligne de base de la première. */
  children?: ReactNode;
  lines?: string[];
  size?: Size;
  /** Police des titres (Jost). */
  title?: boolean;
  bold?: boolean;
  italic?: boolean;
  muted?: boolean;
  /** Texte clair, sur un aplat plein. */
  invert?: boolean;
  tone?: Tone;
  anchor?: "start" | "middle" | "end";
  opacity?: number;
}

export function Txt({ x, y, children, lines, size = 17, title, bold, italic, muted, invert, tone, anchor = "middle", opacity }: TxtProps) {
  const cls = `f-txt${title ? " f-titre" : ""}${muted ? " f-2" : ""}${tone ? ` f-ton ton-${tone}` : ""}${invert ? " f-inv" : ""}`;
  const attrs = { className: cls, fontSize: size, fontWeight: bold ? 700 : title ? 600 : 400, fontStyle: italic ? "italic" : undefined, textAnchor: anchor };
  if (!lines)
    return (
      <text x={r2(x)} y={r2(y)} opacity={opacity} {...attrs}>
        {children}
      </text>
    );
  return (
    <g opacity={opacity}>
      {lines.map((l, i) => (
        <text key={i} x={r2(x)} y={r2(y + i * LEADING[size])} {...attrs}>
          {l}
        </text>
      ))}
    </g>
  );
}

/* ---------------------------------------------------------------- cadres */
export type Variant = "pale" | "plein" | "contour" | "tirets";

interface CardContent {
  /** Lignes du titre (Jost) */
  title?: string[];
  /** Lignes du texte ; une ligne vide sépare deux groupes. */
  text?: string[];
  /** Pied, en italique : qui s'en charge, d'où vient le mot */
  foot?: string[];
  titleSize?: 17 | 19 | 22;
}

interface CardProps extends CardContent {
  x: number;
  y: number;
  w: number;
  h?: number;
  tone?: Tone;
  variant?: Variant;
  align?: "start" | "middle";
  /** Contenu en haut du cadre (rangée de cadres de même hauteur) ou centré. */
  top?: boolean;
  opacity?: number;
}

const PADY = 13;
const PADX = 14;
const GAP = 12;

function contentH({ title = [], text = [], foot = [], titleSize = 19 }: CardContent) {
  const t = title.length * LEADING[titleSize];
  const b = text.reduce((a, l) => a + (l ? LEADING[17] : GAP), 0);
  const f = foot.length * LEADING[17];
  return t + b + f + (t && b ? 3 : 0) + (f && (t || b) ? 6 : 0);
}
/** Hauteur d'un cadre d'après son contenu. */
export const cardH = (c: CardContent) => contentH(c) + PADY * 2;

export function Card({ x, y, w, h, tone = "neutre", variant = "pale", title = [], text = [], foot = [], titleSize = 19, align = "middle", top, opacity }: CardProps) {
  const content = { title, text, foot, titleSize };
  const height = h ?? cardH(content);
  const tx = align === "middle" ? x + w / 2 : x + PADX;
  const invert = variant === "plein";
  const lh = LEADING[titleSize];
  let cy = top ? y + PADY : y + (height - contentH(content)) / 2;
  const rows: ReactNode[] = [];
  title.forEach((l, i) => {
    rows.push(
      <Txt key={`t${i}`} x={tx} y={cy + lh * 0.74} size={titleSize} title anchor={align} invert={invert} tone={invert || tone === "neutre" ? undefined : tone}>
        {l}
      </Txt>
    );
    cy += lh;
  });
  if (title.length && text.length) cy += 3;
  text.forEach((l, i) => {
    if (l)
      rows.push(
        <Txt key={`l${i}`} x={tx} y={cy + LEADING[17] * 0.74} anchor={align} muted={!invert} invert={invert}>
          {l}
        </Txt>
      );
    cy += l ? LEADING[17] : GAP;
  });
  if (foot.length && (title.length || text.length)) cy += 6;
  foot.forEach((l, i) => {
    rows.push(
      <Txt key={`f${i}`} x={tx} y={cy + LEADING[17] * 0.74} anchor={align} italic muted={!invert} invert={invert}>
        {l}
      </Txt>
    );
    cy += LEADING[17];
  });
  return (
    <g opacity={opacity}>
      <rect x={r2(x)} y={r2(y)} width={r2(w)} height={r2(height)} rx={height > 48 ? 10 : 6} className={`f-card f-card--${variant} ton-${tone}`} />
      {rows}
    </g>
  );
}

/** Numéro (ou lettre, ou coche) dans un disque. */
export function Num({ x, y, n, tone = "fig1", off, opacity }: { x: number; y: number; n: ReactNode; tone?: Tone; /** disque vide : pas encore atteint */ off?: boolean; opacity?: number }) {
  return (
    <g opacity={opacity}>
      <circle cx={r2(x)} cy={r2(y)} r={15} className={`f-num ton-${tone}${off ? " is-off" : ""}`} />
      <Txt x={x} y={y + 6} title invert={!off}>
        {n}
      </Txt>
    </g>
  );
}

/* ---------------------------------------------------------------- liaisons */
const dist = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const toward = (a: Pt, b: Pt, d: number): Pt => {
  const k = d / (dist(a, b) || 1);
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
};

/** La ligne brisée aux angles arrondis, en une suite de points. */
function rounded(pts: Pt[], radius: number): Pt[] {
  const out: Pt[] = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const v = pts[i];
    const r = Math.min(radius, dist(pts[i - 1], v) / 2, dist(v, pts[i + 1]) / 2);
    const a = toward(v, pts[i - 1], r);
    const b = toward(v, pts[i + 1], r);
    for (let k = 0; k <= 8; k++) {
      const s = k / 8;
      out.push([(1 - s) ** 2 * a[0] + 2 * (1 - s) * s * v[0] + s * s * b[0], (1 - s) ** 2 * a[1] + 2 * (1 - s) * s * v[1] + s * s * b[1]]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

const HEAD = 10;
function headPath(tip: Pt, from: Pt) {
  const base = toward(tip, from, HEAD);
  const nx = (base[1] - tip[1]) / HEAD;
  const ny = (tip[0] - base[0]) / HEAD;
  const f = (x: number, y: number) => `${x.toFixed(1)} ${y.toFixed(1)}`;
  return `M${f(tip[0], tip[1])} L${f(base[0] + nx * 5.5, base[1] + ny * 5.5)} L${f(base[0] - nx * 5.5, base[1] - ny * 5.5)} Z`;
}

/**
 * Liaison entre deux éléments : droite ou coudée, avec une pointe pleine au bout (ou aux deux bouts).
 * La pointe tombe exactement sur le dernier point. `progress` (0 → 1) trace la liaison peu à peu.
 */
export function Wire({
  pts,
  tone = "neutre",
  heads = "end",
  dashed,
  progress = 1,
  width = 2,
  radius = 12,
  opacity
}: {
  pts: Pt[];
  tone?: Tone;
  heads?: "end" | "both" | "none";
  dashed?: boolean;
  progress?: number;
  width?: number;
  radius?: number;
  opacity?: number;
}) {
  if (progress <= 0) return null;
  const all = rounded(pts, radius);
  const total = all.slice(1).reduce((a, p, i) => a + dist(all[i], p), 0);
  let left = total * clamp01(progress);
  const path: Pt[] = [all[0]];
  for (let i = 1; i < all.length && left > 0; i++) {
    const d = dist(all[i - 1], all[i]);
    path.push(d <= left ? all[i] : toward(all[i - 1], all[i], left));
    left -= d;
  }
  if (path.length < 2) return null;
  const end = path[path.length - 1];
  const before = path[path.length - 2];
  const withEnd = heads !== "none" && total * progress > HEAD;
  const withStart = heads === "both" && withEnd;
  // le trait s'arrête à la base de la pointe, pour que celle-ci reste nette
  const line = path.slice();
  if (withEnd) line[line.length - 1] = toward(end, before, Math.min(HEAD * 0.8, dist(before, end) * 0.9));
  if (withStart) line[0] = toward(path[0], path[1], Math.min(HEAD * 0.8, dist(path[0], path[1]) * 0.9));
  return (
    <g className={`f-wire ton-${tone}`} opacity={opacity}>
      <path d={line.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ")} strokeWidth={width} strokeDasharray={dashed ? "6 5" : undefined} />
      {withEnd && <path d={headPath(end, before)} className="f-head" />}
      {withStart && <path d={headPath(path[0], path[1])} className="f-head" />}
    </g>
  );
}

/* ---------------------------------------------------------------- cadre de figure */
/**
 * Cadre de figure accessible : titre et description lus par les lecteurs d'écran.
 * Le titre est aussi affiché au-dessus du dessin, pour que le schéma se comprenne seul.
 * `narrow` : la même figure recomposée en hauteur, affichée quand la place manque pour lire la version large.
 */
export function Svg({ id, h, title, desc, children, narrow }: { id: string; h: number; title: string; desc: string; children: ReactNode; narrow: { h: number; children: ReactNode } }) {
  return (
    <>
      <p className="fig__title" aria-hidden="true">
        {title}
      </p>
      <div className="fig__scroll">
        <svg viewBox={`0 0 ${W} ${h}`} role="img" aria-labelledby={`${id}-t ${id}-d`} className="fig-svg fig-svg--wide">
          <title id={`${id}-t`}>{title}</title>
          <desc id={`${id}-d`}>{desc}</desc>
          {children}
        </svg>
        <svg viewBox={`0 0 ${WN} ${narrow.h}`} role="img" aria-labelledby={`${id}-nt ${id}-nd`} className="fig-svg fig-svg--narrow">
          <title id={`${id}-nt`}>{title}</title>
          <desc id={`${id}-nd`}>{desc}</desc>
          {narrow.children}
        </svg>
      </div>
    </>
  );
}

/* ---------------------------------------------------------------- courbes */
/** Densité de la loi normale. */
export const normalPdf = (x: number, mu = 0, sd = 1) => Math.exp(-0.5 * ((x - mu) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI));

/** Tracé d'une courbe y = f(x) dans un cadre (x0, y0, largeur, hauteur) avec des bornes de données. */
export function curvePath(f: (x: number) => number, dom: [number, number], range: [number, number], box: [number, number, number, number], n = 120, close = false) {
  const [x0, y0, w, h] = box;
  const sx = (x: number) => r2(x0 + ((x - dom[0]) / (dom[1] - dom[0])) * w);
  const sy = (y: number) => r2(y0 + h - ((y - range[0]) / (range[1] - range[0])) * h);
  let d = "";
  for (let i = 0; i <= n; i++) {
    const x = dom[0] + ((dom[1] - dom[0]) * i) / n;
    d += `${i === 0 ? "M" : "L"}${sx(x).toFixed(1)} ${sy(f(x)).toFixed(1)} `;
  }
  if (close) d += `L${sx(dom[1]).toFixed(1)} ${sy(range[0]).toFixed(1)} L${sx(dom[0]).toFixed(1)} ${sy(range[0]).toFixed(1)} Z`;
  return { d, sx, sy };
}
