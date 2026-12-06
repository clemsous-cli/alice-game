// Publie le site en ligne.
//   npm run deploy            : teste, fabrique, envoie le code sur GitHub, publie, vérifie
//   npm run deploy:rollback   : remet en ligne la version précédente
// L'adresse du serveur est lue dans deploy.config.local.json, qui n'est jamais envoyé sur GitHub.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";

const CONFIG_FILE = "deploy.config.local.json";
const SOURCE_URL = "https://github.com/clemsous-cli/alice-game";
const KEPT_RELEASES = 5;

function fail(message) {
  console.error(`\n✖ ${message}`);
  process.exit(1);
}

if (!existsSync(CONFIG_FILE)) fail(`Fichier ${CONFIG_FILE} introuvable (voir docs/PUBLIER.md).`);
const config = JSON.parse(readFileSync(CONFIG_FILE, "utf8"));
const identityFile = config.identityFile.replace(/^~/, homedir());

// Lance une commande de ce PC et s'arrête à la première erreur
function run(command) {
  console.log(`\n▶ ${command}`);
  const result = spawnSync(command, { shell: true, stdio: "inherit" });
  if (result.status !== 0) fail(`La commande « ${command} » a échoué. Rien de plus n'a été fait.`);
}

function read(program, args) {
  const result = spawnSync(program, args, { encoding: "utf8" });
  if (result.status !== 0) fail(`${program} ${args.join(" ")} : ${result.stderr}`);
  return result.stdout.trim();
}

// Exécute une commande sur le serveur, avec la clé SSH (jamais de mot de passe)
function remote(command, input) {
  const result = spawnSync(
    "ssh",
    ["-o", "BatchMode=yes", "-o", "ConnectTimeout=10", "-o", "IdentitiesOnly=yes", "-i", identityFile, config.sshTarget, command],
    { input, encoding: "utf8" },
  );
  if (result.status !== 0) {
    fail(`Le serveur a refusé ou ne répond pas (êtes-vous sur le wifi de la maison ?)\n${result.stderr ?? ""}`);
  }
  return result.stdout.trim();
}

// Vérifie que le site en ligne répond comme attendu
async function checkSite() {
  const expected = [
    ["/", 200],
    ["/flashmots/", 200],
    ["/credits/", 200],
    ["/page-qui-n-existe-pas/", 404],
  ];
  // Une voix enregistrée, pour vérifier que le serveur la fournit bien comme un son
  const voice = Object.values(JSON.parse(readFileSync("lib/flashmots/recordings.json", "utf8")))[0];
  let ok = true;
  try {
    const response = await fetch(config.siteUrl + voice, { signal: AbortSignal.timeout(15000) });
    const type = response.headers.get("content-type");
    const good = response.status === 200 && type?.startsWith("audio/");
    console.log(`${good ? "✔" : "✖"} ${voice} → ${response.status} ${type}`);
    ok &&= good;
  } catch (error) {
    console.log(`✖ ${voice} → ${error.cause?.code ?? error.message}`);
    ok = false;
  }
  for (const [path, status] of expected) {
    try {
      const response = await fetch(config.siteUrl + path, { signal: AbortSignal.timeout(15000) });
      const body = await response.text();
      let good = response.status === status;
      if (good && path === "/credits/") good = body.includes(SOURCE_URL);
      console.log(`${good ? "✔" : "✖"} ${path} → ${response.status}`);
      ok &&= good;
    } catch (error) {
      console.log(`✖ ${path} → ${error.cause?.code ?? error.message}`);
      ok = false;
    }
  }
  return ok;
}

// Bascule le site sur une version déjà présente sur le serveur (changement instantané)
function activate(release) {
  remote(`cd ${config.remoteDir}/www && ln -sfn releases/${release} current.new && mv -T current.new current`);
}

async function deploy() {
  // Le code publié sur GitHub doit être exactement celui du site (obligation de la licence GPL)
  if (read("git", ["branch", "--show-current"]) !== "main") fail("Placez-vous sur la branche « main ».");
  if (read("git", ["status", "--porcelain"]) !== "") {
    fail("Des modifications ne sont pas encore enregistrées (commit). Demandez à Claude de les enregistrer.");
  }

  run("npm test");
  run("npm run lint");
  run("npm run build");
  run("git push origin main");

  const release = new Date().toISOString().replace(/\D/g, "").slice(0, 14);
  console.log(`\n▶ Envoi de la version ${release} sur le serveur`);
  const archive = spawnSync("tar", ["-czf", "-", "-C", "out", "."], { maxBuffer: 200 * 1024 * 1024 });
  if (archive.status !== 0) fail(`Impossible de préparer l'archive : ${archive.stderr}`);
  const folder = `${config.remoteDir}/www/releases/${release}`;
  remote(`mkdir -p ${folder} && tar -xzf - -C ${folder} && chmod -R u=rwX,go=rX ${folder}`, archive.stdout);
  activate(release);

  // On ne garde que les dernières versions, pour pouvoir revenir en arrière sans remplir le disque
  remote(`cd ${config.remoteDir}/www/releases && ls -1 | sort -r | tail -n +${KEPT_RELEASES + 1} | xargs -r rm -rf --`);

  console.log("\n▶ Vérification du site en ligne");
  if (!(await checkSite())) {
    fail("Le site ne répond pas comme prévu. Pour revenir à la version précédente : npm run deploy:rollback");
  }
  console.log(`\n✔ Version ${release} en ligne : ${config.siteUrl}`);
}

async function rollback() {
  const current = remote(`basename "$(readlink ${config.remoteDir}/www/current)"`);
  const releases = remote(`ls -1 ${config.remoteDir}/www/releases`).split("\n").sort();
  const previous = releases[releases.indexOf(current) - 1];
  if (!previous) fail("Aucune version plus ancienne sur le serveur.");
  activate(previous);
  console.log(`✔ Retour à la version ${previous} (au lieu de ${current}).\n`);
  await checkSite();
}

if (process.argv.includes("--rollback")) await rollback();
else await deploy();
