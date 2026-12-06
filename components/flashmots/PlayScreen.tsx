"use client";

import { useEffect, useReducer, useRef } from "react";
import { sessionReducer, type Session } from "@/lib/flashmots/session";
import { isDigits } from "@/lib/flashmots/numbers";
import type { Settings } from "@/lib/flashmots/settings";
import { useAnswerInput } from "@/lib/flashmots/useAnswerInput";
import { useSessionEffects } from "@/lib/flashmots/useSessionEffects";
import { useIsTouch } from "@/lib/useIsTouch";
import { ActionBar } from "./ActionBar";
import { PlayHeader } from "./PlayHeader";
import { ProgressSquares } from "./ProgressSquares";
import { VirtualKeyboard } from "./VirtualKeyboard";
import { WordCard } from "./WordCard";

type Props = {
  initialSession: Session;
  settings: Settings;
  onSettingsChange: (change: Partial<Settings>) => void;
  onFinish: (session: Session) => void;
  onQuit: () => void;
};

export function PlayScreen({ initialSession, settings, onSettingsChange, onFinish, onQuit }: Props) {
  const [session, dispatch] = useReducer(sessionReducer, initialSession);
  const isTouch = useIsTouch();
  const inputRef = useRef<HTMLInputElement>(null);
  const writing = session.phase === "answer" || session.phase === "feedback";
  // Sur téléphone et tablette, le clavier du jeu est toujours là ; sur ordinateur, au choix
  const showKeyboard = writing && (isTouch || settings.desktopKeyboard);

  const { insert, erase } = useAnswerInput(session, dispatch, inputRef, isTouch);
  useSessionEffects(session, dispatch, settings);

  useEffect(() => {
    if (session.phase === "done") onFinish(session);
  }, [session, onFinish]);

  if (session.phase === "done") return null;

  return (
    <main className="safe-area mx-auto flex h-dvh max-w-3xl flex-col gap-2 overflow-y-auto short:max-w-none short:gap-1">
      <PlayHeader isTouch={isTouch} settings={settings} onSettingsChange={onSettingsChange} onQuit={onQuit} />
      <ProgressSquares results={session.results} index={session.index} />
      <div className="flex min-h-0 flex-1 flex-col gap-2 short:flex-row">
        <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-2">
          <WordCard session={session} settings={settings} isTouch={isTouch} inputRef={inputRef} dispatch={dispatch} />
          <ActionBar session={session} settings={settings} dispatch={dispatch} />
        </div>
        {showKeyboard && (
          <div className="short:w-3/5 short:self-end">
            <VirtualKeyboard uppercase={settings.uppercase} numeric={isDigits(session.results[session.index].word)} onType={insert} onErase={erase} />
          </div>
        )}
      </div>
    </main>
  );
}
