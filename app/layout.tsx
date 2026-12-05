import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible, Playwrite_FR_Trad } from "next/font/google";
import "./globals.css";

// Les polices sont téléchargées à la fabrication du site puis servies par notre serveur :
// les visiteurs ne contactent pas Google.
const atkinson = Atkinson_Hyperlegible({ variable: "--font-atkinson", weight: ["400", "700"], subsets: ["latin"] });
const playwrite = Playwrite_FR_Trad({ variable: "--font-playwrite" });

export const metadata: Metadata = {
  title: { default: "Alice Game", template: "%s · Alice Game" },
  description: "Des jeux pour apprendre, pour la famille, l'école et les amis.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#fdfeff",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="fr" className={`${atkinson.variable} ${playwrite.variable} antialiased`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
