"use client";
import { useSyncExternalStore } from "react";

const noop = () => () => {};

/** True on the client after hydration — avoids mismatches with localStorage state. */
export function useHydrated() {
  return useSyncExternalStore(noop, () => true, () => false);
}
