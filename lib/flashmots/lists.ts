// Les listes de mots invariables par niveau (importées du FlashMots original).
import { numberWords, type NumberOptions } from "./numbers";
import wordLists from "./wordLists.json";

export const LEVELS = ["CP", "CE1", "CE2", "CM1", "CM2"] as const;
export type Level = (typeof LEVELS)[number];

/** Ce que l'on peut choisir à l'écran de départ : une liste de mots par niveau, ou des nombres. */
export const NUMBERS = "Nombres";
export type ListChoice = Level | typeof NUMBERS;

export function getWords(level: Level): string[] {
  return wordLists[level];
}

/** Les mots (ou nombres) parmi lesquels on tire la série. */
export function listFor(choice: ListChoice, numbers: NumberOptions): string[] {
  return choice === NUMBERS ? numberWords(numbers) : getWords(choice);
}

// Couleur du "papier" de chaque niveau
export const LEVEL_COLORS: Record<ListChoice, string> = {
  CP: "bg-[#FFF9C4]",
  CE1: "bg-[#D9F5D6]",
  CE2: "bg-[#FFE0EC]",
  CM1: "bg-[#D8ECFF]",
  CM2: "bg-[#EBE0FF]",
  Nombres: "bg-[#FFE9C7]",
};
