import type { Mode } from "@/lib/flashmots/session";

const MODES: { id: Mode; name: string; help: (noun: string) => string }[] = [
  { id: "text", name: "Texte", help: (noun) => `Le ${noun} s'affiche, puis se cache. Je l'écris.` },
  { id: "dictation", name: "Dictée vocale", help: (noun) => `J'entends le ${noun} et je l'écris.` },
  { id: "slate", name: "Ardoise", help: () => "On écrit sur l'ardoise, l'adulte montre la correction." },
];

type Props = { value: Mode; noun: "mot" | "nombre"; onChange: (mode: Mode) => void };

export function ModePicker({ value, noun, onChange }: Props) {
  return (
    <section>
      <h2 className="mb-3 text-xl font-bold">2. Je choisis mon exercice</h2>
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        {MODES.map((mode) => (
          <button
            key={mode.id}
            type="button"
            aria-pressed={value === mode.id}
            onClick={() => onChange(mode.id)}
            className={`min-h-14 rounded-md border-2 border-ink px-1 font-bold sm:text-lg ${
              value === mode.id ? "bg-ink text-white" : "bg-white"
            }`}
          >
            {mode.name}
          </button>
        ))}
      </div>
      <p className="mt-2 min-h-12">{MODES.find((mode) => mode.id === value)?.help(noun)}</p>
    </section>
  );
}
