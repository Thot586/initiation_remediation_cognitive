/** Fonction d'erreur (approximation d'Abramowitz et Stegun, erreur < 1,5 × 10⁻⁷). */
export function erf(x: number) {
  const s = Math.sign(x);
  const a = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * a);
  const y = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a);
  return s * y;
}

/** Fonction de répartition de la loi normale centrée réduite. */
export const normalCdf = (z: number) => 0.5 * (1 + erf(z / Math.SQRT2));

/** Densité de la loi normale (non normalisée à 1 : sommet à 1). */
export const bell = (x: number, mean = 0) => Math.exp(-((x - mean) ** 2) / 2);

/** Chemin SVG d'une courbe en cloche, fermée sur l'axe si `closed`. */
export function bellPath(opts: {
  from: number;
  to: number;
  mean?: number;
  x: (v: number) => number;
  y: (h: number) => number;
  closed?: boolean;
  step?: number;
}) {
  const { from, to, mean = 0, x, y, closed = false, step = 0.05 } = opts;
  let d = closed ? `M${x(from).toFixed(1)} ${y(0).toFixed(1)}` : "";
  for (let v = from; v <= to + 1e-9; v += step) {
    d += `${d ? "L" : "M"}${x(v).toFixed(1)} ${y(bell(v, mean)).toFixed(1)}`;
  }
  if (closed) d += `L${x(to).toFixed(1)} ${y(0).toFixed(1)}Z`;
  return d;
}
