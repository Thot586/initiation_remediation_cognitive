// Page d'export : une image d'animation à un instant donné (vidéos, 1280 × 720, sous-titres incrustés)
// et les planches de contrôle des dessins (tools/videos/planches.py).
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { scenes } from "../../src/illustrations/animations";
import { schemas } from "../../src/illustrations/schemas";
import { stepIndex } from "../../src/illustrations/animations/types";
import { typo } from "../../markdown/typo.mjs";
import "../../src/styles/polices.css";
import "../../src/styles/jetons.css";
import "../../src/styles/media.css";
import "./export.css";

const root = createRoot(document.getElementById("root")!);

function Still({ id, t }: { id: string; t: number }) {
  const s = scenes[id];
  const i = stepIndex(s, t);
  const { Frame } = s;
  return (
    <div className="vid">
      <p className="vid__head">{s.title}</p>
      <div className="vid__stage">
        <svg viewBox={`0 0 ${s.w} ${s.h}`}>
          <Frame t={t} />
        </svg>
      </div>
      <p className="vid__cap">
        <b>
          {i + 1}. {s.steps[i].title}.
        </b>{" "}
        {typo(s.steps[i].caption)}
      </p>
    </div>
  );
}

/* Un dessin à la largeur d'une page : la version large ou étroite s'affiche comme dans le cours. */
function Schema({ id }: { id: string }) {
  const S = schemas[id];
  return (
    <figure className="fig">
      <S />
    </figure>
  );
}

function Instant({ id, t }: { id: string; t: number }) {
  const s = scenes[id];
  const { Frame, narrow } = s;
  return (
    <div className="anim">
      <div className="anim__stage">
        <svg viewBox={`0 0 ${s.w} ${s.h}`} className="anim__svg anim__svg--wide">
          <Frame t={t} />
        </svg>
        <svg viewBox={`0 0 ${narrow.w} ${narrow.h}`} className="anim__svg anim__svg--narrow">
          <narrow.Frame t={t} />
        </svg>
      </div>
    </div>
  );
}

const w = window as unknown as Record<string, unknown>;
w.__ids = Object.keys(scenes);
w.__schemas = Object.keys(schemas);
w.__duration = (id: string) => scenes[id].duration;
w.__steps = (id: string) => scenes[id].steps.map((x) => x.at);
w.__render = (id: string, t: number) => flushSync(() => root.render(<Still id={id} t={t} />));

/** items : [identifiant, instant] (instant absent : un schéma) ; cell : largeur d'une case ; cols : cases par rang. */
w.__planche = (items: [string, number?][], cell: number, cols: number) =>
  flushSync(() =>
    root.render(
      <div className="planche" style={{ gridTemplateColumns: `repeat(${cols}, ${cell}px)` }}>
        {items.map(([id, t]) => (
          <div key={`${id}-${t}`} className="planche__case" data-id={t === undefined ? id : `${id} t=${t}`}>
            <p className="planche__id">
              {id}
              {t === undefined ? "" : ` · t = ${t} s`}
            </p>
            {t === undefined ? <Schema id={id} /> : <Instant id={id} t={t} />}
          </div>
        ))}
      </div>
    )
  );
