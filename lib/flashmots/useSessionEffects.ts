"use client";

import { useEffect, type Dispatch } from "react";
import type { Session, SessionAction } from "./session";
import type { Settings } from "./settings";
import { sayWord, stopSpeaking } from "./speech";
import { readingTimeMs } from "./text";

/** Durée d'affichage du résultat avant de continuer : plus longue quand il y a quelque chose à lire. */
function feedbackTimeMs(session: Session): number {
  if (session.lastCorrect) return 1300;
  return session.results[session.index].outcome === "failed" ? 3000 : 1800;
}

// Pause avant que la voix ne parte : l'enfant a le temps de se préparer, et le début du son n'est pas avalé
// par le changement d'écran (c'était le cas surtout sur téléphone)
const VOICE_DELAY_MS = 1000;

/** Les chronos et le son : tout ce qui se déclenche tout seul pendant l'exercice. */
export function useSessionEffects(session: Session, dispatch: Dispatch<SessionAction>, settings: Settings) {
  const { phase, turn, mode } = session;
  const word = session.results[session.index].word;
  const { readingFactor, memorySeconds, sound, autoSpeak, recordedVoice } = settings;
  const feedbackDelay = phase === "feedback" ? feedbackTimeMs(session) : 0;

  useEffect(() => {
    const timers: Partial<Record<Session["phase"], [SessionAction, number]>> = {
      look: [{ type: "lookEnded" }, readingTimeMs(word, readingFactor)],
      memorize: [{ type: "memorizeEnded" }, memorySeconds * 1000],
      feedback: [{ type: "feedbackEnded" }, feedbackDelay],
    };
    const timer = timers[phase];
    if (!timer) return;
    const id = window.setTimeout(() => dispatch(timer[0]), timer[1]);
    // Le chrono est annulé si la situation change avant la fin
    return () => window.clearTimeout(id);
  }, [phase, turn, word, readingFactor, memorySeconds, feedbackDelay, dispatch]);

  // Chaque nouvelle présentation du mot le fait entendre : toujours en dictée vocale,
  // et dans les autres exercices sauf si l'adulte l'a désactivé dans les réglages.
  // La voix part après une seconde, sans jamais dépasser le temps d'affichage du mot
  // (réglage « lecture rapide » : le mot ne doit pas disparaître avant d'être dit).
  useEffect(() => {
    if (!sound || (mode !== "dictation" && !autoSpeak)) return;
    const delay = mode === "dictation" ? VOICE_DELAY_MS : Math.min(VOICE_DELAY_MS, readingTimeMs(word, readingFactor) * 0.6);
    const id = window.setTimeout(() => sayWord(word, recordedVoice), delay);
    // Si on change de mot avant la fin de l'attente, la voix du mot précédent ne part pas
    return () => window.clearTimeout(id);
    // On ne relit pas le mot si seuls les réglages de son changent en cours de route
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn, mode, word]);

  useEffect(() => stopSpeaking, []);
}
