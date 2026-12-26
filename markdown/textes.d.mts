import type { MdNode } from "../src/content/types";

export interface Texte {
  cle: string;
  sorte: "paragraphe" | "liste" | "titre" | "cellule";
  titre?: string;
  texte: string;
}
export function sha256(texte: string): string;
export function cle(texte: string): string;
export function normaliser(texte: string): string;
export function textesDe(corps: MdNode[]): Texte[];
export function adapter(corps: MdNode[], textes: Record<string, string>, langue: string): { nodes: MdNode[]; orphelins: number };
