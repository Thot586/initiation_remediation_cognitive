/*
 * Petit nécessaire de dessin pour les schémas et les animations.
 * Les couleurs passent par les variables CSS du thème (clair ou sombre) : voir styles/media.css.
 * Repère : unités du viewBox. Variantes étroites : 17 unités au moins, soit 16 px à 320 px de large.
 * Variantes larges : la feuille de style pose --fig-min à l'écran (ni l'impression ni les vidéos).
 */
import { createContext, useContext, type CSSProperties, type ReactNode } from "react";
import type { Shape } from "../types";
import { shapeElement } from "../components/ui/Token";

export type Tone = "blue" | "yellow" | "red" | "green" | "violet" | "ink" | "plain" | "before" | "after";

/** Arrondi au centième : les fonctions trigonométriques peuvent différer d'un chiffre entre Node et le navigateur. */
export const r2 = (v: number) => Math.round(v * 100) / 100;

/* ---------------------------------------------------------------- temps (animations) */
export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
/** Avancement de 0 à 1 entre `start` et `start + dur` (secondes). */
export const prog = (t: number, start: number, dur = 0.6) => clamp01((t - start) / dur);
/** Accélération puis décélération douces. */
export const ease = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
/** Apparition progressive (0 → 1) à partir de `start`. */
export const fade = (t: number, start: number, dur = 0.6) => ease(prog(t, start, dur));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
/** Apparition puis disparition : visible entre `a` et `b`. */
export const window01 = (t: number, a: number, b: number, dur = 0.5) => Math.min(fade(t, a, dur), 1 - fade(t, b - dur, dur));

/* ---------------------------------------------------------------- tailles du texte */
/** Plancher du texte des variantes étroites (0 : version large). */
export const TextMin = createContext(0);
export const NARROW_MIN = 17;
const textSize = (v: number) => ({ fontSize: r2(v), style: { fontSize: `max(var(--fig-min, 0px), ${r2(v)}px)` } });
/** Hauteur d'un cadre étroit selon ses lignes de titre, de texte et de pied. */
export const boxH = (titles: number, lines = 0, foot = 0) => titles * 23 + lines * 22 + (foot ? foot * 22 + 10 : 0) + 18;

/* ---------------------------------------------------------------- formes */
interface BoxProps {
  x: number;
  y: number;
  w: number;
  h: number;
  tone?: Tone;
  /** Lignes du titre (gras) */
  title?: string[];
  /** Lignes du texte secondaire */
  lines?: string[];
  size?: number;
  r?: number;
  dashed?: boolean;
  opacity?: number;
  /** Mise en avant (contour épais) */
  strong?: boolean;
  align?: "middle" | "start";
  className?: string;
  /** Pied du cadre, en italique discret (qui s'en charge, d'où vient le mot…) */
  foot?: string[];
}

/** Cadre arrondi avec un titre et quelques lignes de texte, centrés verticalement. */
export function Box({ x: x0, y: y0, w, h, tone = "plain", title = [], lines = [], size = 16, r = 12, dashed, opacity = 1, strong, align = "middle", className, foot = [] }: BoxProps) {
  const x = r2(x0);
  const y = r2(y0);
  const min = useContext(TextMin);
  const big = min ? Math.max(size, min + 1) : size;
  const lh = big * 1.28;
  const sub = Math.max(big * 0.86, min);
  const slh = sub * 1.3;
  const fs = min ? sub : Math.max(sub * 0.94, 13);
  const flh = fs * 1.28;
  const footH = foot.length ? foot.length * flh + 10 : 0;
  const total = title.length * lh + lines.length * slh;
  let cy = r2(y + (h - footH) / 2 - total / 2 + big * 0.82 + (foot.length ? 4 : 0));
  const tx = align === "middle" ? x + w / 2 : x + (min ? 12 : 16);
  return (
    <g opacity={opacity} className={className}>
      <rect x={x} y={y} width={w} height={h} rx={r} className={`fig-box fig-${tone}${strong ? " is-strong" : ""}`} strokeDasharray={dashed ? "6 5" : undefined} />
      <g className={`fig-text fig-boxtext fig-${tone}`} textAnchor={align}>
        {title.map((l, i) => (
          <text key={`t${i}`} x={tx} y={r2((cy += i === 0 ? 0 : lh))} {...textSize(big)} fontWeight={700}>
            {l}
          </text>
        ))}
        {lines.map((l, i) => {
          cy += i === 0 && title.length ? lh * 0.95 : i === 0 ? 0 : slh;
          return (
            <text key={`l${i}`} x={tx} y={r2(cy)} {...textSize(sub)} className="fig-sub">
              {l}
            </text>
          );
        })}
        {foot.map((l, i) => (
          <text key={`f${i}`} x={tx} y={r2(y + h - 12 - (foot.length - 1 - i) * flh)} {...textSize(fs)} fontStyle="italic" className="fig-sub fig-foot">
            {l}
          </text>
        ))}
      </g>
    </g>
  );
}

/** Texte libre (une ou plusieurs lignes). */
export function Label({
  x: x0,
  y: y0,
  children,
  lines,
  size = 15,
  weight = 400,
  anchor = "middle",
  muted,
  opacity = 1,
  italic
}: {
  x: number;
  y: number;
  children?: ReactNode;
  lines?: string[];
  size?: number;
  weight?: number;
  anchor?: "start" | "middle" | "end";
  muted?: boolean;
  opacity?: number;
  italic?: boolean;
}) {
  const big = Math.max(size, useContext(TextMin));
  const cls = `fig-text${muted ? " fig-sub" : ""}`;
  const x = r2(x0);
  const y = r2(y0);
  if (lines)
    return (
      <g className={cls} opacity={opacity} textAnchor={anchor} fontStyle={italic ? "italic" : undefined}>
        {lines.map((l, i) => (
          <text key={i} x={x} y={r2(y + i * big * 1.3)} {...textSize(big)} fontWeight={weight}>
            {l}
          </text>
        ))}
      </g>
    );
  return (
    <text x={x} y={y} {...textSize(big)} fontWeight={weight} textAnchor={anchor} className={cls} opacity={opacity} fontStyle={italic ? "italic" : undefined}>
      {children}
    </text>
  );
}

/** Pastille ronde numérotée. */
export function Badge({ x: x0, y: y0, n, r = 14, tone = "ink", opacity = 1 }: { x: number; y: number; n: ReactNode; r?: number; tone?: Tone; opacity?: number }) {
  const min = useContext(TextMin);
  const x = r2(x0);
  const y = r2(y0);
  const fs = Math.max(r * 1.05, 13, min);
  return (
    <g opacity={opacity} className={`fig-badgeg fig-${tone}`}>
      <circle cx={x} cy={y} r={min ? Math.max(r, 13) : r} className="fig-badge" />
      <text x={x} y={r2(y + fs * 0.34)} {...textSize(fs)} fontWeight={700} textAnchor="middle" className="fig-badge__t">
        {n}
      </text>
    </g>
  );
}

/** Jeton géométrique des chapitres, centré en (x, y). */
export function Glyph({ shape, x, y, size = 32, tone = "ink", opacity = 1, filled = true }: { shape: Shape; x: number; y: number; size?: number; tone?: Tone; opacity?: number; filled?: boolean }) {
  const k = size / 32;
  return (
    <g transform={`translate(${r2(x - size / 2)} ${r2(y - size / 2)}) scale(${r2(k)})`} opacity={opacity} className={`fig-shape fig-${tone}${filled ? "" : " is-empty"}`} strokeWidth={2 / k}>
      {shapeElement(shape)}
    </g>
  );
}

/* ---------------------------------------------------------------- flèches */
type Pt = [number, number];

function head(tip: Pt, from: Pt, size: number) {
  const a = Math.atan2(tip[1] - from[1], tip[0] - from[0]);
  const p1: Pt = [tip[0] - size * Math.cos(a - 0.45), tip[1] - size * Math.sin(a - 0.45)];
  const p2: Pt = [tip[0] - size * Math.cos(a + 0.45), tip[1] - size * Math.sin(a + 0.45)];
  return `M${p1[0].toFixed(1)} ${p1[1].toFixed(1)} L${tip[0].toFixed(1)} ${tip[1].toFixed(1)} L${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
}

/**
 * Flèche droite ou courbe (bend : décalage du point de contrôle, en unités).
 * `progress` (0 → 1) dessine la flèche progressivement.
 */
export function Arrow({
  from,
  to,
  bend = 0,
  tone = "ink",
  width = 2.2,
  dashed,
  progress = 1,
  both,
  size = 10,
  opacity = 1
}: {
  from: Pt;
  to: Pt;
  bend?: number;
  tone?: Tone;
  width?: number;
  dashed?: boolean;
  progress?: number;
  both?: boolean;
  size?: number;
  opacity?: number;
}) {
  if (progress <= 0) return null;
  const mx = (from[0] + to[0]) / 2;
  const my = (from[1] + to[1]) / 2;
  const len = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
  const nx = -(to[1] - from[1]) / len;
  const ny = (to[0] - from[0]) / len;
  const c: Pt = [mx + nx * bend, my + ny * bend];
  // point courant sur la courbe de Bézier quadratique
  const q = (s: number): Pt => [
    (1 - s) * (1 - s) * from[0] + 2 * (1 - s) * s * c[0] + s * s * to[0],
    (1 - s) * (1 - s) * from[1] + 2 * (1 - s) * s * c[1] + s * s * to[1]
  ];
  const p = clamp01(progress);
  const end = q(p);
  const before = q(Math.max(0, p - 0.06));
  const start = q(Math.min(1, 0.06));
  const d = `M${from[0].toFixed(1)} ${from[1].toFixed(1)} Q${c[0].toFixed(1)} ${c[1].toFixed(1)} ${to[0].toFixed(1)} ${to[1].toFixed(1)}`;
  return (
    <g className={`fig-arrow fig-${tone}`} strokeWidth={width} opacity={opacity}>
      <path d={d} pathLength={1} strokeDasharray={dashed ? undefined : `${r2(p)} 1`} style={dashed ? { strokeDasharray: "6 6" } : undefined} fill="none" />
      {p > 0.15 && <path d={head(end, before, size)} fill="none" />}
      {both && p >= 1 && <path d={head(from, start, size)} fill="none" />}
    </g>
  );
}

/** Largeur des variantes étroites (téléphone). */
export const NARROW_W = 320;

/**
 * Cadre de figure accessible : titre et description lus par les lecteurs d'écran.
 * Le titre est aussi affiché au-dessus du dessin, pour que le schéma se comprenne seul.
 * `narrow` : la même figure recomposée en hauteur, affichée quand la place manque pour lire la version large.
 */
export function Svg({
  w,
  h,
  title,
  desc,
  children,
  id,
  narrow
}: {
  w: number;
  h: number;
  title: string;
  desc: string;
  children: ReactNode;
  id: string;
  narrow?: { h: number; w?: number; children: ReactNode };
}) {
  return (
    <>
      <p className="fig__title" aria-hidden="true">
        {title}
      </p>
      <div className="fig__scroll">
        <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-labelledby={`${id}-t ${id}-d`} className={`fig-svg fig-svg--wide${narrow ? " has-narrow" : ""}`} style={{ "--vbh": h } as CSSProperties}>
          <title id={`${id}-t`}>{title}</title>
          <desc id={`${id}-d`}>{desc}</desc>
          {children}
        </svg>
        {narrow && (
          <svg viewBox={`0 0 ${narrow.w ?? NARROW_W} ${narrow.h}`} role="img" aria-labelledby={`${id}-nt ${id}-nd`} className="fig-svg fig-svg--narrow">
            <title id={`${id}-nt`}>{title}</title>
            <desc id={`${id}-nd`}>{desc}</desc>
            <TextMin.Provider value={NARROW_MIN}>{narrow.children}</TextMin.Provider>
          </svg>
        )}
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
  const sx = (x: number) => x0 + ((x - dom[0]) / (dom[1] - dom[0])) * w;
  const sy = (y: number) => y0 + h - ((y - range[0]) / (range[1] - range[0])) * h;
  let d = "";
  for (let i = 0; i <= n; i++) {
    const x = dom[0] + ((dom[1] - dom[0]) * i) / n;
    d += `${i === 0 ? "M" : "L"}${sx(x).toFixed(1)} ${sy(f(x)).toFixed(1)} `;
  }
  if (close) d += `L${sx(dom[1]).toFixed(1)} ${sy(range[0]).toFixed(1)} L${sx(dom[0]).toFixed(1)} ${sy(range[0]).toFixed(1)} Z`;
  return { d, sx, sy };
}
