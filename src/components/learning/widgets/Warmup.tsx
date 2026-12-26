import { useEffect, useRef, useState } from "react";
import { cx, plural } from "../../../lib/text";
import { Button, ButtonLink, ButtonRow } from "../../ui/Button";
import { routeHref } from "../../../lib/router";
import { Meter } from "../../quiz/Meter";

const DURATION = 20_000;
interface PhaseResult {
  ok: number;
  ko: number;
  target: number;
}

const draw = () => {
  const nums: number[] = [];
  while (nums.length < 24) {
    const n = 10 + Math.floor(Math.random() * 89);
    if (!nums.includes(n)) nums.push(n);
  }
  return nums;
};

/** Échauffement « pairs puis impairs » : attention sélective, mémoire de travail, flexibilité. */
export function Warmup() {
  const [stage, setStage] = useState<"intro" | 0 | 1 | "debrief">("intro");
  const [verbal, setVerbal] = useState(false);
  const [results, setResults] = useState<PhaseResult[]>([]);
  const start = (v: boolean) => {
    setVerbal(v);
    setResults([]);
    setStage(0);
  };
  const rule = stage === 0 ? "Touchez les nombres pairs." : stage === 1 ? "Nouvelle règle : touchez maintenant les nombres impairs." : "";
  return (
    <div className="warmup">
      <p className="visually-hidden" role="status">
        {rule}
      </p>
      {stage === "intro" && (
        <>
          <p>Deux consignes, vingt secondes chacune. Touchez les bons nombres le plus vite possible, sans vous tromper.</p>
          <ButtonRow>
            <Button icon="play" onClick={() => start(false)}>
              Lancer l’échauffement
            </Button>
            <Button variant="ghost" onClick={() => start(true)}>
              Essayer avec une stratégie
            </Button>
          </ButtonRow>
          <p className="small">Avec une stratégie : vous répéterez la consigne à voix basse pendant l’exercice.</p>
        </>
      )}
      {(stage === 0 || stage === 1) && (
        <Phase
          key={stage}
          even={stage === 0}
          verbal={verbal}
          onEnd={(r) => {
            setResults((x) => [...x, r]);
            window.setTimeout(() => setStage(stage === 0 ? 1 : "debrief"), 500);
          }}
        />
      )}
      {stage === "debrief" && results.length === 2 && <Debrief a={results[0]} b={results[1]} verbal={verbal} onAgain={() => start(true)} />}
    </div>
  );
}

function Phase({ even, verbal, onEnd }: { even: boolean; verbal: boolean; onEnd: (r: PhaseResult) => void }) {
  const [nums] = useState(draw);
  const [picked, setPicked] = useState<Record<number, "ok" | "ko">>({});
  const [left, setLeft] = useState(1);
  const ended = useRef(false);
  const first = useRef<HTMLButtonElement>(null);
  const target = nums.filter((n) => (n % 2 === 0) === even).length;
  const ok = Object.values(picked).filter((v) => v === "ok").length;
  const ko = Object.values(picked).filter((v) => v === "ko").length;

  const end = () => {
    if (ended.current) return;
    ended.current = true;
    onEnd({ ok, ko, target });
  };
  useEffect(() => {
    first.current?.focus();
    const t0 = Date.now();
    const id = window.setInterval(() => {
      const p = Math.max(0, 1 - (Date.now() - t0) / DURATION);
      setLeft(p);
    }, 100);
    return () => window.clearInterval(id);
  }, []);
  useEffect(() => {
    if (left <= 0 || ok >= target) end();
  });

  return (
    <>
      <p className="warmup__instr">
        {even ? (
          <>
            Touchez les nombres <b>pairs</b>.
          </>
        ) : (
          <>
            Nouvelle règle : touchez maintenant les nombres <b>impairs</b>.
          </>
        )}
        {verbal && <span className="small warmup__say">Dites-vous à voix basse : « {even ? "pair… pair…" : "impair… impair…"} »</span>}
      </p>
      <p className="warmup__timer">
        <Meter value={left} />
        <span aria-hidden="true">{Math.ceil((left * DURATION) / 1000)} s</span>
      </p>
      <div className="warmup__grid lx-plateau">
        {nums.map((n, i) => (
          <button
            key={n}
            ref={i === 0 ? first : undefined}
            type="button"
            className={cx("wnum lx-onglet", picked[n] && `is-${picked[n]}`)}
            aria-pressed={!!picked[n]}
            disabled={ended.current}
            onClick={() => {
              if (picked[n] || ended.current) return;
              setPicked({ ...picked, [n]: (n % 2 === 0) === even ? "ok" : "ko" });
            }}
          >
            {n}
            {picked[n] && <span className="visually-hidden">{picked[n] === "ok" ? " : juste" : " : erreur"}</span>}
          </button>
        ))}
      </div>
    </>
  );
}

function Debrief({ a, b, verbal, onAgain }: { a: PhaseResult; b: PhaseResult; verbal: boolean; onAgain: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => box.current?.focus(), []);
  return (
    <div className="result" ref={box} tabIndex={-1}>
      <div className="warmup__score">
        <span>
          <b>
            {a.ok}/{a.target}
          </b>
          pairs trouvés, {plural(a.ko, "erreur", "erreurs")}
        </span>
        <span>
          <b>
            {b.ok}/{b.target}
          </b>
          impairs trouvés, {plural(b.ko, "erreur", "erreurs")}
        </span>
      </div>
      <p>Ce que vous venez de mobiliser :</p>
      <ul>
        <li>
          <b>Attention sélective</b> : repérer les cibles parmi des distracteurs.
        </li>
        <li>
          <b>Mémoire de travail</b> : garder la consigne en tête pendant la recherche.
        </li>
        <li>
          <b>Flexibilité</b> : abandonner la première règle pour la seconde.{" "}
          {b.ko > a.ko
            ? "Vos erreurs ont augmenté après le changement de règle : c’est typique d’une persévération sur l’ancienne consigne."
            : "Les erreurs juste après un changement de règle s’appellent des persévérations."}
        </li>
        <li>
          <b>Vitesse de traitement</b> : faire tout cela sous contrainte de temps.
        </li>
      </ul>
      <p>
        En séance de remédiation, on ne vous aurait pas laissé·e seul·e face à l’erreur : le thérapeute vous aurait proposé une <b>stratégie</b> (dire la
        consigne à voix haute, l’écrire en haut de la feuille, traiter une ligne à la fois), puis aurait cherché avec vous où l’utiliser au quotidien. C’est tout
        l’objet de ce module.
      </p>
      <ButtonRow>
        <Button variant="ghost" icon="refresh" onClick={onAgain}>
          {verbal ? "Rejouer" : "Rejouer en verbalisant la consigne"}
        </Button>
        <ButtonLink href={routeHref("positionnement")} iconAfter="chevronRight">
          Faire le test de positionnement
        </ButtonLink>
      </ButtonRow>
    </div>
  );
}
