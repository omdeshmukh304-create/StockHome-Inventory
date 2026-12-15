"use client";

import { useSyncExternalStore } from "react";

function subscribe() {
  return () => {};
}

/**
 * True only after hydration on the client.
 * Avoids setState-in-effect patterns for mount detection.
 */
export function useIsClient() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
