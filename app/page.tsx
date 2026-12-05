import Link from "next/link";

export default function HomePage() {
  return (
    <main className="safe-area mx-auto flex min-h-dvh max-w-3xl flex-col gap-8">
      <header className="border-b-[3px] border-margin px-3 pt-4 pb-2">
        <h1 className="mb-4 font-cursive text-4xl leading-loose sm:text-5xl">Alice Game</h1>
        <p className="text-lg">Des jeux pour apprendre, en famille, à l&apos;école et entre amis.</p>
      </header>

      <ul className="grid gap-5 px-3 sm:grid-cols-2">
        <li>
          <Link
            href="/flashmots/"
            className="flex h-full -rotate-1 flex-col gap-2 rounded-lg border-2 border-ink bg-[#FFF9C4] p-6 shadow-lg shadow-ink/15 transition hover:rotate-0"
          >
            <span className="font-cursive text-3xl leading-loose">FlashMots</span>
            <span className="text-lg">Regarde le mot, garde-le en tête, puis écris-le.</span>
            <span className="mt-2 self-start rounded-md bg-rose px-5 py-3 text-lg font-bold text-white">Jouer</span>
          </Link>
        </li>
        <li className="flex rotate-1 flex-col justify-center rounded-lg border-2 border-dashed border-ink/50 bg-white/70 p-6 text-center text-lg">
          D&apos;autres jeux arriveront bientôt.
        </li>
      </ul>

      <footer className="mt-auto px-3 pb-2 text-sm">
        <Link href="/credits/" className="inline-block py-3 underline">
          Crédits et licence
        </Link>
      </footer>
    </main>
  );
}
