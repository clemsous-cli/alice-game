import { resultColor } from "@/lib/flashmots/resultColor";
import type { Session } from "@/lib/flashmots/session";
import { ActionButton } from "./ActionButton";

type Props = { session: Session; noun: "mot" | "nombre"; onSameSeries: () => void; onNewSeries: () => void; onHome: () => void };

const plural = (count: number, word: string) => `${count} ${word}${count > 1 ? "s" : ""}`;

export function ResultsScreen({ session, noun, onSameSeries, onNewSeries, onHome }: Props) {
  const found = session.results.filter((r) => r.outcome === "success").length;
  const total = session.results.length;

  return (
    <main className="safe-area mx-auto flex min-h-dvh max-w-2xl flex-col gap-4">
      <header className="border-b-[3px] border-margin px-2 pb-2">
        <h1 className="font-cursive text-3xl leading-loose">{found === 0 && session.mode !== "slate" ? "Courage !" : "Bravo !"}</h1>
        <p className="text-xl font-bold">
          {session.mode === "slate"
            ? `${plural(total, noun)} ${total > 1 ? "travaillés" : "travaillé"}`
            : `${found} sur ${plural(total, noun)} ${found > 1 ? "trouvés" : "trouvé"}`}
        </p>
      </header>

      <ul className="grid gap-2 sm:grid-cols-2">
        {session.results.map((result) => (
          <li key={result.word} className={`rounded-md border-2 border-ink px-3 py-2 ${resultColor(result)}`}>
            <span className="block text-2xl font-bold">{result.word}</span>
            {session.mode !== "slate" && (
              <span className="text-base">
                {result.outcome === "failed" ? "à revoir" : result.tries === 1 ? "du premier coup" : `en ${result.tries} essais`}
                {session.mode === "text" && ` · vu ${result.views} fois`}
              </span>
            )}
          </li>
        ))}
      </ul>

      <div className="mt-auto flex flex-col gap-2">
        <div className="flex gap-2">
          <ActionButton onClick={onSameSeries}>{`Les mêmes ${noun}s`}</ActionButton>
          <ActionButton kind="primary" onClick={onNewSeries}>
            {noun === "nombre" ? "Nouveaux nombres" : "Nouveaux mots"}
          </ActionButton>
        </div>
        <div className="flex">
          <ActionButton onClick={onHome}>Changer de liste ou d&apos;exercice</ActionButton>
        </div>
      </div>
    </main>
  );
}
