import type { Metadata } from "next";
import { FlashMotsGame } from "@/components/flashmots/FlashMotsGame";

export const metadata: Metadata = { title: "FlashMots" };

export default function FlashMotsPage() {
  return <FlashMotsGame />;
}
