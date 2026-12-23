"use client";
/**
 * Wishlist store: product ids persisted to localStorage, same pattern as the
 * bag store. ⚠ MOCK: no account sync yet.
 */
import { useSyncExternalStore } from "react";
import { getProduct } from "@/data/products";
import { WISHLIST_KEY, RENAMED_PRODUCT_IDS } from "@/lib/config";

type Listener = () => void;

let ids: string[] = [];
let hydrated = false;
const listeners = new Set<Listener>();
const EMPTY: string[] = [];

function load() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  try {
    const raw = window.localStorage.getItem(WISHLIST_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    ids = Array.isArray(parsed)
      ? [...new Set(parsed
          .filter((x): x is string => typeof x === "string")
          .map((id) => RENAMED_PRODUCT_IDS[id] ?? id)
          .filter((id) => getProduct(id)))]
      : [];
  } catch {
    ids = [];
  }
}

function emit() {
  try {
    window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(ids));
  } catch {
    /* storage full / private mode: keep in memory */
  }
  listeners.forEach((l) => l());
}

/**
 * localStorage is read after the first paint (next frame, then a task), not
 * during hydration. Actions still load first, so nothing saved is overwritten.
 */
let scheduled = false;
function scheduleLoad() {
  if (hydrated || scheduled || typeof window === "undefined") return;
  scheduled = true;
  requestAnimationFrame(() =>
    window.setTimeout(() => {
      if (hydrated) return;
      load();
      listeners.forEach((l) => l());
    }, 0),
  );
}

function onStorage(e: StorageEvent) {
  if (e.key !== null && e.key !== WISHLIST_KEY) return;
  hydrated = false;
  load();
  listeners.forEach((notify) => notify());
}

function subscribe(l: Listener) {
  scheduleLoad();
  if (!listeners.size) window.addEventListener("storage", onStorage);
  listeners.add(l);
  return () => {
    listeners.delete(l);
    if (!listeners.size) window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot() {
  return ids;
}

export const wishlist = {
  toggle(productId: string): boolean {
    load();
    const on = !ids.includes(productId);
    ids = on ? [...ids, productId] : ids.filter((id) => id !== productId);
    emit();
    return on;
  },
};

export function useWishlist(): string[] {
  return useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);
}

export function useWishlisted(productId: string): boolean {
  return useWishlist().includes(productId);
}
