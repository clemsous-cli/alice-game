import type { Dispatch } from "react";
import type { Session, SessionAction } from "@/lib/flashmots/session";
import type { Settings } from "@/lib/flashmots/settings";
import { sayWord } from "@/lib/flashmots/speech";
import { ActionButton } from "./ActionButton";

type Props = { session: Session; settings: Settings; dispatch: Dispatch<SessionAction> };

/** Les boutons sous la fiche : ils changent selon le moment de l'exercice. */
export function ActionBar({ session, settings, dispatch }: Props) {
  const { phase, mode } = session;
  const word = session.results[session.index].word;
  const listen = (
    <ActionButton disabled={!settings.sound} onClick={() => sayWord(word, settings.recordedVoice)}>
      Écouter
    </ActionButton>
  );

  return (
    // La hauteur est réservée même sans bouton, pour que l'écran ne "saute" pas
    <div className="flex min-h-14 gap-2 short:min-h-11">
      {phase === "look" && (
        <>
          {listen}
          <ActionButton kind="primary" onClick={() => dispatch({ type: "lookEnded" })}>
            Je l&apos;ai en tête
          </ActionButton>
        </>
      )}
      {phase === "answer" && (
        <>
          {mode === "text" && <ActionButton onClick={() => dispatch({ type: "review" })}>Revoir</ActionButton>}
          {listen}
          <ActionButton kind="valid" disabled={session.typed.trim() === ""} onClick={() => dispatch({ type: "submit" })}>
            Je valide
          </ActionButton>
        </>
      )}
      {phase === "hidden" && (
        <ActionButton kind="primary" onClick={() => dispatch({ type: "reveal" })}>
          Montrer la correction
        </ActionButton>
      )}
      {phase === "revealed" && (
        <>
          {listen}
          <ActionButton kind="valid" onClick={() => dispatch({ type: "next" })}>
            Mot suivant
          </ActionButton>
        </>
      )}
    </div>
  );
}
