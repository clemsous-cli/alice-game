"use client";

import { useLayoutEffect, useRef } from "react";

type Props = {
  text: string;
  maxSize: number;
  heightRatio?: number; // taille maximale en proportion de la hauteur de l'écran
  className?: string;
  highlight?: boolean;
};

/**
 * Affiche un texte sur une seule ligne, aussi gros que possible sans dépasser :
 * "ce" doit être énorme, "de temps en temps" doit tenir sur un petit téléphone.
 */
export function FittedText({ text, maxSize, heightRatio = 0.11, className = "", highlight = false }: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const box = boxRef.current;
    const span = textRef.current;
    if (!box || !span) return;

    function fit() {
      if (!box || !span) return;
      // La hauteur de l'écran limite aussi la taille (téléphone à l'horizontale)
      const limit = Math.max(20, Math.min(maxSize, window.innerHeight * heightRatio));
      span.style.fontSize = `${limit}px`;
      const ratio = (box.clientWidth * 0.94) / span.offsetWidth;
      if (ratio < 1) span.style.fontSize = `${limit * ratio}px`;
    }

    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    document.fonts.ready.then(fit); // la police cursive peut arriver après le premier affichage
    return () => observer.disconnect();
  }, [text, maxSize, heightRatio, className]);

  return (
    <div ref={boxRef} className="flex w-full justify-center overflow-hidden">
      <span
        ref={textRef}
        className={`inline-block px-[0.2em] leading-[1.9] whitespace-pre ${className} ${
          highlight ? "bg-[linear-gradient(to_bottom,transparent_40%,var(--color-marker)_40%,var(--color-marker)_70%,transparent_70%)]" : ""
        }`}
      >
        {text}
      </span>
    </div>
  );
}
