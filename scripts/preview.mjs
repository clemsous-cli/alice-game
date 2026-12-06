// Petit serveur pour essayer le site fabriqué (dossier "out").
//   npm run preview        : visible seulement sur cet ordinateur
//   npm run preview:phone  : visible aussi par les téléphones connectés au même wifi
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, resolve, sep } from "node:path";
import { networkInterfaces } from "node:os";

const root = resolve("out");
const shared = process.argv.includes("--lan");
const port = shared ? 4001 : 4000;
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".mp3": "audio/mpeg",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json",
};

if (!existsSync(root)) {
  console.error("Le dossier 'out' n'existe pas : lancez d'abord  npm run build");
  process.exit(1);
}

createServer((request, response) => {
  let path;
  try {
    path = join(root, decodeURIComponent(new URL(request.url, "http://local").pathname));
  } catch {
    response.writeHead(400).end();
    return;
  }
  // On ne sert jamais un fichier situé hors du dossier du site
  if (path !== root && !path.startsWith(root + sep)) {
    response.writeHead(403).end();
    return;
  }
  if (existsSync(path) && statSync(path).isDirectory()) path = join(path, "index.html");
  if (!existsSync(path)) {
    response.writeHead(404, { "content-type": types[".html"] });
    response.end(readFileSync(join(root, "404.html")));
    return;
  }
  response.writeHead(200, { "content-type": types[extname(path)] ?? "application/octet-stream" });
  response.end(readFileSync(path));
}).listen(port, shared ? "0.0.0.0" : "127.0.0.1", () => {
  console.log(`Sur cet ordinateur : http://localhost:${port}`);
  if (!shared) return;
  for (const address of Object.values(networkInterfaces()).flat()) {
    if (address && address.family === "IPv4" && !address.internal) {
      console.log(`Depuis un téléphone sur le même wifi : http://${address.address}:${port}`);
    }
  }
});
