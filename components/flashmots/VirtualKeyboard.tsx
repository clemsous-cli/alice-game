"use client";

import { useState } from "react";
import { EraseIcon } from "./Icons";
import { KeyboardKey } from "./KeyboardKey";

const LETTER_ROWS = ["azertyuiop", "qsdfghjklm"];
const LAST_LETTERS = "wxcvbn'-";
// Deux pages de caractères spéciaux : les plus fréquents d'abord
const SPECIAL_PAGES = ["éèàêçùâîô", "ûïëüœæ,."];

type Props = { uppercase: boolean; numeric: boolean; onType: (text: string) => void; onErase: () => void };

const DIGIT_ROWS = ["12345", "67890"];

/** Clavier AZERTY intégré au jeu. */
export function VirtualKeyboard({ uppercase, numeric, onType, onErase }: Props) {
  const [page, setPage] = useState(0);
  const key = (char: string) => (
    <KeyboardKey key={char} onPress={() => onType(char)}>
      {uppercase ? char.toLocaleUpperCase("fr") : char}
    </KeyboardKey>
  );

  // Dictée de nombres écrits en chiffres : un pavé de chiffres, sans lettres
  if (numeric) {
    return (
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-1.5 select-none short:gap-1 short:[--key-height:clamp(30px,11dvh,44px)]">
        {DIGIT_ROWS.map((row) => (
          <div key={row} className="flex gap-1">
            {[...row].map(key)}
          </div>
        ))}
        <div className="flex justify-center">
          <KeyboardKey label="Effacer un chiffre" onPress={onErase} className="max-w-[50%] bg-[#ffe0ec]">
            <EraseIcon />
          </KeyboardKey>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-1.5 select-none short:gap-1 short:[--key-height:clamp(30px,11dvh,44px)]">
      {LETTER_ROWS.map((row) => (
        <div key={row} className="flex gap-1">
          {[...row].map(key)}
        </div>
      ))}
      <div className="flex gap-1">
        {[...LAST_LETTERS].map(key)}
        <KeyboardKey label="Effacer une lettre" onPress={onErase} className="!flex-[2] bg-[#ffe0ec]">
          <EraseIcon />
        </KeyboardKey>
      </div>
      <div className="flex gap-1">
        {[...SPECIAL_PAGES[page]].map(key)}
        <KeyboardKey label="Autres caractères" onPress={() => setPage((page + 1) % SPECIAL_PAGES.length)} className="bg-mist !text-sm">
          {page === 0 ? "ëœ" : "éà"}
        </KeyboardKey>
      </div>
      <div className="flex justify-center">
        <KeyboardKey label="Espace" onPress={() => onType(" ")} className="max-w-[70%] !text-base">
          espace
        </KeyboardKey>
      </div>
    </div>
  );
}
