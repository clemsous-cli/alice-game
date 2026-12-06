// Outils sur le texte : comparaison des réponses et calcul du temps de lecture.
import { ignoreHyphens, isNumberInLetters } from "./numbers";

/**
 * Uniformise un texte avant comparaison : un téléphone ou un traitement de texte
 * peut produire des apostrophes, tirets ou espaces "typographiques" différents.
 */
export function normalizeText(text: string): string {
  return text
    .normalize("NFC")
    .replace(/[   ]/g, " ") // espaces insécables et fines
    .replace(/[‘’‛ʼ′`´]/g, "'") // apostrophes
    .replace(/[‐-―−]/g, "-") // tirets
    .replace(/\s+/g, " ")
    .trim()
    .replace(/ ?(['-]) ?/g, "$1") // pas d'espace autour des apostrophes et tirets
    .replace(/œ/g, "oe") // "oe" tapé en deux lettres vaut "œ"
    .replace(/Œ/g, "OE")
    .replace(/æ/g, "ae")
    .replace(/Æ/g, "AE");
}

/** La réponse est-elle juste ? Les majuscules ne comptent que si strictCase est activé. */
export function isCorrectAnswer(typed: string, expected: string, strictCase: boolean): boolean {
  let a = normalizeText(typed);
  let b = normalizeText(expected);
  // Nombres en lettres : « vingt-et-un » (orthographe rectifiée) vaut « vingt et un »
  if (isNumberInLetters(b)) {
    a = ignoreHyphens(a);
    b = ignoreHyphens(b);
  }
  return strictCase ? a === b : a.toLocaleLowerCase("fr") === b.toLocaleLowerCase("fr");
}

/**
 * Temps d'affichage du mot en millisecondes : plus le mot est long, plus on le laisse.
 * Formule reprise du FlashMots original (longueur puissance 1,3), avec un minimum de 0,8 s.
 */
export function readingTimeMs(word: string, readingFactor: number): number {
  return Math.max(800, Math.round(readingFactor * 0.1 * Math.pow(word.length, 1.3) * 1000));
}

/** Tire au sort "count" mots dans la liste (mélange de Fisher-Yates), sans modifier la liste. */
export function pickWords(list: readonly string[], count: number, random: () => number = Math.random): string[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, Math.max(0, Math.min(count, copy.length)));
}
