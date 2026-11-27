import { useEffect, useId, useRef, useState, type ChangeEvent, type KeyboardEvent, type ReactNode } from "react";
import { scenes } from "../../illustrations/animations";
import { clock, stepEnd, stepIndex, type Scene } from "../../illustrations/animations/types";
import { VIDEOS } from "../../illustrations/animations/videos";
import { useReducedMotion } from "../../lib/hooks";
import { frTypo } from "../../lib/text";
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
  const [t, setT] = useState(duration);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [stepwise, setStepwise] = useState(true);
  const [run, setRun] = useState(0); // relance la boucle après un saut
  const [full, setFull] = useState(false);
  const reduced = useReducedMotion();
  const tRef = useRef(t);
  tRef.current = t;
  const fig = useRef<HTMLElement>(null);
  const uid = useId();
  const cur = stepIndex(scene, t);

  // Boucle de lecture
  useEffect(() => {
    if (!playing) return;
    const from = stepIndex(scene, tRef.current);
    const stopAt = stepwise ? stepEnd(scene, from) : duration;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const next = Math.min(stopAt, tRef.current + ((now - last) / 1000) * speed);
      last = now;
      tRef.current = next;
      setT(next);
      if (next >= stopAt - 1e-6) setPlaying(false);
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed, stepwise, run, scene, duration]);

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
  const toggle = () => {
    if (playing) return setPlaying(false);
    if (!started || t >= duration - 1e-3) return seek(0, true);
    seek(t, true);
  };
  const prev = () => seek(t - steps[cur].at > 0.6 && !(t >= duration - 1e-3) ? steps[cur].at : steps[Math.max(0, cur - (t >= duration - 1e-3 ? 0 : 1))].at, true);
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
  const atEnd = t >= duration - 1e-3;
  const step = steps[cur];

  return (
    <figure className="anim" ref={fig} onKeyDown={onKey} aria-labelledby={`${uid}-h`}>
      <p className="anim__head" id={`${uid}-h`}>
        {scene.title}
      </p>
      <div className="anim__stage">
        <svg viewBox={`0 0 ${scene.w} ${scene.h}`} role="img" aria-label={`${scene.title}. ${scene.desc}`}>
          <Frame t={shown} />
        </svg>
        {!started && (
          <button type="button" className="anim__poster" onClick={toggle}>
            <span>
              <Icon name="playSolid" />
              Lancer la lecture ({clock(duration)})
            </span>
          </button>
        )}
      </div>
      <p className="anim__caption" aria-live={started ? "polite" : undefined}>
        {started ? (
          <>
            <b>
              {cur + 1}. {step.title}.
            </b>
            {frTypo(step.caption)}
          </>
        ) : (
          <>
            <b>{steps.length} étapes.</b>
            {frTypo(scene.desc)}
          </>
        )}
      </p>
      <div className="anim__controls">
        <button type="button" className="iconbtn" onClick={prev} aria-label="Étape précédente">
          <Icon name="stepBack" />
        </button>
        <button type="button" className="iconbtn anim__play" onClick={toggle} aria-label={playing ? "Pause" : atEnd && started ? "Revoir depuis le début" : "Lecture"}>
          <Icon name={playing ? "pause" : atEnd && started ? "refresh" : "playSolid"} />
        </button>
        <button type="button" className="iconbtn" onClick={next} aria-label="Étape suivante">
          <Icon name="stepForward" />
        </button>
        <div className="anim__track">
          <input
            type="range"
            min={0}
            max={duration}
            step={0.05}
            value={t}
            aria-label="Position dans la lecture"
            aria-valuetext={`${clock(t)} sur ${clock(duration)}, étape ${cur + 1} : ${step.title}`}
            onChange={(e: ChangeEvent<HTMLInputElement>) => seek(Number(e.target.value), playing)}
          />
          <span className="anim__ticks" aria-hidden="true">
            {steps.slice(1).map((s) => (
              <i key={s.at} style={{ left: `${(s.at / duration) * 100}%` }} />
            ))}
          </span>
        </div>
        <span className="anim__time">
          {clock(t)} / {clock(duration)}
        </span>
      </div>
      <div className="anim__opts">
        <label>
          <input type="checkbox" checked={stepwise} onChange={(e: ChangeEvent<HTMLInputElement>) => setStepwise(e.target.checked)} />
          Pause après chaque étape
        </label>
        <button
          type="button"
          className="anim__speed"
          onClick={() => setSpeed(SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length])}
          aria-label={`Vitesse de lecture : ${String(speed).replace(".", ",")} fois`}
        >
          {String(speed).replace(".", ",")}×
        </button>
        <button type="button" className="linkbtn anim__fs" onClick={fullscreen}>
          <Icon name={full ? "shrink" : "expand"} />
          {full ? "Quitter le plein écran" : "Plein écran"}
        </button>
        {VIDEOS.has(scene.id) && (
          <a className="anim__dl" href={`videos/${scene.id}.mp4`} download>
            <Icon name="download" />
            Vidéo MP4
          </a>
        )}
      </div>
      <ol className="anim__steps" aria-label="Étapes">
        {steps.map((s, i) => (
          <li key={s.at}>
            <button type="button" aria-current={started && i === cur ? "step" : undefined} className={started && i < cur ? "is-done" : undefined} onClick={() => seek(s.at, true)}>
              <i>{i + 1}</i>
              {s.title}
            </button>
          </li>
        ))}
      </ol>
      <details className="anim__transcript">
        <summary>Texte de chaque étape</summary>
        <ol>
          {steps.map((s) => (
            <li key={s.at}>
              <b>{s.title}.</b> {frTypo(s.caption)}
            </li>
          ))}
        </ol>
      </details>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
