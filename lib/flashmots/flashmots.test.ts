import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { createSession, sessionReducer, type Session, type SessionAction } from "./session";
import { sanitizeSettings, DEFAULT_SETTINGS } from "./settings";
import { isCorrectAnswer, pickWords, readingTimeMs } from "./text";
import { getWords, LEVELS } from "./lists";
import { isDigits, numberToFrench, numberWords, spokenForm } from "./numbers";
import recordings from "./recordings.json";
import voiceCredits from "./voiceCredits.json";

const run = (session: Session, ...actions: SessionAction[]) => actions.reduce(sessionReducer, session);
const options = { mode: "text" as const, strictCase: false, keepAnswer: false };
const answer = (value: string): SessionAction[] => [{ type: "type", value }, { type: "submit" }, { type: "feedbackEnded" }];
const show: SessionAction[] = [{ type: "lookEnded" }, { type: "memorizeEnded" }];

describe("comparaison des réponses", () => {
  it("accepte les apostrophes typographiques et les espaces en trop", () => {
    expect(isCorrectAnswer(" aujourd’hui ", "aujourd'hui", false)).toBe(true);
  });
  it("exige les accents", () => {
    expect(isCorrectAnswer("tres", "très", false)).toBe(false);
  });
  it("tient compte des majuscules seulement si demandé", () => {
    expect(isCorrectAnswer("Nous", "nous", false)).toBe(true);
    expect(isCorrectAnswer("Nous", "nous", true)).toBe(false);
  });
});

describe("outils", () => {
  it("laisse plus de temps pour un mot long", () => {
    expect(readingTimeMs("aujourd'hui", 5)).toBeGreaterThan(readingTimeMs("ce", 5));
  });
  it("tire des mots différents sans modifier la liste", () => {
    const list = ["a", "b", "c", "d"];
    const picked = pickWords(list, 3);
    expect(new Set(picked).size).toBe(3);
    expect(list).toEqual(["a", "b", "c", "d"]);
    expect(pickWords(list, 50)).toHaveLength(4);
  });
  it("contient les cinq listes", () => {
    LEVELS.forEach((level) => expect(getWords(level).length).toBeGreaterThan(20));
  });
  it("dit le mot automatiquement par défaut, y compris avec des réglages déjà enregistrés", () => {
    expect(sanitizeSettings({ level: "CE1", sound: true }).autoSpeak).toBe(true);
    expect(sanitizeSettings({ autoSpeak: false }).autoSpeak).toBe(false);
  });
  it("ignore les réglages abîmés", () => {
    expect(sanitizeSettings("n'importe quoi")).toEqual(DEFAULT_SETTINGS);
    expect(sanitizeSettings({ level: "CM9", readingFactor: 100 }).readingFactor).toBe(9);
  });
});

describe("déroulement d'un exercice", () => {
  it("réussit deux mots puis termine", () => {
    const end = run(createSession(["nous", "ils"], options), ...show, ...answer("nous"), ...show, ...answer("ils"));
    expect(end.phase).toBe("done");
    expect(end.results.map((r) => r.outcome)).toEqual(["success", "success"]);
  });
  it("représente le mot après une erreur et compte les essais", () => {
    const end = run(createSession(["nous"], options), ...show, ...answer("nou"), ...show, ...answer("nous"));
    expect(end.results[0]).toMatchObject({ tries: 2, views: 2, outcome: "success" });
  });
  it("abandonne après quatre erreurs", () => {
    let session = createSession(["nous"], options);
    for (let i = 0; i < 4; i++) session = run(session, ...show, ...answer("x"));
    expect(session.phase).toBe("done");
    expect(session.results[0]).toMatchObject({ tries: 4, outcome: "failed" });
  });
  it("revoir compte un affichage mais pas un essai", () => {
    const session = run(createSession(["nous"], options), ...show, { type: "review" });
    expect(session.phase).toBe("look");
    expect(session.results[0]).toMatchObject({ tries: 1, views: 2 });
  });
  it("ignore une réponse vide et un double appui sur Valider", () => {
    const asking = run(createSession(["nous", "ils"], options), ...show);
    expect(run(asking, { type: "submit" }).phase).toBe("answer");
    const twice = run(asking, { type: "type", value: "nous" }, { type: "submit" }, { type: "submit" });
    expect(twice.index).toBe(0);
    expect(twice.phase).toBe("feedback");
  });
  it("en dictée vocale, n'affiche jamais le mot", () => {
    const start = createSession(["nous"], { ...options, mode: "dictation" });
    expect(start.phase).toBe("answer");
    expect(run(start, ...answer("x")).phase).toBe("answer");
  });
  it("en mode ardoise, l'adulte montre la réponse puis avance", () => {
    const start = createSession(["nous"], { ...options, mode: "slate" });
    const hidden = run(start, ...show);
    expect(hidden.phase).toBe("hidden");
    expect(run(hidden, { type: "reveal" }, { type: "next" }).phase).toBe("done");
  });
});

describe("voix enregistrées", () => {
  it("sont toutes fournies par le site, avec leur auteur et leur licence", () => {
    const entries = Object.entries(recordings);
    expect(entries.length).toBeGreaterThan(150);
    for (const [word, path] of entries) {
      expect(path).toMatch(/^\/voices\/[a-z0-9-]+\.mp3$/);
      expect(existsSync(`public${path}`), path).toBe(true);
      const credit = voiceCredits.find((c) => c.word === word);
      expect(credit?.author, word).toBeTruthy();
      expect(credit?.license, word).toBeTruthy();
    }
  });
});

describe("dictée de nombres", () => {
  it("écrit les nombres en lettres comme à l'école", () => {
    const expected: Record<number, string> = {
      0: "zéro", 1: "un", 16: "seize", 17: "dix-sept", 20: "vingt", 21: "vingt et un", 22: "vingt-deux",
      31: "trente et un", 69: "soixante-neuf", 70: "soixante-dix", 71: "soixante et onze", 72: "soixante-douze",
      77: "soixante-dix-sept", 80: "quatre-vingts", 81: "quatre-vingt-un", 91: "quatre-vingt-onze",
      99: "quatre-vingt-dix-neuf", 100: "cent", 101: "cent un", 180: "cent quatre-vingts", 200: "deux cents",
      201: "deux cent un", 280: "deux cent quatre-vingts", 381: "trois cent quatre-vingt-un", 999: "neuf cent quatre-vingt-dix-neuf",
      1000: "mille",
    };
    for (const [n, text] of Object.entries(expected)) expect(numberToFrench(Number(n)), n).toBe(text);
  });
  it("donne un texte différent à chaque nombre de 0 à 1000", () => {
    const all = Array.from({ length: 1001 }, (_, n) => numberToFrench(n));
    expect(new Set(all).size).toBe(1001);
  });
  it("tire les nombres de l'intervalle, de 1, 10 ou 100 en 100", () => {
    const options = { from: 0, to: 5, step: 1, writing: "digits" as const };
    expect(numberWords(options)).toEqual(["0", "1", "2", "3", "4", "5"]);
    expect(numberWords({ ...options, from: 5, to: 50, step: 10 })).toEqual(["10", "20", "30", "40", "50"]);
    expect(numberWords({ ...options, from: 100, to: 1000, step: 100 })).toHaveLength(10);
    expect(numberWords({ ...options, from: 11, to: 19, step: 10 })).toEqual([]);
    expect(numberWords({ ...options, from: 20, to: 22, writing: "letters" })).toEqual(["vingt", "vingt et un", "vingt-deux"]);
  });
  it("accepte les deux orthographes des nombres en lettres, mais pas les fautes", () => {
    expect(isCorrectAnswer("vingt-et-un", "vingt et un", false)).toBe(true);
    expect(isCorrectAnswer("quarante sept", "quarante-sept", false)).toBe(true);
    expect(isCorrectAnswer("Quatre-vingt", "quatre-vingts", false)).toBe(false);
    expect(isCorrectAnswer("deux cent", "deux cents", false)).toBe(false);
    expect(isCorrectAnswer("peut être", "peut-être", false)).toBe(false); // seuls les nombres sont concernés
    expect(isCorrectAnswer(" 47 ", "47", false)).toBe(true);
  });
  it("fait dire les chiffres en lettres", () => {
    expect(spokenForm("47")).toBe("quarante-sept");
    expect(spokenForm("nous")).toBe("nous");
    expect(isDigits("47")).toBe(true);
    expect(isDigits("4a")).toBe(false);
  });
  it("garde des réglages de nombres valides", () => {
    expect(sanitizeSettings({ level: "Nombres" }).level).toBe("Nombres");
    expect(sanitizeSettings({ numberFrom: 50, numberTo: 20 })).toMatchObject({ numberFrom: 20, numberTo: 50 });
    expect(sanitizeSettings({ numberTo: 99999, numberStep: 7, numberWriting: "x" })).toMatchObject({
      numberTo: 1000, numberStep: 1, numberWriting: "digits",
    });
  });
  it("a une voix enregistrée pour chaque nombre de 0 à 100", () => {
    const missing = Array.from({ length: 101 }, (_, n) => numberToFrench(n)).filter((text) => !(text in recordings));
    expect(missing).toEqual([]);
  });
});
