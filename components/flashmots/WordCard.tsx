import type { Dispatch, RefObject } from "react";
import type { Session, SessionAction } from "@/lib/flashmots/session";
import type { Settings } from "@/lib/flashmots/settings";
import { NUMBERS } from "@/lib/flashmots/lists";
import { readingTimeMs } from "@/lib/flashmots/text";
import { AnswerField } from "./AnswerField";
import { FittedText } from "./FittedText";
import { TimeBar } from "./TimeBar";

type Props = {
  session: Session;
  settings: Settings;
  isTouch: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
  dispatch: Dispatch<SessionAction>;
};

/** La grande fiche centrale : le mot, la consigne ou la réponse selon le moment. */
export function WordCard({ session, settings, isTouch, inputRef, dispatch }: Props) {
  const { phase, mode, turn } = session;
  const result = session.results[session.index];
  // La cursive n'est pas lisible en majuscules : on passe alors en écriture droite
  const wordStyle = settings.uppercase ? "font-bold uppercase" : settings.cursive ? "font-cursive" : "font-bold";
  const noun = settings.level === NUMBERS ? "nombre" : "mot";
  const writing = phase === "answer" || phase === "feedback";

  return (
    <section className="flex min-h-36 flex-1 flex-col items-center justify-center gap-3 overflow-hidden rounded-lg border-2 border-ink bg-white p-3 text-center shadow-lg shadow-ink/15 tiny:gap-1 tiny:p-1.5 short:min-h-0 short:gap-1 short:p-2">
      {(phase === "look" || phase === "revealed") && (
        <FittedText text={result.word} maxSize={110} className={wordStyle} highlight />
      )}
      {phase === "look" && <TimeBar key={turn} durationMs={readingTimeMs(result.word, settings.readingFactor)} />}

      {phase === "memorize" && (
        <>
          <p className="text-2xl font-bold">{mode === "slate" ? `Écris le ${noun} sur ton ardoise` : `Garde le ${noun} dans ta tête…`}</p>
          <TimeBar key={`memory-${turn}`} durationMs={settings.memorySeconds * 1000} />
        </>
      )}

      {phase === "hidden" && <p className="text-3xl font-bold">Ardoises levées !</p>}

      {writing && (
        <>
          <p className="text-lg font-bold tiny:text-base tiny:leading-tight short:text-base">{mode === "dictation" ? "J'écoute, puis j'écris" : `J'écris le ${noun}`}</p>
          <AnswerField
            session={session}
            isTouch={isTouch}
            inputRef={inputRef}
            dispatch={dispatch}
            wordStyle={wordStyle}
          />
          <div role="status" className="min-h-8 text-xl font-bold tiny:min-h-6 tiny:text-base short:min-h-6 short:text-base">
            {phase === "feedback" && session.lastCorrect && <span className="text-leaf">Très bien !</span>}
            {phase === "feedback" && !session.lastCorrect && result.outcome === "pending" && (
              <span className="text-rose">Presque ! On regarde à nouveau.</span>
            )}
            {phase === "feedback" && result.outcome === "failed" && (
              <span className="text-rose">
                Le {noun} était : <span className={wordStyle}>{result.word}</span>
              </span>
            )}
          </div>
        </>
      )}
    </section>
  );
}
