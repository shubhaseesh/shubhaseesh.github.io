"use client";

import { useSyncExternalStore } from "react";

/** One attribute on <html> is the whole state. CSS in globals.css does the rest. */
const attribute = "data-inspect";

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: [attribute] });
  return () => observer.disconnect();
}

export function useInspect() {
  const on = useSyncExternalStore(
    subscribe,
    () => document.documentElement.hasAttribute(attribute),
    () => false,
  );
  return { on, toggle: () => document.documentElement.toggleAttribute(attribute) };
}
