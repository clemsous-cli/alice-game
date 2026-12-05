import { resultColor } from "@/lib/flashmots/resultColor";
import type { WordResult } from "@/lib/flashmots/session";

type Props = { results: WordResult[]; index: number };

/** Une case par mot : sa couleur montre en combien d'essais il a été trouvé. */
export function ProgressSquares({ results, index }: Props) {
  return (
    <div role="img" aria-label={`Mot ${index + 1} sur ${results.length}`} className="flex gap-[3px]">
      {results.map((result, i) => (
        <div
          key={i}
          className={`h-3.5 min-w-0 flex-1 rounded-sm border short:h-2 ${i === index ? "border-2 border-ink" : "border-ink/60"} ${
            result.outcome === "pending" ? (i === index ? "bg-marker" : "bg-white") : resultColor(result)
          }`}
        />
      ))}
    </div>
  );
}
