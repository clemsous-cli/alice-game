import type { WordResult } from "./session";

// Vert : trouvé du premier coup, puis jaune, orange, violet ; rose foncé : non trouvé
const TRY_COLORS = ["bg-[#8fd6a5]", "bg-[#ffe45c]", "bg-[#ffbc7a]", "bg-[#c9b3ff]"];

export function resultColor(result: WordResult): string {
  if (result.outcome === "failed") return "bg-[#ff8fab]";
  if (result.outcome === "pending") return "bg-white";
  return TRY_COLORS[Math.min(result.tries, TRY_COLORS.length) - 1];
}
