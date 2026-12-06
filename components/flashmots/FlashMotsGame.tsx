"use client";

import { useState } from "react";
import { listFor, NUMBERS } from "@/lib/flashmots/lists";
import { createSession, type Session } from "@/lib/flashmots/session";
import { stopSpeaking } from "@/lib/flashmots/speech";
import { pickWords } from "@/lib/flashmots/text";
import { useSettings } from "@/lib/flashmots/useSettings";
import { PlayScreen } from "./PlayScreen";
import { ResultsScreen } from "./ResultsScreen";
import { SetupScreen } from "./SetupScreen";

/** Chef d'orchestre : choisit l'écran à afficher (préparation, jeu ou résultats). */
export function FlashMotsGame() {
  const [settings, updateSettings] = useSettings();
  const [game, setGame] = useState<{ id: number; session: Session } | null>(null);
  const [finished, setFinished] = useState<Session | null>(null);

  function startWith(words: string[]) {
    const session = createSession(words, {
      mode: settings.mode,
      keepAnswer: settings.keepAnswer,
      // Avec les mots affichés en majuscules, exiger la casse exacte n'aurait pas de sens
      strictCase: settings.strictCase && !settings.uppercase,
    });
    setFinished(null);
    // "id" change à chaque partie : l'écran de jeu repart de zéro
    setGame((previous) => ({ id: (previous?.id ?? 0) + 1, session }));
    // En dictée vocale, jouer sans le son n'aurait aucun sens
    if (settings.mode === "dictation" && !settings.sound) updateSettings({ sound: true });
  }

  const startNewSeries = () => {
    const list = listFor(settings.level, {
      from: settings.numberFrom,
      to: settings.numberTo,
      step: settings.numberStep,
      writing: settings.numberWriting,
    });
    if (list.length > 0) startWith(pickWords(list, settings.wordCount));
  };

  function goToSetup() {
    stopSpeaking();
    setGame(null);
    setFinished(null);
  }

  if (finished) {
    return (
      <ResultsScreen
        session={finished}
        noun={settings.level === NUMBERS ? "nombre" : "mot"}
        onSameSeries={() => {
          const words = finished.results.map((r) => r.word);
          startWith(pickWords(words, words.length)); // mêmes mots, dans un autre ordre
        }}
        onNewSeries={startNewSeries}
        onHome={goToSetup}
      />
    );
  }

  if (game) {
    return (
      <PlayScreen
        key={game.id}
        initialSession={game.session}
        settings={settings}
        onSettingsChange={updateSettings}
        onFinish={setFinished}
        onQuit={goToSetup}
      />
    );
  }

  return <SetupScreen settings={settings} onSettingsChange={updateSettings} onStart={startNewSeries} />;
}
