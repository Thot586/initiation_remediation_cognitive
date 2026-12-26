import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { scenes } from "../../illustrations/animations";
import { clock, stepEnd, stepIndex, type Scene } from "../../illustrations/animations/types";
import { VIDEOS } from "../../illustrations/animations/videos";
import { useReducedMotion } from "../../lib/hooks";
import { cx } from "../../lib/text";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";

const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5];

/**
 * Animation pilotable comme une vidéo : lecture et pause, barre de progression, étapes, vitesse, sous-titres.
 * Avant la lecture, l'image finale est affichée, avec un seul bouton ; sans JavaScript, elle reste visible avec le texte.
 */
export function Animation({ id, caption }: { id: string; caption?: ReactNode }) {
  const scene = scenes[id];
  if (!scene) return <p className="md-missing">Animation introuvable : {id}</p>;
  return <Player scene={scene} caption={caption} />;
}

function Player({ scene, caption }: { scene: Scene; caption?: ReactNode }) {
  const { duration, steps, Frame, narrow } = scene;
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
  const play = useRef<HTMLButtonElement>(null);
  const takeFocus = useRef(false);
  const segs = useRef<HTMLOListElement>(null);
  const [court, setCourt] = useState(false); // noms d'étape trop longs : les numéros seuls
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

  // Jamais un mot coupé sous les barres : dès qu'un nom dépasse, seuls les numéros restent.
  useEffect(() => {
    const ol = segs.current;
    if (!ol) return;
    const taille = new ResizeObserver(() => {
      delete ol.dataset.court;
      const coupe = [...ol.querySelectorAll(".anim__seglabel span")].some((s) => s.scrollWidth > s.clientWidth);
      if (coupe) ol.dataset.court = "";
      setCourt(coupe);
    });
    taille.observe(ol);
    return () => taille.disconnect();
  }, []);

  // Le bouton de lancement disparaît : le clavier retrouve sa place sur « Pause ».
  useEffect(() => {
    if (!started || !takeFocus.current) return;
    takeFocus.current = false;
    play.current?.focus({ preventScroll: true });
  }, [started]);

  const seek = (to: number, autoplay: boolean) => {
    const v = Math.max(0, Math.min(duration, to));
    tRef.current = v;
    setT(v);
    setStarted(true);
    setPlaying(autoplay && v < duration);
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
        {[
          { vb: scene, Picture: Frame, kind: "wide" },
          { vb: narrow, Picture: narrow.Frame, kind: "narrow" }
        ].map(({ vb, Picture, kind }) => (
          <svg key={kind} viewBox={`0 0 ${vb.w} ${vb.h}`} role="img" aria-label={`${scene.title}. ${scene.desc}`} className={`anim__svg anim__svg--${kind}`}>
            <Picture t={shown} />
          </svg>
        ))}
      </div>
      <p className="anim__caption" aria-live={started ? "polite" : undefined}>
        {started ? (
          <>
            <b>{step.title}.</b> {step.caption}
          </>
        ) : (
          <>
            <span className="ecran">
              <b>
                {steps.length} étapes, {clock(duration)}.
              </b>{" "}
              Les étapes s’enchaînent d’elles-mêmes ; vous pouvez revenir sur chacune.
            </span>
          </>
        )}
      </p>
      <ol className="anim__segs needs-js" aria-label="Étapes de l’animation" ref={segs}>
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
                <span className="lx-piste" aria-hidden="true">
                  <span className="lx-plein" style={{ display: "block", width: `${fill * 100}%` }} />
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
      {court && started && (
        <p className="anim__etape" aria-hidden="true">
          {step.title}
        </p>
      )}
      {started ? (
        <div className="anim__controls needs-js">
          <Button ref={play} variant="quiet" icon={playing ? "pause" : atEnd ? "refresh" : "playSolid"} className="anim__play" onClick={toggle}>
            {playing ? "Pause" : atEnd ? "Revoir" : "Lire"}
          </Button>
          <Button variant="quiet" icon="stepBack" onClick={prev} aria-label="Revenir à l’étape précédente" data-tip="Étape précédente" />
          <Button variant="quiet" icon="stepForward" onClick={next} aria-label="Passer à l’étape suivante" data-tip="Étape suivante" />
          <span className="anim__time">
            {clock(t)} / {clock(duration)}
          </span>
          <Button
            variant="quiet"
            className="anim__speed"
            onClick={() => setSpeed(SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length])}
            aria-label={`Changer la vitesse, actuellement ${speedLabel.replace("×", " fois")}`}
            data-tip="Vitesse"
            data-tip-align="end"
          >
            {speedLabel}
          </Button>
          <Button variant="quiet" icon={full ? "shrink" : "expand"} onClick={fullscreen} aria-label={full ? "Quitter le plein écran" : "Afficher en plein écran"} data-tip={full ? "Quitter le plein écran" : "Plein écran"} data-tip-align="end" />
        </div>
      ) : (
        <div className="anim__controls needs-js">
          <Button
            variant="ghost"
            icon="playSolid"
            className="anim__poster"
            onClick={() => {
              takeFocus.current = true;
              toggle();
            }}
          >
            Lancer l’animation ({clock(duration)})
          </Button>
        </div>
      )}
      <details className="anim__transcript">
        <summary>Texte de chaque étape</summary>
        <ol>
          {steps.map((s) => (
            <li key={s.at}>
              <b>{s.title}.</b> {s.caption}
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
