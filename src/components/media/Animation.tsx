import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { scenes } from "../../illustrations/animations";
import { NARROW_MIN, TextMin } from "../../illustrations/kit";
import { clock, stepEnd, stepIndex, type Scene } from "../../illustrations/animations/types";
import { VIDEOS } from "../../illustrations/animations/videos";
import { useReducedMotion } from "../../lib/hooks";
import { cx, frTypo } from "../../lib/text";
import { Icon } from "../ui/Icon";

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5];

/**
 * Animation pilotable comme une vidéo : lecture et pause, barre de progression, étapes, vitesse, sous-titres.
 * Avant la lecture, l'image finale est affichée (comme une affiche) ; sans JavaScript, elle reste visible avec le texte.
 */
export function Animation({ id, caption }: { id: string; caption?: ReactNode }) {
  const scene = scenes[id];
  if (!scene) return <p className="md-missing">Animation introuvable : {id}</p>;
  return <Player scene={scene} caption={caption} />;
}

function Player({ scene, caption }: { scene: Scene; caption?: ReactNode }) {
  const { duration, steps, Frame } = scene;
  const Narrow = scene.narrow?.Frame;
  const [t, setT] = useState(duration);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [run, setRun] = useState(0); // relance la boucle après un saut
  const [full, setFull] = useState(false);
  const reduced = useReducedMotion();
  const tRef = useRef(t);
  tRef.current = t;
  const fig = useRef<HTMLElement>(null);
  const uid = useId();
  const cur = stepIndex(scene, t);

  // Boucle de lecture : les étapes s'enchaînent jusqu'à la fin, sans s'arrêter entre deux.
  useEffect(() => {
    if (!playing) return;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const next = Math.min(duration, tRef.current + ((now - last) / 1000) * speed);
      last = now;
      tRef.current = next;
      setT(next);
      if (next >= duration - 1e-6) setPlaying(false);
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed, run, scene, duration]);

  useEffect(() => {
    const onFs = () => setFull(document.fullscreenElement === fig.current);
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  const seek = (to: number, play: boolean) => {
    const v = Math.max(0, Math.min(duration, to));
    tRef.current = v;
    setT(v);
    setStarted(true);
    setPlaying(play && v < duration);
    setRun((r) => r + 1);
  };
  const atEnd = t >= duration - 1e-3;
  const toggle = () => {
    if (playing) return setPlaying(false);
    // Au lancement, l'animation et sa légende viennent à l'écran, sous la barre collante.
    if (!started && fig.current) {
      const el = fig.current;
      const r = el.getBoundingClientRect();
      const cap = el.querySelector(".anim__caption")?.getBoundingClientRect();
      const top = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      if (r.top < top - 1 || (cap && cap.bottom > window.innerHeight)) el.scrollIntoView({ block: "start", behavior: reduced ? "auto" : "smooth" });
    }
    if (!started || atEnd) return seek(0, true);
    seek(t, true);
  };
  const prev = () => seek(t - steps[cur].at > 1 && !atEnd ? steps[cur].at : steps[Math.max(0, cur - (atEnd ? 0 : 1))].at, true);
  const next = () => (cur + 1 < steps.length ? seek(steps[cur + 1].at, true) : seek(duration, false));
  const onKey = (e: KeyboardEvent<HTMLElement>) => {
    const el = e.target as HTMLElement;
    if (el.closest("input, button, a, summary")) return;
    if (e.key === " " || e.key === "k") {
      e.preventDefault();
      toggle();
    } else if (e.key === "ArrowRight") seek(t + 2, playing);
    else if (e.key === "ArrowLeft") seek(t - 2, playing);
    else if (e.key === "l") next();
    else if (e.key === "j") prev();
  };
  const fullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void fig.current?.requestFullscreen?.();
  };

  // Mouvement réduit : on montre directement l'état final de chaque étape, sans transition.
  const shown = reduced && started ? Math.min(duration, stepEnd(scene, cur) - 1e-3) : t;
  const step = steps[cur];
  const speedLabel = `${String(speed).replace(".", ",")}×`;

  return (
    <figure className={cx("anim", !started && "is-poster", started && atEnd && !playing && "is-ended")} ref={fig} onKeyDown={onKey} aria-labelledby={`${uid}-h`}>
      <div className="anim__head">
        <p id={`${uid}-h`}>{scene.title}</p>
        {started && (
          <span className="anim__count">
            Étape {cur + 1} sur {steps.length}
          </span>
        )}
      </div>
      <div className="anim__stage">
        <svg viewBox={`0 0 ${scene.w} ${scene.h}`} role="img" aria-label={`${scene.title}. ${scene.desc}`} className={cx("anim__svg anim__svg--wide", Narrow && "has-narrow")} style={{ "--vbh": scene.h } as CSSProperties}>
          <Frame t={shown} />
        </svg>
        {Narrow && scene.narrow && (
          <svg viewBox={`0 0 ${scene.narrow.w} ${scene.narrow.h}`} role="img" aria-label={`${scene.title}. ${scene.desc}`} className="anim__svg anim__svg--narrow">
            <TextMin.Provider value={NARROW_MIN}>
              <Narrow t={shown} />
            </TextMin.Provider>
          </svg>
        )}
        {!started && (
          <button type="button" className="anim__poster" onClick={toggle}>
            <span>
              <Icon name="playSolid" />
              Lancer l’animation ({clock(duration)})
            </span>
          </button>
        )}
      </div>
      <p className="anim__caption" aria-live={started ? "polite" : undefined}>
        {started ? (
          <>
            <b>{step.title}.</b> {frTypo(step.caption)}
          </>
        ) : (
          <>
            <b>
              {steps.length} étapes, {clock(duration)}.
            </b>{" "}
            Les étapes s’enchaînent d’elles-mêmes ; vous pouvez revenir sur chacune.
          </>
        )}
      </p>
      <ol className="anim__segs" aria-label="Étapes de l’animation">
        {steps.map((s, i) => {
          const end = stepEnd(scene, i);
          const fill = started ? Math.max(0, Math.min(1, (t - s.at) / (end - s.at))) : 0;
          return (
            <li key={s.at} style={{ flexGrow: end - s.at }}>
              <button
                type="button"
                onClick={() => seek(s.at, true)}
                aria-current={started && i === cur ? "step" : undefined}
                aria-label={`Étape ${i + 1} : ${s.title}`}
              >
                <span className="anim__bar" aria-hidden="true">
                  <span style={{ transform: `scaleX(${fill})` }} />
                </span>
                <span className="anim__seglabel" aria-hidden="true">
                  <i>{i + 1}</i>
                  <span>{s.title}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
      <div className="anim__controls">
        {started && atEnd && !playing ? (
          <button type="button" className="anim__again" onClick={toggle}>
            <Icon name="refresh" />
            Revoir
          </button>
        ) : (
          <button type="button" className="iconbtn anim__play" onClick={toggle} aria-label={playing ? "Mettre en pause" : "Lire"} data-tip={playing ? "Pause" : "Lire"}>
            <Icon name={playing ? "pause" : "playSolid"} />
          </button>
        )}
        <button type="button" className="iconbtn" onClick={prev} aria-label="Revenir à l’étape précédente" data-tip="Étape précédente">
          <Icon name="stepBack" />
        </button>
        <button type="button" className="iconbtn" onClick={next} aria-label="Passer à l’étape suivante" data-tip="Étape suivante">
          <Icon name="stepForward" />
        </button>
        <span className="anim__time">
          {clock(started ? t : 0)} / {clock(duration)}
        </span>
        <button
          type="button"
          className="anim__speed"
          onClick={() => setSpeed(SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length])}
          aria-label={`Changer la vitesse, actuellement ${speedLabel.replace("×", " fois")}`}
          data-tip="Vitesse"
          data-tip-align="end"
        >
          {speedLabel}
        </button>
        <button type="button" className="iconbtn" onClick={fullscreen} aria-label={full ? "Quitter le plein écran" : "Afficher en plein écran"} data-tip={full ? "Quitter le plein écran" : "Plein écran"} data-tip-align="end">
          <Icon name={full ? "shrink" : "expand"} />
        </button>
      </div>
      <details className="anim__transcript">
        <summary>Texte de chaque étape</summary>
        <ol>
          {steps.map((s) => (
            <li key={s.at}>
              <b>{s.title}.</b> {frTypo(s.caption)}
            </li>
          ))}
        </ol>
        {VIDEOS.has(scene.id) && (
          <a className="anim__dl" href={`videos/${scene.id}.mp4`} download>
            <Icon name="download" />
            Télécharger la vidéo (MP4)
          </a>
        )}
      </details>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
