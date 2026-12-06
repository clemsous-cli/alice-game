// Copie les voix enregistrées dans le projet, pour que le site les fournisse lui-même.
//   - lit les adresses d'origine dans scripts/voice-sources.json (mots) et scripts/number-voice-sources.json (nombres de 0 à 100)
//   - télécharge la version MP3 de chaque enregistrement (lue par tous les appareils, iPhone compris)
//   - note l'auteur et la licence de chacun (obligation des licences Creative Commons)
// Les fichiers déjà présents ne sont pas retéléchargés : en cas d'interruption, relancer suffit.
// Usage : node scripts/fetch-voices.mjs
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const API = "https://commons.wikimedia.org/w/api.php";
const HEADERS = { "User-Agent": "VoiceFetcher/1.0 (static educational site, one-time copy)" };
const FOLDER = "public/voices";
const PAUSE_MS = 1500; // on télécharge lentement : Wikimedia limite le nombre de demandes

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Demande une adresse et, si Wikimedia répond « trop de requêtes », attend le temps qu'il indique. */
async function politeFetch(url) {
  for (let attempt = 1; attempt <= 6; attempt++) {
    const response = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(60000) });
    if (response.ok) return response;
    if (response.status !== 429 && response.status !== 503) throw new Error(`${response.status} ${url}`);
    const wait = Number(response.headers.get("retry-after")) || 60;
    console.log(`  Wikimedia demande de patienter ${wait} s…`);
    await sleep((wait + 2) * 1000);
  }
  throw new Error(`Toujours refusé après plusieurs essais : ${url}`);
}

const titleOf = (url) => "File:" + decodeURIComponent(url.split("/").pop());

/** Auteur donné par Wikimedia sous forme de page web : on n'en garde que le texte. */
function plainText(html = "") {
  return html
    .replace(/<\/li>/g, " ; ")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .replace(/[ ;]+$/, "")
    .trim();
}

// Fiches sans champ « auteur » : relevé à la main sur la page de chaque fichier (historique et licence)
const KNOWN_AUTHORS = {
  assez: "Talam",
  "parce que": "Moyogo",
  pourquoi: "Azio (fichier mis en ligne par Moyogo)",
  sur: "Kipmaster",
};

/** Les enregistrements Lingua Libre indiquent la voix et la personne qui enregistre, souvent la même. */
function tidyAuthor(text) {
  const match = text.match(/^Speaker: (.+?) ; Recorder: (.+)$/);
  if (!match) return text.replace(/^User:/, "");
  const [, speaker, recorder] = match;
  return speaker === recorder ? speaker : `${speaker} (voix), ${recorder} (enregistrement)`;
}

/** Nom de fichier sans accents ni espaces, unique même pour « a » et « à ». */
function fileNameFor(word, used) {
  const base =
    word
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .replace(/œ/g, "oe")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "word";
  let name = `${base}.mp3`;
  for (let i = 2; used.has(name); i++) name = `${base}-${i}.mp3`;
  used.add(name);
  return name;
}

// 1. Fiches des fichiers (adresse MP3, auteur, licence), par paquets de 40
async function readInfo(titles) {
  const info = new Map();
  for (let i = 0; i < titles.length; i += 40) {
    const batch = titles.slice(i, i + 40);
    const query = new URLSearchParams({
      action: "query",
      format: "json",
      formatversion: "2",
      redirects: "1",
      prop: "videoinfo",
      viprop: "url|derivatives|extmetadata",
      titles: batch.join("|"),
    });
    const { query: result } = await (await politeFetch(`${API}?${query}`)).json();
    // Wikimedia peut réécrire un nom (espaces, fichier renommé) : on suit ces renvois
    const renames = new Map([...(result.normalized ?? []), ...(result.redirects ?? [])].map((r) => [r.from, r.to]));
    for (const title of batch) {
      let current = title;
      for (let hop = 0; hop < 3 && renames.has(current); hop++) current = renames.get(current);
      const page = result.pages.find((p) => p.title === current);
      if (page?.videoinfo) info.set(title, page.videoinfo[0]);
    }
    await sleep(PAUSE_MS);
  }
  return info;
}

const sources = JSON.parse(readFileSync("scripts/voice-sources.json", "utf8"));
// Les nombres s'ajoutent aux mots ; si un mot de la liste est aussi un nombre (« un »), on garde l'enregistrement du mot
if (existsSync("scripts/number-voice-sources.json")) {
  const numberSources = JSON.parse(readFileSync("scripts/number-voice-sources.json", "utf8"));
  for (const [text, url] of Object.entries(numberSources)) sources[text] ??= url;
}
const words = Object.keys(sources).sort((a, b) => a.localeCompare(b, "fr"));
const info = await readInfo(words.map((word) => titleOf(sources[word])));

mkdirSync(FOLDER, { recursive: true });
const used = new Set();
const recordings = {};
const credits = [];
const missing = [];

// 2. Téléchargement, un fichier à la fois
for (const [index, word] of words.entries()) {
  const name = fileNameFor(word, used);
  const file = info.get(titleOf(sources[word]));
  const mp3 = file?.derivatives?.find((d) => d.transcodekey === "mp3")?.src;
  if (!mp3) {
    missing.push(word);
    continue;
  }
  const path = join(FOLDER, name);
  if (!existsSync(path)) {
    try {
      const response = await politeFetch(mp3);
      if (!response.headers.get("content-type")?.startsWith("audio/")) throw new Error("ce n'est pas un son");
      writeFileSync(path, Buffer.from(await response.arrayBuffer()));
      console.log(`${index + 1}/${words.length} ${word}`);
    } catch (error) {
      console.log(`✖ ${word} : ${error.message}`);
      missing.push(word);
      continue;
    }
    await sleep(PAUSE_MS);
  }
  const meta = file.extmetadata ?? {};
  recordings[word] = `/voices/${name}`;
  credits.push({
    word,
    author: tidyAuthor(plainText(meta.Artist?.value)) || KNOWN_AUTHORS[word] || "auteur indiqué sur la page du fichier",
    license: meta.LicenseShortName?.value ?? "voir la page du fichier",
    licenseUrl: meta.LicenseUrl?.value ?? "",
    page: file.descriptionurl,
  });
}

writeFileSync("lib/flashmots/recordings.json", JSON.stringify(recordings, null, 1) + "\n");
writeFileSync("lib/flashmots/voiceCredits.json", JSON.stringify(credits, null, 1) + "\n");
console.log(`\n${credits.length} voix copiées sur ${words.length}.`);
if (missing.length) console.log("Non copiées (voix de l'appareil à la place) :", missing.join(", "));
