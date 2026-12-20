"use client";
import { useEffect, useState, type ComponentType } from "react";

const QUERY = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

/**
 * Loads the cursor label only on devices with a mouse, once the page is
 * idle. Phones and tablets never download it.
 */
export function CursorLabelLoader() {
  const [Label, setLabel] = useState<ComponentType | null>(null);
  useEffect(() => {
    if (!window.matchMedia(QUERY).matches) return;
    let dead = false;
    const load = () =>
      import("./CursorLabel").then((m) => {
        if (!dead) setLabel(() => m.CursorLabel);
      });
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(load, { timeout: 3000 })
      : window.setTimeout(load, 1500);
    return () => {
      dead = true;
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else clearTimeout(idle);
    };
  }, []);
  return Label ? <Label /> : null;
}
