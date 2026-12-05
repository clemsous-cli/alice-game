import { useEffect, type Dispatch, type RefObject } from "react";
import type { Session, SessionAction } from "@/lib/flashmots/session";
import { FittedText } from "./FittedText";

type Props = {
  session: Session;
  isTouch: boolean;
  inputRef: RefObject<HTMLInputElement | null>;
  dispatch: Dispatch<SessionAction>;
  wordStyle: string;
};

export function AnswerField({ session, isTouch, inputRef, dispatch, wordStyle }: Props) {
  const { phase, typed, lastCorrect } = session;
  const color = phase !== "feedback" ? "border-ink" : lastCorrect ? "border-leaf text-leaf" : "border-rose text-rose";

  useEffect(() => {
    if (phase === "answer") inputRef.current?.focus();
  }, [phase, inputRef]);

  // Téléphone / tablette : pas de vrai champ de saisie, pour que le clavier du système
  // (et ses suggestions qui souffleraient la réponse) ne s'ouvre jamais.
  if (isTouch) {
    return (
      <div role="status" aria-label="Ta réponse" className={`flex min-h-20 w-full shrink-0 items-center rounded-md border-2 bg-mist/40 pt-1 pb-4 short:min-h-12 short:pt-0 short:pb-3 ${color}`}>
        <FittedText text={typed || " "} maxSize={60} heightRatio={0.078} className={wordStyle} />
      </div>
    );
  }

  const size = Math.max(22, Math.min(52, 760 / Math.max(typed.length, 1)));
  return (
    <input
      ref={inputRef}
      type="text"
      aria-label="Ta réponse"
      value={typed}
      readOnly={phase !== "answer"}
      onChange={(event) => dispatch({ type: "type", value: event.target.value })}
      onKeyDown={(event) => {
        if (event.key === "Enter") dispatch({ type: "submit" });
      }}
      // Aucune aide à la saisie : elle donnerait la réponse
      autoComplete="off"
      autoCorrect="off"
      autoCapitalize="off"
      spellCheck={false}
      maxLength={40}
      style={{ fontSize: size }}
      className={`h-36 w-full max-w-2xl shrink-0 rounded-md border-2 bg-mist/40 pb-6 text-center outline-none focus-visible:border-4 focus-visible:outline-none ${color} ${wordStyle}`}
    />
  );
}
