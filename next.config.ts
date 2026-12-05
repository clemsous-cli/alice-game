import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Génère un site fait de simples fichiers (dossier "out"), déposable sur n'importe quel serveur web
  output: "export",
  // Chaque page devient un dossier avec son index.html : compatible avec tous les serveurs
  trailingSlash: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
