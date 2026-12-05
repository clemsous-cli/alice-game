// Correctif lancé après la fabrication du site.
// Sous Windows, Next.js range certains fichiers dans des sous-dossiers
// (__next.flashmots/__PAGE__.txt) alors que le navigateur les demande avec un point
// (__next.flashmots.__PAGE__.txt). On crée la version attendue. Sans effet ailleurs.
import { copyFileSync, readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";

let copied = 0;

function flatten(parent, folder, current) {
  for (const entry of readdirSync(current, { withFileTypes: true })) {
    const path = join(current, entry.name);
    if (entry.isDirectory()) flatten(parent, folder, path);
    else {
      copyFileSync(path, join(parent, `${folder}.${relative(join(parent, folder), path).split(sep).join(".")}`));
      copied += 1;
    }
  }
}

function walk(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (!entry.isDirectory() || entry.name === "_next") continue;
    const path = join(directory, entry.name);
    if (entry.name.startsWith("__next.")) flatten(directory, entry.name, path);
    else walk(path);
  }
}

walk("out");
console.log(`Export statique : ${copied} fichier(s) corrigé(s).`);
