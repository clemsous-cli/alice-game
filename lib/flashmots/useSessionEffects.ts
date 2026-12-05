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
  // et dans les autres exercices sauf si l'adulte l'a désactivé dans les réglages
  useEffect(() => {
    if (sound && (mode === "dictation" || autoSpeak)) sayWord(word, recordedVoice);
    // On ne relit pas le mot si seuls les réglages de son changent en cours de route
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [turn, mode, word]);

  useEffect(() => stopSpeaking, []);
}
