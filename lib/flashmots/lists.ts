// Les listes de mots invariables par niveau (importées du FlashMots original).
import wordLists from "./wordLists.json";

export const LEVELS = ["CP", "CE1", "CE2", "CM1", "CM2"] as const;
export type Level = (typeof LEVELS)[number];

export function getWords(level: Level): string[] {
  return wordLists[level];
}

// Couleur du "papier" de chaque niveau
export const LEVEL_COLORS: Record<Level, string> = {
  CP: "bg-[#FFF9C4]",
  CE1: "bg-[#D9F5D6]",
  CE2: "bg-[#FFE0EC]",
  CM1: "bg-[#D8ECFF]",
  CM2: "bg-[#EBE0FF]",
};
