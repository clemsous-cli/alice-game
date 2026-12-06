import { LEVEL_COLORS, LEVELS, NUMBERS, type ListChoice } from "@/lib/flashmots/lists";

type Props = { value: ListChoice; onChange: (choice: ListChoice) => void };

export function LevelPicker({ value, onChange }: Props) {
  return (
    <section>
      <h2 className="mb-3 text-xl font-bold">1. Je choisis ma liste</h2>
      <div className="grid grid-cols-5 gap-2 sm:gap-4">
        {LEVELS.map((level) => (
          <button
            key={level}
            type="button"
            aria-pressed={value === level}
            onClick={() => onChange(level)}
            className={`min-h-16 rounded border-[3px] text-lg font-bold shadow-md shadow-ink/15 min-[380px]:text-xl sm:min-h-24 sm:text-3xl ${LEVEL_COLORS[level]} ${
              value === level ? "-translate-y-1 border-ink" : "border-transparent"
            }`}
          >
            {level}
          </button>
        ))}
        {/* Les nombres ont leur propre ligne : le mot est trop long pour tenir dans une case de niveau */}
        <button
          type="button"
          aria-pressed={value === NUMBERS}
          onClick={() => onChange(NUMBERS)}
          className={`col-span-5 min-h-14 rounded border-[3px] text-xl font-bold shadow-md shadow-ink/15 sm:min-h-16 sm:text-2xl ${LEVEL_COLORS[NUMBERS]} ${
            value === NUMBERS ? "-translate-y-1 border-ink" : "border-transparent"
          }`}
        >
          Nombres
        </button>
      </div>
    </section>
  );
}
