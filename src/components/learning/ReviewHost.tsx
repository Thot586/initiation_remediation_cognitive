import { useEffect, useMemo, useRef, useState } from "react";
import { buildDeck, dueCards, type ReviewCard } from "../../lib/leitner";
import { shuffle } from "../../lib/quiz";
import { gradeCard, useAppState } from "../../lib/store";
import { dateLong, plural } from "../../lib/text";
import { chapterHref } from "../../lib/router";
import { Meter } from "../quiz/Meter";
import { Button, ButtonLink, ButtonRow } from "../ui/Button";
import { Rich } from "../ui/Rich";

/** Révisions espacées : cinq boîtes de Leitner, cartes mélangées entre les chapitres. */
export function ReviewHost() {
  const flash = useAppState((s) => s.flash);
  const deck = useMemo(() => buildDeck(flash), [flash]);
  const [session, setSession] = useState<ReviewCard[] | null>(null);
  const due = dueCards(deck);
  const boxes = [1, 2, 3, 4, 5].map((b) => deck.filter((c) => c.state.box === b).length);

  if (session) return <Session cards={session} onEnd={() => setSession(null)} />;

  return (
    <div className="review">
      <Boxes counts={boxes} />
      {!deck.length ? (
        <>
          <p>
            Votre paquet est vide pour l’instant. Les cartes d’un chapitre s’ajoutent quand vous terminez son quiz « Vérifier », et chaque question manquée
            devient une carte.
          </p>
          <ButtonRow>
            <ButtonLink href={chapterHref("ch1")} iconAfter="chevronRight">
              Commencer le chapitre 1
            </ButtonLink>
          </ButtonRow>
        </>
      ) : due.length ? (
        <>
          <p>
            <b>{plural(due.length, "carte", "cartes")}</b> à revoir aujourd’hui, mélangées entre les chapitres.
          </p>
          <ButtonRow>
            <Button icon="cards" onClick={() => setSession(shuffle(due).slice(0, 25))}>
              Commencer la révision
            </Button>
          </ButtonRow>
        </>
      ) : (
        <>
          <p>Rien à réviser aujourd’hui. Prochaine révision prévue le {dateLong(Math.min(...deck.map((c) => c.state.due)))}.</p>
          <p className="small">Espacer les révisions est plus efficace que tout relire d’un coup : revenez à la date indiquée.</p>
          <ButtonRow>
            <Button variant="ghost" icon="cards" onClick={() => setSession(shuffle(deck).slice(0, 10))}>
              Réviser quand même 10 cartes au hasard
            </Button>
          </ButtonRow>
        </>
      )}
    </div>
  );
}

const RETURNS = ["revient demain", "revient demain", "revient dans 3 jours", "revient dans 7 jours", "revient dans 16 jours"];

function Boxes({ counts }: { counts: number[] }) {
  return (
    <ol className="boxes" aria-label="Répartition des cartes dans les cinq boîtes">
      {counts.map((n, i) => (
        <li key={i}>
          <span className="lx-medaillon">{i + 1}</span>
          <span>
            <b>
              Boîte {i + 1} : {plural(n, "carte", "cartes")}
            </b>
            <span className="small">{RETURNS[i]}</span>
          </span>
        </li>
      ))}
    </ol>
  );
}

function Session({ cards, onEnd }: { cards: ReviewCard[]; onEnd: () => void }) {
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState(0);
  const card = useRef<HTMLButtonElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const done = i >= cards.length;

  const grade = (ok: boolean) => {
    gradeCard(cards[i].id, ok);
    if (ok) setKnown((k) => k + 1);
    setFlipped(false);
    setI(i + 1);
  };
  useEffect(() => {
    if (done) return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select")) return;
      if (flipped && e.key === "1") grade(true);
      if (flipped && e.key === "2") grade(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  useEffect(() => {
    (card.current ?? end.current)?.focus();
  }, [i]);

  if (done)
    return (
      <div className="result" ref={end} tabIndex={-1}>
        <p className="result__score">
          <b>
            {known} / {cards.length}
          </b>
          <span>{known > 1 ? "cartes retrouvées" : "carte retrouvée"}</span>
        </p>
        <p className="small">Les cartes retrouvées reviendront plus tard (1, 3, 7 puis 16 jours) ; les autres reviendront demain.</p>
        <ButtonRow>
          <Button onClick={onEnd}>Terminer la session</Button>
        </ButtonRow>
      </div>
    );

  const c = cards[i];
  return (
    <div className="flash">
      <p className="flash__meta">
        <span>{c.source}</span>
        <span>Boîte {c.state.box}</span>
        <span>
          Carte {i + 1} sur {cards.length}
        </span>
      </p>
      <Meter value={i / cards.length} />
      <button ref={card} type="button" className="flash__card lx-carte lx-carte--grande lx-carte--touche" aria-expanded={flipped} onClick={() => setFlipped(!flipped)}>
        <span className="flash__q">{c.question}</span>
        <span className="small">{flipped ? "Masquer la réponse" : "Formulez votre réponse, puis touchez la carte pour l’afficher."}</span>
      </button>
      <div role="status">
        {flipped && (
          <div className="flash__a lx-creux">
            <Rich html={c.answer} />
          </div>
        )}
      </div>
      {flipped && (
        <ButtonRow>
          <Button icon="check" onClick={() => grade(true)}>
            Je la connaissais <kbd>1</kbd>
          </Button>
          <Button variant="ghost" icon="refresh" onClick={() => grade(false)}>
            Je dois la revoir <kbd>2</kbd>
          </Button>
        </ButtonRow>
      )}
    </div>
  );
}
