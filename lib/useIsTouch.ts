"use client";

import { useSyncExternalStore } from "react";

// "pointer: coarse" = le moyen de pointage principal est un doigt (téléphone, tablette)
const QUERY = "(pointer: coarse)";

function subscribe(listener: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", listener);
  return () => media.removeEventListener("change", listener);
}

export function useIsTouch(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => true, // par prudence on suppose un écran tactile tant qu'on ne sait pas
  );
}
