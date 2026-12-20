"use client";

import { useEffect } from "react";

type ShortcutMap = Record<string, (e: KeyboardEvent) => void>;

/**
 * Register keyboard shortcuts. Keys are lowercased single keys or combos like "ctrl+s".
 * Ignores events when focus is inside input/textarea/select (unless force is true).
 */
export function useKeyboardShortcuts(
  map: ShortcutMap,
  options?: { enabled?: boolean; force?: boolean }
) {
  const enabled = options?.enabled ?? true;
  const force = options?.force ?? false;

  useEffect(() => {
    if (!enabled) return;

    function handler(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      const isTyping =
        tag === "input" ||
        tag === "textarea" ||
        tag === "select" ||
        target?.isContentEditable;

      if (isTyping && !force) return;

      const parts: string[] = [];
      if (e.ctrlKey || e.metaKey) parts.push("ctrl");
      if (e.shiftKey) parts.push("shift");
      if (e.altKey) parts.push("alt");
      parts.push(e.key.toLowerCase());

      const combo = parts.join("+");
      const single = e.key.toLowerCase();

      const fn = map[combo] || map[single];
      if (fn) {
        e.preventDefault();
        fn(e);
      }
    }

    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [map, enabled, force]);
}
