import { useState } from "react";
import { chapterContent } from "../content";
import { chapters } from "../data";
import { resetAll, setScale, useAppState } from "../lib/store";
import { Button, ButtonRow } from "../components/ui/Button";
import { useCopy } from "../components/ui/Copy";
import { Modal } from "../components/ui/Modal";
import { useToast } from "../components/ui/Toast";

/* La plus petite taille garde tout texte à 16 px au moins. */
export const SCALE_MIN = 0.95;
const SIZES: [number, string][] = [
  [SCALE_MIN, "Petit"],
  [1, "Normal"],
  [1.12, "Grand"],
  [1.25, "Très grand"]
];

export function SettingsDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title="Réglages d’affichage" dit="Ici, vous changez la taille du texte. Vous pouvez aussi copier les fiches ou effacer vos réponses.">
      <SettingsBody />
    </Modal>
  );
}

function SettingsBody() {
  const scale = useAppState((s) => s.scale) || 1;
  const chosen = SIZES.reduce((best, [v]) => (Math.abs(v - scale) < Math.abs(best - scale) ? v : best), 1);
  const [confirm, setConfirm] = useState(false);
  const copy = useCopy();
  const toast = useToast();
  const copyAll = () => {
    const text = chapters
      .map((c) => [`Chapitre ${c.n}. ${c.short}`, ...(chapterContent[c.id]?.takeaways ?? []).map((t) => `• ${t}`)].join("\n"))
      .join("\n\n");
    copy(`Initiation à la remédiation cognitive : fiches « À retenir »\n\n${text}`, "Les 12 fiches sont copiées.");
  };
  return (
    <div className="reglages">
      <fieldset>
        <legend>Taille du texte</legend>
        {SIZES.map(([v, l]) => (
          <div key={l}>
            <input type="radio" name="scale" id={`taille-${v}`} className="visually-hidden" checked={chosen === v} onChange={() => setScale(v)} />
            <label className="lx-choix" htmlFor={`taille-${v}`}>
              <span className="lx-clou" aria-hidden="true" />
              {l}
            </label>
          </div>
        ))}
      </fieldset>
      <h3>Fiches « À retenir »</h3>
      <p className="small">Les points clés des 12 chapitres, à coller dans un document.</p>
      <Button variant="ghost" icon="copy" onClick={copyAll}>
        Copier les 12 fiches
      </Button>
      <h3>Ma progression</h3>
      <p className="small">Vos réponses, vos scores et vos notes restent dans ce navigateur. Rien n’est envoyé.</p>
      {!confirm ? (
        <Button variant="ghost" icon="refresh" onClick={() => setConfirm(true)}>
          Effacer ma progression
        </Button>
      ) : (
        <div className="confirm lx-creux lx-creux--garde" role="alert">
          <p>
            <b>Tout effacer ?</b> Les scores, les notes et les cartes de révision seront supprimés.
          </p>
          <ButtonRow>
            <Button
              variant="ghost"
              onClick={() => {
                resetAll();
                setConfirm(false);
                toast("Progression effacée.");
              }}
            >
              Oui, tout effacer
            </Button>
            <Button variant="ghost" onClick={() => setConfirm(false)}>
              Annuler
            </Button>
          </ButtonRow>
        </div>
      )}
    </div>
  );
}
