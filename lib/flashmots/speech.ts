// Prononciation des mots : voix humaine enregistrée si possible,
// sinon voix de synthèse de l'appareil.
import { spokenForm } from "./numbers";
import recordings from "./recordings.json";

const RECORDINGS: Record<string, string> = recordings;

let player: HTMLAudioElement | null = null;
let request = 0; // numéro de la demande en cours, pour ignorer les réponses en retard

function speakWithDevice(word: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const utterance = new SpeechSynthesisUtterance(word.toLocaleLowerCase("fr"));
  utterance.lang = "fr-FR";
  utterance.rate = 0.8;
  const voice = window.speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith("fr"));
  if (voice) utterance.voice = voice;
  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking() {
  request += 1;
  player?.pause();
  if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
}

export function sayWord(shown: string, useRecording: boolean) {
  stopSpeaking();
  // Un nombre en chiffres est dit en lettres : « 47 » devient « quarante-sept »
  const word = spokenForm(shown);
  const url = useRecording ? RECORDINGS[word.toLocaleLowerCase("fr")] : undefined;
  if (!url) {
    speakWithDevice(word);
    return;
  }

  const myRequest = request;
  let fellBack = false;
  // Si l'enregistrement ne peut pas être lu (pas de réseau, format refusé), on passe à la synthèse
  const fallBack = () => {
    if (fellBack || myRequest !== request) return;
    fellBack = true;
    speakWithDevice(word);
  };

  // Un seul lecteur réutilisé : les téléphones l'acceptent mieux qu'un nouveau à chaque mot
  player ??= new Audio();
  player.onerror = fallBack;
  player.src = url;
  player.play().catch(fallBack);
}
