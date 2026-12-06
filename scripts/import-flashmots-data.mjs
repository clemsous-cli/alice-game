// Importe les données du FlashMots original (GNU GPL, Arnaud Champollion) :
//   - les listes de mots par niveau (depuis script.js)
//   - les adresses des voix enregistrées, uniquement pour ces mots (depuis urls.js)
// Les fichiers sources sont lus comme du TEXTE : aucun code n'est exécuté.
// Usage : node scripts/import-flashmots-data.mjs <dossier du FlashMots original>
// Puis  : node scripts/fetch-voices.mjs  (copie les voix dans le projet)
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const sourceDir = process.argv[2];
if (!sourceDir) {
  console.error("Indiquez le dossier du FlashMots original.");
  process.exit(1);
}

const script = readFileSync(join(sourceDir, "script.js"), "utf8");
const lists = {};
for (const level of ["CP", "CE1", "CE2", "CM1", "CM2"]) {
  const match = script.match(new RegExp(`const liste_${level}_std = (\\[.*\\])`));
  if (!match) throw new Error(`Liste ${level} introuvable`);
  lists[level] = JSON.parse(match[1]);
}

const urls = readFileSync(join(sourceDir, "urls.js"), "utf8");

// Découpe le fichier en tableaux et lit chaque couple ["mot","fichier"]
function readTable(name) {
  const start = urls.search(new RegExp(`let ${name}\\s*=`));
  if (start < 0) throw new Error(`Tableau ${name} introuvable`);
  const next = urls.indexOf("\nlet ", start + 4);
  const block = urls.slice(start, next < 0 ? urls.length : next);
  const table = new Map();
  const pair = /\[\s*("(?:[^"\\]|\\.)*")\s*,\s*("(?:[^"\\]|\\.)*")\s*\]/g;
  for (const [, word, file] of block.matchAll(pair)) {
    const key = JSON.parse(word);
    if (!table.has(key)) table.set(key, JSON.parse(file));
  }
  return table;
}

const wikimedia = readTable("url_wikimedia");
const linguaLibre = [readTable("urlAudios1"), readTable("urlAudios2")];

const recordings = {};
const words = [...new Set(Object.values(lists).flat())].sort((a, b) => a.localeCompare(b, "fr"));
for (const word of words) {
  const key = word.toLowerCase();
  // Même ordre de priorité que l'original : Wikimedia, puis Lingua Libre
  if (wikimedia.has(key) && !wikimedia.get(key).includes("#N/D")) {
    recordings[key] = "https://upload.wikimedia.org/wikipedia/commons/" + wikimedia.get(key);
    continue;
  }
  const table = linguaLibre.find((candidate) => candidate.has(key));
  if (table) {
    recordings[key] =
      "https://commons.wikimedia.org/wiki/Special:FilePath/LL-Q150%20%28fra%29-" + table.get(key);
  }
}

writeFileSync("lib/flashmots/wordLists.json", JSON.stringify(lists, null, 1) + "\n");
writeFileSync("scripts/voice-sources.json", JSON.stringify(recordings, null, 1) + "\n");
console.log(`${words.length} mots, ${Object.keys(recordings).length} avec une voix enregistrée.`);
console.log("Sans voix :", words.filter((w) => !recordings[w.toLowerCase()]).join(", "));
console.log(Object.entries(lists).map(([k, v]) => `${k}: ${v.length}`).join(" | "));
