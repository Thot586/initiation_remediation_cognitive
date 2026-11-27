import { useState } from "react";
import { chapterContent } from "../content";
import { chapters } from "../data";
import { resetAll, setScale, setTheme, useAppState } from "../lib/store";
import type { Theme } from "../types";
import { Button, ButtonRow } from "../components/ui/Button";
import { useCopy } from "../components/ui/Copy";
import { Icon, type IconName } from "../components/ui/Icon";
import { Modal } from "../components/ui/Modal";
import { useToast } from "../components/ui/Toast";

const THEMES: [Theme, string, IconName][] = [
  ["light", "Clair", "sun"],
  ["dark", "Sombre", "moon"],
  ["auto", "Comme l’appareil", "auto"]
];
const SIZES: [number, string][] = [
  [0.92, "Petit"],
  [1, "Normal"],
  [1.12, "Grand"],
  [1.25, "Très grand"]
];

export function SettingsDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title="Réglages">
      <SettingsBody />
    </Modal>
  );
}

function SettingsBody() {
  const theme = useAppState((s) => s.theme);
  const scale = useAppState((s) => s.scale);
  const [confirm, setConfirm] = useState(false);
  const copy = useCopy();
  const toast = useToast();
  const copyAll = () => {
    const text = chapters
      .map((c) => [`Chapitre ${c.n}. ${c.title}`, ...(chapterContent[c.id]?.takeaways ?? []).map((t) => `• ${t}`)].join("\n"))
      .join("\n\n");
    copy(`Initiation à la remédiation cognitive : fiches « À retenir »\n\n${text}`, "Les douze fiches ont été copiées.");
  };
  return (
    <div className="settings">
      <fieldset className="seg">
        <legend>Apparence</legend>
        {THEMES.map(([v, l, icon]) => (
          <label key={v} className="seg__opt">
            <input type="radio" name="theme" checked={theme === v} onChange={() => setTheme(v)} />
            <span>
              <Icon name={icon} />
              {l}
            </span>
          </label>
        ))}
      </fieldset>
      <fieldset className="seg">
        <legend>Taille du texte</legend>
        {SIZES.map(([v, l]) => (
          <label key={v} className="seg__opt">
            <input type="radio" name="scale" checked={scale === v} onChange={() => setScale(v)} />
            <span style={{ fontSize: `${v}em` }}>{l}</span>
          </label>
        ))}
      </fieldset>
      <div className="settings__block">
        <h3>Fiches « À retenir »</h3>
        <p className="small">Les points clés des douze chapitres, à coller dans un document ou un courriel.</p>
        <Button variant="ghost" icon="copy" onClick={copyAll}>
          Copier les douze fiches
        </Button>
      </div>
      <div className="settings__block">
        <h3>Ma progression</h3>
        <p className="small">Vos réponses, scores, notes et cartes de révision sont enregistrés dans ce navigateur uniquement. Rien n’est envoyé.</p>
        {!confirm ? (
          <Button variant="ghost" icon="refresh" onClick={() => setConfirm(true)}>
            Réinitialiser ma progression
          </Button>
        ) : (
          <div className="confirm" role="alert">
            <p>
              <b>Tout effacer ?</b> Scores, notes et cartes de révision seront supprimés.
            </p>
            <ButtonRow>
              <Button
                onClick={() => {
                  resetAll();
                  setConfirm(false);
                  toast("Progression réinitialisée.");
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
    </div>
  );
}
