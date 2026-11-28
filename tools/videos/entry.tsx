// Page d'export : affiche une image d'animation à un instant donné, au format 1280 × 720, avec ses sous-titres.
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { scenes } from "../../src/illustrations/animations";
import { schemas } from "../../src/illustrations/schemas";
import { stepIndex } from "../../src/illustrations/animations/types";
import { frTypo } from "../../src/lib/text";
import "../../src/styles/tokens.css";
import "../../src/styles/base.css";
import "../../src/styles/content.css";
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
        {frTypo(s.steps[i].caption)}
      </p>
    </div>
  );
}

const w = window as unknown as Record<string, unknown>;
w.__ids = Object.keys(scenes);
w.__duration = (id: string) => scenes[id].duration;
w.__steps = (id: string) => scenes[id].steps.map((x) => x.at);
w.__render = (id: string, t: number) => flushSync(() => root.render(<Still id={id} t={t} />));

w.__schemas = Object.keys(schemas);
w.__gallery = (ids: string[], width: number, dark: boolean) => {
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  flushSync(() =>
    root.render(
      <div className="gal" style={{ width }}>
        {ids.map((id) => {
          const S = schemas[id];
          return (
            <div key={id} className="gal__item">
              <p className="gal__id">{id}</p>
              <figure className="fig">
                <S />
              </figure>
            </div>
          );
        })}
      </div>
    )
  );
};

w.__sceneGallery = (ids: string[], width: number, dark: boolean, at?: number) => {
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  flushSync(() =>
    root.render(
      <div className="gal" style={{ width }}>
        {ids.map((id) => {
          const s = scenes[id];
          const t = at ?? s.duration;
          const { Frame } = s;
          return (
            <div key={id} className="gal__item">
              <p className="gal__id">{id}</p>
              <div className="anim">
                <div className="anim__head">
                  <p>{s.title}</p>
                </div>
                <div className="anim__stage">
                  <svg viewBox={`0 0 ${s.w} ${s.h}`} className={`anim__svg anim__svg--wide${s.narrow ? " has-narrow" : ""}`}>
                    <Frame t={t} />
                  </svg>
                  {s.narrow && (
                    <svg viewBox={`0 0 ${s.narrow.w} ${s.narrow.h}`} className="anim__svg anim__svg--narrow">
                      <s.narrow.Frame t={t} />
                    </svg>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    )
  );
};
