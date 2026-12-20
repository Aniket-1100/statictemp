"use client";
/**
 * One polite live region for status messages ("Added Pixel Chalk Jacket, size M,
 * to bag"). Created on first use by a mounted component (ensureAnnouncer)
 * so it exists before the first message: live regions added together with
 * their text are often not read.
 */
let region: HTMLElement | null = null;

export function ensureAnnouncer() {
  if (region || typeof document === "undefined") return;
  region = document.createElement("div");
  region.className = "sr-only";
  region.setAttribute("aria-live", "polite");
  region.setAttribute("role", "status");
  region.dataset.announcer = "";
  document.body.appendChild(region);
}

export function announce(message: string) {
  ensureAnnouncer();
  if (!region) return;
  // Clear first so the same message twice is read twice
  region.textContent = "";
  const r = region;
  window.setTimeout(() => {
    r.textContent = message;
  }, 60);
}
