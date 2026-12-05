// Réglages du jeu, gardés dans le navigateur de l'appareil (rien n'est envoyé sur Internet).
import { LEVELS, type Level } from "./lists";
import type { Mode } from "./session";

export type Settings = {
  level: Level;
  mode: Mode;
  wordCount: number;
  readingFactor: number; // 1 (rapide) à 9 (lent)
  memorySeconds: number; // 0 à 10
  cursive: boolean;
  uppercase: boolean;
  sound: boolean;
  autoSpeak: boolean; // le mot est dit dès qu'il s'affiche (la dictée le dit toujours)
  recordedVoice: boolean;
  strictCase: boolean;
  keepAnswer: boolean;
  desktopKeyboard: boolean; // clavier à l'écran affiché sur ordinateur
};

export const DEFAULT_SETTINGS: Settings = {
  level: "CP",
  mode: "text",
  wordCount: 10,
  readingFactor: 5,
  memorySeconds: 3,
  cursive: true,
  uppercase: false,
  sound: true,
  autoSpeak: true,
  recordedVoice: true,
  strictCase: false,
  keepAnswer: false,
  desktopKeyboard: false,
};

const STORAGE_KEY = "alice-game:flashmots";
const MODES: Mode[] = ["text", "dictation", "slate"];

/** Ne garde que des valeurs valides : un stockage abîmé ou ancien ne doit pas casser le jeu. */
export function sanitizeSettings(raw: unknown): Settings {
  const input = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  const result: Settings = { ...DEFAULT_SETTINGS };
  const bool = (key: "cursive" | "uppercase" | "sound" | "autoSpeak" | "recordedVoice" | "strictCase" | "keepAnswer" | "desktopKeyboard") => {
    if (typeof input[key] === "boolean") result[key] = input[key] as boolean;
  };
  const num = (key: "wordCount" | "readingFactor" | "memorySeconds", min: number, max: number) => {
    const value = input[key];
    if (typeof value === "number" && Number.isFinite(value)) result[key] = Math.min(max, Math.max(min, value));
  };
  if (LEVELS.includes(input.level as Level)) result.level = input.level as Level;
  if (MODES.includes(input.mode as Mode)) result.mode = input.mode as Mode;
  num("wordCount", 1, 200);
  num("readingFactor", 1, 9);
  num("memorySeconds", 0, 10);
  (["cursive", "uppercase", "sound", "autoSpeak", "recordedVoice", "strictCase", "keepAnswer", "desktopKeyboard"] as const).forEach(bool);
  return result;
}

// --- Petit "magasin" : les composants s'abonnent et sont prévenus à chaque changement ---
let current: Settings | null = null;
const listeners = new Set<() => void>();

export function readSettings(): Settings {
  if (current) return current;
  try {
    current = sanitizeSettings(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null"));
  } catch {
    current = DEFAULT_SETTINGS; // navigation privée ou contenu illisible
  }
  return current;
}

export function writeSettings(change: Partial<Settings>): void {
  current = sanitizeSettings({ ...readSettings(), ...change });
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch {
    // Stockage indisponible : le réglage reste valable jusqu'à la fermeture de la page
  }
  listeners.forEach((listener) => listener());
}

export function subscribeSettings(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
