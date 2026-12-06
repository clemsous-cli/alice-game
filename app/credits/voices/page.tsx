import type { Metadata } from "next";
import Link from "next/link";
import voiceCredits from "@/lib/flashmots/voiceCredits.json";

export const metadata: Metadata = { title: "Auteurs des voix" };

type Credit = (typeof voiceCredits)[number];

// Les licences Creative Commons demandent de citer l'auteur et la licence de chaque enregistrement.
// On regroupe les mots qui partagent le même auteur et la même licence.
const groups = Object.values(
  voiceCredits.reduce<Record<string, Credit[]>>((all, credit) => {
    (all[`${credit.author}|${credit.license}`] ??= []).push(credit);
    return all;
  }, {}),
).sort((a, b) => b.length - a.length);

export default function VoiceCreditsPage() {
  return (
    <main className="safe-area mx-auto flex min-h-dvh max-w-2xl flex-col gap-5 text-lg">
      <h1 className="border-b-[3px] border-margin px-3 pt-4 pb-3 text-3xl font-bold">Auteurs des voix</h1>
      <p className="px-3">
        Les {voiceCredits.length} enregistrements viennent de Wikimedia Commons, dans leur version MP3. Chaque mot mène à
        la page du fichier d&apos;origine (mots, puis nombres de 0 à 100).
      </p>
      {groups.map((group) => {
        const { author, license, licenseUrl } = group[0];
        return (
          <section key={`${author}|${license}`} className="rounded-lg border-2 border-ink bg-white p-4 break-words">
            <h2 className="font-bold">{author}</h2>
            <p className="text-base">
              Licence :{" "}
              {licenseUrl ? (
                <a className="underline" href={licenseUrl}>
                  {license}
                </a>
              ) : (
                license
              )}
            </p>
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2 text-base">
              {group.map((credit) => (
                <li key={credit.word}>
                  <a className="underline" href={credit.page}>
                    {credit.word}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      <Link href="/credits" className="self-start rounded-md border-2 border-ink bg-white px-5 py-3 font-bold">
        Retour aux crédits
      </Link>
    </main>
  );
}
