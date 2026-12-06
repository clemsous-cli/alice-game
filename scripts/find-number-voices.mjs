// Cherche sur Wikimedia Commons un enregistrement (Lingua Libre) pour chaque nombre de 0 à 100.
// Écrit scripts/number-voice-sources.json, ensuite lu par fetch-voices.mjs.
// On préfère une même voix pour un maximum de nombres, afin que la série sonne régulièrement.
// Usage : node --experimental-strip-types scripts/find-number-voices.mjs
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { numberToFrench } from "../lib/flashmots/numbers.ts";

const API = "https://commons.wikimedia.org/w/api.php";
const HEADERS = { "User-Agent": "VoiceFinder/1.0 (static educational site, one-time lookup)" };
const PAUSE_MS = 1500;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function politeFetch(url) {
  for (let attempt = 1; attempt <= 6; attempt++) {
    const response = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(60000) });
    if (response.ok) return response;
    if (response.status !== 429 && response.status !== 503) throw new Error(`${response.status} ${url}`);
    const wait = Number(response.headers.get("retry-after")) || 60;
    console.log(`  Wikimedia demande de patienter ${wait} s…`);
    await sleep((wait + 2) * 1000);
  }
  throw new Error("Toujours refusé");
}

const needed = Array.from({ length: 101 }, (_, n) => numberToFrench(n));
const found = new Map(); // nombre en lettres → { voix → titre du fichier }

// Si le fichier existe déjà, on ne cherche que les nombres qui y manquent (relancer ne refait pas tout)
const FILE = "scripts/number-voice-sources.json";
const already = existsSync(FILE) ? JSON.parse(readFileSync(FILE, "utf8")) : {};
const voiceOf = (url) => decodeURIComponent(url.split("/").pop()).match(/^LL-Q150 \(fra\)-(.+?)-/)?.[1];
const usedVoices = [...new Set(Object.values(already).map(voiceOf))];

for (const text of needed) {
  if (already[text]) continue;
  // L'orthographe des fichiers varie : « vingt et un » ou « vingt-et-un »
  const spellings = [...new Set([text, text.replace(/ /g, "-")])];
  const voices = {};
  for (const spelling of spellings) {
    const query = new URLSearchParams({
      action: "query",
      format: "json",
      list: "search",
      srnamespace: "6",
      srlimit: "50",
      srsearch: `intitle:"fra" intitle:"${spelling}" LL-Q150`,
    });
    const { query: result } = await (await politeFetch(`${API}?${query}`)).json();
    for (const { title } of result.search) {
      const match = title.match(/^File:LL-Q150 \(fra\)-(.+?)-(.+)\.wav$/);
      // Le nom doit finir exactement par le nombre voulu (« vingt » ne doit pas prendre « vingt-deux »)
      if (match && match[2].toLocaleLowerCase("fr") === spelling) voices[match[1]] ??= title;
    }
    await sleep(PAUSE_MS);
  }
  found.set(text, voices);
  console.log(`${text} : ${Object.keys(voices).length} voix`);
}

// Choix des voix : celle qui couvre le plus de nombres, puis celle qui comble les trous, etc.
const sources = { ...already };
const left = new Set(needed.filter((text) => !already[text]));
const count = {};
for (const voices of found.values()) for (const voice of Object.keys(voices)) count[voice] = (count[voice] ?? 0) + 1;
while (left.size) {
  const coverage = {};
  for (const text of left) for (const voice of Object.keys(found.get(text))) coverage[voice] = (coverage[voice] ?? 0) + 1;
  // On préfère d'abord les voix déjà retenues, pour garder une série cohérente
  const best = Object.entries(coverage).sort((a, b) => {
    const known = (voice) => (usedVoices.includes(voice) ? 1 : 0);
    return known(b[0]) - known(a[0]) || b[1] - a[1];
  })[0]?.[0];
  if (!best) break;
  for (const text of [...left]) {
    const title = found.get(text)[best];
    if (title) {
      sources[text] = `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(title.replace(/^File:/, ""))}`;
      left.delete(text);
    }
  }
  console.log(`voix retenue : ${best} (${Object.keys(sources).length}/${needed.length})`);
}

writeFileSync(FILE, JSON.stringify(sources, null, 1) + "\n");
console.log(`\n${Object.keys(sources).length} nombres trouvés sur ${needed.length}.`);
if (left.size) console.log("Sans enregistrement (voix de l'appareil à la place) :", [...left].join(", "));
