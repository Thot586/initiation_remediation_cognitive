import { useEffect, useMemo, useRef, useState } from "react";
import { buildDeck, dueCards, type ReviewCard } from "../../lib/leitner";
import { shuffle } from "../../lib/quiz";
import { gradeCard, useAppState } from "../../lib/store";
import { cx, dateLong } from "../../lib/text";
import { Button, ButtonLink, ButtonRow } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { Rich } from "../ui/Rich";
import { routeHref } from "../../lib/router";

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
            <ButtonLink href={routeHref("ch1-avant")} iconAfter="chevronRight">
              Commencer le chapitre 1
            </ButtonLink>
          </ButtonRow>
        </>
      ) : due.length ? (
        <>
          <p>
            <b>{due.length}</b> carte(s) à revoir aujourd’hui, mélangées entre les chapitres.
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

function Boxes({ counts }: { counts: number[] }) {
  const days = ["demain", "1 jour", "3 jours", "7 jours", "16 jours"];
  return (
    <ol className="boxes" aria-label="Répartition des cartes dans les cinq boîtes">
      {counts.map((n, i) => (
        <li key={i} className="boxes__box">
          <span className="boxes__stack" aria-hidden="true">
            {Array.from({ length: Math.min(n, 6) }, (_, k) => (
              <i key={k} style={{ ["--k" as string]: k }} />
            ))}
          </span>
          <b>{n}</b>
          <span>
            Boîte {i + 1}
            <br />
            <span className="small">revient dans {days[i]}</span>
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
    card.current?.focus();
  }, [i]);

  if (done)
    return (
      <div className="result">
        <p className="result__score">
          <b>
            {known} / {cards.length}
          </b>
          <span>carte(s) retrouvée(s)</span>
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
      <button ref={card} type="button" className={cx("flash__card", flipped && "is-flipped")} aria-pressed={flipped} onClick={() => setFlipped(!flipped)}>
        <span className="flash__face flash__front" aria-hidden={flipped}>
          <span className="flash__q">{c.question}</span>
          <span className="flash__hint">Formulez votre réponse, puis touchez la carte pour la retourner.</span>
        </span>
        <span className="flash__face flash__back" aria-hidden={!flipped}>
          <span className="flash__q flash__q--small">{c.question}</span>
          <span className="flash__a">
            <Rich html={c.answer} />
          </span>
        </span>
      </button>
      {flipped ? (
        <ButtonRow>
          <Button icon="check" onClick={() => grade(true)}>
            Je la connaissais <kbd>1</kbd>
          </Button>
          <Button variant="ghost" icon="refresh" onClick={() => grade(false)}>
            À revoir <kbd>2</kbd>
          </Button>
        </ButtonRow>
      ) : (
        <ButtonRow>
          <Button variant="ghost" onClick={() => setFlipped(true)}>
            <Icon name="cards" />
            Afficher la réponse
          </Button>
        </ButtonRow>
      )}
    </div>
  );
}
