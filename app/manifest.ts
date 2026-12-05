import type { MetadataRoute } from "next";

// Fichier d'identité du site : permet de l'ajouter à l'écran d'accueil d'un téléphone
export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Alice Game",
    short_name: "Alice Game",
    description: "Des jeux pour apprendre, pour la famille, l'école et les amis.",
    lang: "fr",
    start_url: "/",
    display: "standalone",
    background_color: "#fdfeff",
    theme_color: "#fdfeff",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
