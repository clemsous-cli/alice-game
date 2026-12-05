import type { ReactNode } from "react";

type Props = { children: ReactNode; label?: string; className?: string; onPress: () => void };

export function KeyboardKey({ children, label, className = "bg-white", onPress }: Props) {
  return (
    <button
      type="button"
      aria-label={label}
      // La lettre s'écrit dès que le doigt touche l'écran : aucune frappe rapide n'est perdue.
      // preventDefault évite aussi que le champ de réponse perde le curseur sur ordinateur.
      onPointerDown={(event) => {
        event.preventDefault();
        if (event.button === 0) onPress();
      }}
      // detail vaut 0 quand le bouton est activé au clavier ou par un lecteur d'écran
      onClick={(event) => {
        if (event.detail === 0) onPress();
      }}
      className={`flex h-(--key-height) min-w-0 flex-1 items-center justify-center rounded-md border border-ink text-2xl font-bold active:bg-marker short:text-lg ${className}`}
    >
      {children}
    </button>
  );
}
