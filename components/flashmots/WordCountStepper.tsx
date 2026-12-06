type Props = { value: number; max: number; noun: "mot" | "nombre"; onChange: (value: number) => void };

const BUTTON = "size-14 rounded-md border-2 border-ink bg-white text-3xl font-bold disabled:opacity-35";

/** Choix du nombre de mots avec deux gros boutons (plus pratique qu'un champ sur téléphone). */
export function WordCountStepper({ value, max, noun, onChange }: Props) {
  return (
    <section>
      <h2 className="mb-3 text-xl font-bold">3. Combien de {noun}s ?</h2>
      <div className="flex items-center gap-3">
        <button type="button" aria-label={`Moins de ${noun}s`} className={BUTTON} disabled={value <= 1 || max === 0} onClick={() => onChange(value - 1)}>
          −
        </button>
        <output className="min-w-16 text-center text-3xl font-bold">{value}</output>
        <button type="button" aria-label={`Plus de ${noun}s`} className={BUTTON} disabled={value >= max} onClick={() => onChange(value + 1)}>
          +
        </button>
        <span className="text-base">sur {max}</span>
      </div>
    </section>
  );
}
