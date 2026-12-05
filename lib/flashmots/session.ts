// Déroulement d'un exercice, écrit comme une "machine à états" :
// à partir de la situation actuelle et d'une action, on calcule la situation suivante.
// Aucun affichage ici, ce qui permet de tester toutes les règles automatiquement.
import { isCorrectAnswer } from "./text";

export const MAX_TRIES = 4;
export const MAX_LENGTH = 40; // longueur maximale d'une réponse

export type Mode = "text" | "dictation" | "slate";

/**
 * look     : le mot est affiché
 * memorize : le mot est caché (en mode ardoise, la classe écrit)
 * answer   : l'enfant écrit
 * feedback : on montre si c'est juste
 * hidden   : mode ardoise, en attente de la correction
 * revealed : mode ardoise, correction affichée
 * done     : exercice terminé
 */
export type Phase = "look" | "memorize" | "answer" | "feedback" | "hidden" | "revealed" | "done";

export type WordResult = {
  word: string;
  tries: number;
  views: number;
  outcome: "pending" | "success" | "failed";
};

export type Session = {
  mode: Mode;
  phase: Phase;
  index: number; // position du mot en cours
  turn: number; // augmente à chaque nouvelle présentation (relance les chronos et le son)
  typed: string;
  lastCorrect: boolean;
  strictCase: boolean;
  keepAnswer: boolean;
  results: WordResult[];
};

export type SessionAction =
  | { type: "lookEnded" }
  | { type: "memorizeEnded" }
  | { type: "type"; value: string }
  | { type: "append"; text: string }
  | { type: "backspace" }
  | { type: "submit" }
  | { type: "feedbackEnded" }
  | { type: "review" }
  | { type: "reveal" }
  | { type: "next" };

export type SessionOptions = {
  mode: Mode;
  strictCase: boolean;
  keepAnswer: boolean;
};

/** En dictée vocale, le mot n'est jamais affiché : on passe directement à l'écriture. */
function firstPhase(mode: Mode): Phase {
  return mode === "dictation" ? "answer" : "look";
}

export function createSession(words: string[], options: SessionOptions): Session {
  return {
    ...options,
    phase: words.length ? firstPhase(options.mode) : "done",
    index: 0,
    turn: 0,
    typed: "",
    lastCorrect: false,
    results: words.map((word, i) => ({
      word,
      tries: i === 0 ? 1 : 0,
      views: i === 0 ? 1 : 0,
      outcome: "pending",
    })),
  };
}

/** Modifie le résultat du mot en cours sans toucher aux autres. */
function updateCurrent(session: Session, change: (result: WordResult) => WordResult): WordResult[] {
  return session.results.map((result, i) => (i === session.index ? change(result) : result));
}

/** Passe au mot suivant, ou termine l'exercice. */
function goToNextWord(session: Session): Session {
  const index = session.index + 1;
  if (index >= session.results.length) return { ...session, phase: "done" };
  const next: Session = { ...session, index, turn: session.turn + 1, typed: "", phase: firstPhase(session.mode) };
  return { ...next, results: updateCurrent(next, (r) => ({ ...r, tries: 1, views: 1 })) };
}

export function sessionReducer(session: Session, action: SessionAction): Session {
  // Chaque action n'est acceptée que dans la bonne phase : un double appui
  // ou un chrono en retard ne peut donc pas faire sauter un mot.
  switch (action.type) {
    case "lookEnded":
      return session.phase === "look" ? { ...session, phase: "memorize" } : session;

    case "memorizeEnded":
      if (session.phase !== "memorize") return session;
      return { ...session, phase: session.mode === "slate" ? "hidden" : "answer" };

    case "type":
      return session.phase === "answer" ? { ...session, typed: action.value.slice(0, MAX_LENGTH) } : session;

    // "append" et "backspace" partent du texte le plus récent : aucune lettre ne se perd
    // quand on tape très vite
    case "append":
      return session.phase === "answer" ? { ...session, typed: (session.typed + action.text).slice(0, MAX_LENGTH) } : session;

    case "backspace":
      return session.phase === "answer" ? { ...session, typed: session.typed.slice(0, -1) } : session;

    case "submit": {
      if (session.phase !== "answer" || session.typed.trim() === "") return session;
      const current = session.results[session.index];
      const correct = isCorrectAnswer(session.typed, current.word, session.strictCase);
      const outcome = correct ? "success" : current.tries >= MAX_TRIES ? "failed" : "pending";
      return {
        ...session,
        phase: "feedback",
        lastCorrect: correct,
        results: updateCurrent(session, (r) => ({ ...r, outcome })),
      };
    }

    case "feedbackEnded": {
      if (session.phase !== "feedback") return session;
      if (session.results[session.index].outcome !== "pending") return goToNextWord(session);
      // Erreur : on représente le même mot, ce qui compte un essai de plus
      return {
        ...session,
        phase: firstPhase(session.mode),
        turn: session.turn + 1,
        typed: "",
        results: updateCurrent(session, (r) => ({ ...r, tries: r.tries + 1, views: r.views + 1 })),
      };
    }

    case "review":
      // Revoir le modèle compte un affichage de plus, mais pas un essai
      if (session.phase !== "answer" || session.mode !== "text") return session;
      return {
        ...session,
        phase: "look",
        turn: session.turn + 1,
        typed: session.keepAnswer ? session.typed : "",
        results: updateCurrent(session, (r) => ({ ...r, views: r.views + 1 })),
      };

    case "reveal":
      return session.phase === "hidden" ? { ...session, phase: "revealed" } : session;

    case "next":
      if (session.phase !== "revealed") return session;
      return goToNextWord({ ...session, results: updateCurrent(session, (r) => ({ ...r, outcome: "success" })) });
  }
}
