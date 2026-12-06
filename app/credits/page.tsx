import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Crédits et licence" };

export default function CreditsPage() {
  return (
    <main className="safe-area mx-auto flex min-h-dvh max-w-2xl flex-col gap-5 text-lg">
      <h1 className="border-b-[3px] border-margin px-3 pt-4 pb-3 text-3xl font-bold">Crédits et licence</h1>
      <div className="flex flex-col gap-4 rounded-lg border-2 border-ink bg-white p-5">
        <p>
          Le jeu FlashMots d&apos;Alice Game est une nouvelle version de{" "}
          <a className="underline" href="https://forge.apps.education.fr/educajou/flashmots">
            FlashMots
          </a>
          , créé par <strong>Arnaud Champollion</strong> (Éducajou). Ses règles et ses listes de mots en sont reprises.
        </p>
        <p>
          Ce site est un logiciel libre distribué sous licence <strong>GNU GPL, version 2 ou ultérieure</strong>, sans
          aucune garantie.
        </p>
        <p>
          {/* Obligation de la licence GPL : les visiteurs doivent pouvoir obtenir le code de la version en ligne */}
          <a className="font-bold underline" href="https://github.com/clemsous-cli/alice-game">
            Code source de ce site
          </a>{" "}
          (GitHub).
        </p>
        <p>
          Voix enregistrées :{" "}
          <a className="underline" href="https://commons.wikimedia.org/wiki/Category:French_pronunciation">
            Wikimedia Commons
          </a>
          , dont les contributions du projet Lingua Libre. Chacune garde sa propre licence :{" "}
          <Link className="underline" href="/credits/voices">
            voir les auteurs des voix
          </Link>
          .
        </p>
        <p>Polices : Playwrite FR Trad et Atkinson Hyperlegible (SIL Open Font License).</p>
        <p>
          Vie privée : pas de compte, pas de mesure d&apos;audience. Les réglages restent sur votre appareil. Les voix
          enregistrées sont fournies par ce site.
        </p>
      </div>
      <Link href="/" className="self-start rounded-md border-2 border-ink bg-white px-5 py-3 font-bold">
        Retour à l&apos;accueil
      </Link>
    </main>
  );
}
