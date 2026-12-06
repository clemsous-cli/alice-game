// Dictées de nombres : écriture des nombres en lettres, listes à tirer au sort, reconnaissance des réponses.

export const MAX_NUMBER = 1000;

export type NumberWriting = "digits" | "letters";
export type NumberOptions = { from: number; to: number; step: number; writing: NumberWriting };

const UNITS = ["zéro", "un", "deux", "trois", "quatre", "cinq", "six", "sept", "huit", "neuf"];
const TEENS = ["dix", "onze", "douze", "treize", "quatorze", "quinze", "seize", "dix-sept", "dix-huit", "dix-neuf"];
const TENS = ["", "", "vingt", "trente", "quarante", "cinquante", "soixante"];

/** De 0 à 99. Jamais suivi d'un autre mot dans nos nombres (≤ 1000), donc « quatre-vingts » garde son s. */
function belowHundred(n: number): string {
  if (n < 10) return UNITS[n];
  if (n < 20) return TEENS[n - 10];
  if (n < 70) {
    const [tens, unit] = [Math.floor(n / 10), n % 10];
    if (unit === 0) return TENS[tens];
    return unit === 1 ? `${TENS[tens]} et un` : `${TENS[tens]}-${UNITS[unit]}`;
  }
  if (n < 80) return n === 71 ? "soixante et onze" : `soixante-${TEENS[n - 70]}`;
  if (n === 80) return "quatre-vingts";
  return `quatre-vingt-${n < 90 ? UNITS[n - 80] : TEENS[n - 90]}`;
}

/**
 * Le nombre écrit en lettres, orthographe traditionnelle : « vingt et un », « soixante-douze »,
 * « quatre-vingts », « deux cents », « deux cent trois ». Valable de 0 à 1000.
 */
export function numberToFrench(n: number): string {
  if (!Number.isInteger(n) || n < 0 || n > MAX_NUMBER) throw new RangeError(`Nombre non géré : ${n}`);
  if (n === MAX_NUMBER) return "mille";
  if (n < 100) return belowHundred(n);
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  const hundred = hundreds === 1 ? "cent" : `${UNITS[hundreds]} cent${rest === 0 ? "s" : ""}`;
  return rest === 0 ? hundred : `${hundred} ${belowHundred(rest)}`;
}

/** La liste des nombres à travailler, écrits comme l'enfant doit les écrire (chiffres ou lettres). */
export function numberWords({ from, to, step, writing }: NumberOptions): string[] {
  const words: string[] = [];
  // On part du premier multiple du "saut" dans l'intervalle : de 10 en 10 entre 5 et 50 → 10, 20, 30, 40, 50
  for (let n = Math.ceil(from / step) * step; n <= to; n += step) {
    words.push(writing === "digits" ? String(n) : numberToFrench(n));
  }
  return words;
}

/** Vrai si le texte est un nombre en chiffres (« 47 »). */
export const isDigits = (text: string) => /^\d+$/.test(text);

let numberVocabulary: Set<string> | null = null; // les mots qui servent à écrire les nombres, calculés une fois

/** Vrai si le texte est un nombre écrit en lettres (« quarante-sept »). */
export function isNumberInLetters(text: string): boolean {
  if (!numberVocabulary) {
    numberVocabulary = new Set();
    for (let n = 0; n <= MAX_NUMBER; n++) numberToFrench(n).split(/[ -]/).forEach((part) => numberVocabulary!.add(part));
  }
  const known = numberVocabulary;
  const parts = text.toLocaleLowerCase("fr").split(/[ -]/);
  return parts.length > 0 && parts.every((part) => known.has(part));
}

/** Ce que la voix doit dire : pour « 47 », on lui fait lire « quarante-sept », qu'elle prononce toujours bien. */
export function spokenForm(word: string): string {
  return isDigits(word) && Number(word) <= MAX_NUMBER ? numberToFrench(Number(word)) : word;
}

/** Les traits d'union ne comptent pas pour les nombres : « vingt-et-un » vaut « vingt et un ». */
export function ignoreHyphens(text: string): string {
  return text.replace(/-/g, " ").replace(/\s+/g, " ").trim();
}
