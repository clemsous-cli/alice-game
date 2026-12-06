"use client";

import { useState } from "react";
import { MAX_NUMBER } from "@/lib/flashmots/numbers";

type Props = { label: string; value: number; onChange: (value: number) => void };

/**
 * Un nombre entre 0 et 1000, avec boutons − et +, mais aussi modifiable au clavier.
 * Pendant la frappe on garde le texte tel quel (le champ peut être vide un instant) ;
 * seul un nombre valide est transmis.
 */
export function NumberField({ label, value, onChange }: Props) {
  const [draft, setDraft] = useState<string | null>(null);
  const BUTTON = "size-12 shrink-0 rounded-md border-2 border-ink bg-white text-2xl font-bold disabled:opacity-35";

  function type(text: string) {
    const digits = text.replace(/\D/g, "").slice(0, 4);
    setDraft(digits);
    if (digits !== "" && Number(digits) <= MAX_NUMBER) onChange(Number(digits));
  }

  return (
    <div className="flex items-center gap-2">
      <button type="button" aria-label={`${label} : moins`} className={BUTTON} disabled={value <= 0} onClick={() => onChange(value - 1)}>
        −
      </button>
      <input
        type="text"
        inputMode="numeric"
        aria-label={label}
        value={draft ?? String(value)}
        onChange={(event) => type(event.target.value)}
        onBlur={() => setDraft(null)}
        className="h-12 w-20 rounded-md border-2 border-ink bg-white text-center text-2xl font-bold"
      />
      <button type="button" aria-label={`${label} : plus`} className={BUTTON} disabled={value >= MAX_NUMBER} onClick={() => onChange(value + 1)}>
        +
      </button>
    </div>
  );
}
