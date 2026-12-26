/* Les images des pièces (public/pieces, 360 × 353) ont un vide au-dessus de l'objet, plus grand pour un objet plat.
   Chacune est montrée à partir du haut de son objet, pour qu'il remplisse sa niche. */

/** Haut de l'objet dans l'image, en points ; une pièce absente d'ici est montrée en entier. */
const HAUTS: Record<string, number> = {
  balance: 32,
  "boite-a-outils": 49,
  calendrier: 73,
  chevalet: 22,
  connaissances: 4,
  entretien: 15,
  loupe: 133,
  maison: 86,
  medicaments: 29,
  miroir: 42,
  rouages: 23,
  "tableau-de-choix": 43
};
const BAS = 343;
const MARGE = 6;

export function Piece({ nom }: { nom: string }) {
  const haut = Math.max(0, (HAUTS[nom] ?? 0) - MARGE);
  return (
    <svg className="piece" viewBox={haut ? `10 ${haut} 340 ${BAS - haut}` : "0 0 360 353"} aria-hidden="true">
      <image href={`pieces/${nom}.webp`} width="360" height="353" />
    </svg>
  );
}
