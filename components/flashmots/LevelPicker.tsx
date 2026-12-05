import { LEVEL_COLORS, LEVELS, type Level } from "@/lib/flashmots/lists";

type Props = { value: Level; onChange: (level: Level) => void };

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
      </div>
    </section>
  );
}
