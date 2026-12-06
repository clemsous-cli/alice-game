# Alice Game

Des jeux pour apprendre, en famille, à l'école et entre amis. Premier jeu : **FlashMots**.

## Commandes

| Commande | Ce qu'elle fait |
|---|---|
| `npm install` | installe les outils (une seule fois) |
| `npm run dev` | lance le site sur votre ordinateur : http://localhost:3000 |
| `npm test` | vérifie automatiquement les règles du jeu |
| `npm run build` | fabrique le site à mettre en ligne, dans le dossier `out` |
| `npm run preview` | montre le site fabriqué : http://localhost:4000 |
| `npm run preview:phone` | idem sur le port 4001, visible par les téléphones du même wifi (l'adresse s'affiche) |
| `node scripts/fetch-voices.mjs` | recopie les voix (mots et nombres de 0 à 100) depuis Wikimedia Commons |

## Organisation

- `app/` : les pages (accueil, FlashMots, crédits)
- `components/flashmots/` : les morceaux d'écran du jeu, un par fichier
- `lib/flashmots/` : les règles du jeu, le son, les réglages, les listes de mots
- `scripts/` : import des données d'origine et correctif de fabrication

## Mise en ligne

`npm run deploy` publie le site sur https://alice-game.site (voir [docs/PUBLIER.md](docs/PUBLIER.md)). Le site n'est fait que de fichiers (dossier `out`) : aucune base de données n'est nécessaire.

## Licence et crédits

Logiciel libre sous licence **GNU GPL, version 2 ou ultérieure** (voir `LICENSE`).
Code source : https://github.com/clemsous-cli/alice-game
D'après [FlashMots](https://forge.apps.education.fr/educajou/flashmots) d'**Arnaud Champollion** (Éducajou).
Voix enregistrées (`public/voices/`) : Wikimedia Commons et Lingua Libre. Elles ne sont pas sous GPL : chacune garde sa licence, listée dans `lib/flashmots/voiceCredits.json` et sur la page « Auteurs des voix » du site.
