"use client";

import { useSyncExternalStore } from "react";
import { DEFAULT_SETTINGS, readSettings, subscribeSettings, writeSettings } from "./settings";

/** Donne les réglages actuels et la fonction pour les modifier. */
export function useSettings() {
  // Au moment de fabriquer la page (sans navigateur), on utilise les réglages par défaut
  const settings = useSyncExternalStore(subscribeSettings, readSettings, () => DEFAULT_SETTINGS);
  return [settings, writeSettings] as const;
}
