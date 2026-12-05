# Publier une mise à jour

## En trois gestes

1. Être sur le **wifi de la maison** (le serveur n'est accessible que de là), serveur allumé.
2. Les changements doivent être enregistrés (« commit »). Claude le fait quand il modifie le site.
3. Dans un terminal ouvert dans le dossier du projet :

```
npm run deploy
```

La commande teste le jeu, fabrique le site, envoie le code sur GitHub, publie la nouvelle version et vérifie les pages. À la première erreur, elle s'arrête et dit pourquoi. Le succès se termine par `✔ Version … en ligne`.

## Revenir à la version précédente

```
npm run deploy:rollback
```

Le serveur garde les 5 dernières versions. Chaque appel recule d'une version. Cette commande ne modifie pas le code sur GitHub : corrigez ensuite, puis relancez `npm run deploy`.

## En cas de problème

| Message | Que faire |
|---|---|
| « Des modifications ne sont pas encore enregistrées » | demander à Claude de les enregistrer |
| « Le serveur a refusé ou ne répond pas » | vérifier le wifi et que le serveur est allumé |
| Échec de `git push` | vérifier la connexion à GitHub : `gh auth status` |
| « Le site ne répond pas comme prévu » | `npm run deploy:rollback`, puis demander de l'aide |

## Sur un autre ordinateur

Le fichier `deploy.config.local.json` (adresse du serveur) n'est pas sur GitHub. Il contient :

```json
{
  "sshTarget": "utilisateur@adresse-du-serveur",
  "identityFile": "~/.ssh/nom-de-la-clé",
  "remoteDir": "alice-game",
  "siteUrl": "https://alice-game.site"
}
```
