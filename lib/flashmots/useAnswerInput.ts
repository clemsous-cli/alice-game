"use client";

import { useEffect, type Dispatch, type RefObject } from "react";
import type { Session, SessionAction } from "./session";

/** Écrire et effacer, depuis le clavier du jeu ou depuis un vrai clavier. */
export function useAnswerInput(
  session: Session,
  dispatch: Dispatch<SessionAction>,
  inputRef: RefObject<HTMLInputElement | null>,
  isTouch: boolean,
) {
  const { typed, phase } = session;

  /** Sur ordinateur : écrit à l'endroit du curseur, puis le replace au bon endroit. */
  function editAtCursor(input: HTMLInputElement, text: string, deleteBefore: boolean) {
    let start = input.selectionStart ?? typed.length;
    const end = input.selectionEnd ?? typed.length;
    if (deleteBefore && start === end) start = Math.max(0, start - 1);
    dispatch({ type: "type", value: typed.slice(0, start) + text + typed.slice(end) });
    const caret = start + text.length;
    window.requestAnimationFrame(() => {
      input.focus();
      input.setSelectionRange(caret, caret);
    });
  }

  function insert(text: string) {
    if (phase !== "answer") return;
    if (inputRef.current) editAtCursor(inputRef.current, text, false);
    else dispatch({ type: "append", text });
  }

  function erase() {
    if (phase !== "answer") return;
    if (inputRef.current) editAtCursor(inputRef.current, "", true);
    else dispatch({ type: "backspace" });
  }

  // Sur un appareil tactile il n'y a pas de champ de saisie : on écoute quand même
  // un éventuel clavier physique branché à la tablette.
  useEffect(() => {
    if (!isTouch || phase !== "answer") return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.key === "Enter") dispatch({ type: "submit" });
      else if (event.key === "Backspace") dispatch({ type: "backspace" });
      else if (event.key.length === 1) dispatch({ type: "append", text: event.key });
      else return;
      event.preventDefault();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isTouch, phase, dispatch]);

  return { insert, erase };
}
