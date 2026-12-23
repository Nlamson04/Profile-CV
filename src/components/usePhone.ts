import { useSyncExternalStore } from "react";

// A narrow desktop window still uses the desktop controls.
const query =
  "(hover: none) and (pointer: coarse) and (orientation: portrait) and (max-width: 730px), " +
  "(hover: none) and (pointer: coarse) and (orientation: landscape) and (max-height: 540px) and (max-width: 1024px)";

function subscribe(update: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener("change", update);
  return () => media.removeEventListener("change", update);
}

export function usePhone() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}
