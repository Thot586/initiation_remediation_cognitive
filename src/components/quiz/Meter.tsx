/** Barre de progression. Le chiffre est toujours écrit à côté : la barre est décorative. */
export function Meter({ value }: { value: number }) {
  return (
    <span className="lx-piste" aria-hidden="true">
      <span className="lx-plein" style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%` }} />
    </span>
  );
}
