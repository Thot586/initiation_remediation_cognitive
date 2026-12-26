import type { ComponentType } from "react";
import { EffectSize, ScoreConverter } from "./Scores";
import { DiceGame, ErfcsSimulator, ProgramChooser } from "./Tools";
import { Warmup } from "./Warmup";

const WIDGETS: Record<string, ComponentType> = {
  warmup: Warmup,
  converter: ScoreConverter,
  effect: EffectSize,
  dice: DiceGame,
  erfcs: ErfcsSimulator,
  chooser: ProgramChooser
};

/** Outil interactif inséré dans le cours, désigné par son nom. */
export function Widget({ name }: { name: string }) {
  const W = WIDGETS[name];
  return <div className={`widget widget--${name}`}>{W ? <W /> : <p>Outil introuvable : {name}.</p>}</div>;
}
