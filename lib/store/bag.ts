"use client";
/**
 * Bag store — tiny external store (no dependency) persisted to localStorage.
 * ⚠ MOCK: there is no cart API yet. Swap `persist`/`load` for API calls later;
 * components only use the hooks/actions below.
 */
import { useSyncExternalStore } from "react";
import { getProduct } from "@/data/products";
import { BAG_KEY, RENAMED_PRODUCT_IDS } from "@/lib/config";
import type { BagLine, Size } from "@/lib/types";

type Listener = () => void;

let lines: BagLine[] = [];
let hydrated = false;
const listeners = new Set<Listener>();
const EMPTY: BagLine[] = [];

function load() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  try {
    const raw = window.localStorage.getItem(BAG_KEY);
    const parsed = raw ? (JSON.parse(raw) as BagLine[]) : [];
    lines = [];
    if (Array.isArray(parsed))
      lines = parsed
        .map((l) => ({ ...l, colour: l?.colour ?? 0, productId: RENAMED_PRODUCT_IDS[l?.productId] ?? l?.productId }))
        .filter(l => {
          const p = getProduct(l.productId);
          return Number.isSafeInteger(l.qty) && l.qty > 0 && Number.isInteger(l.colour) && p?.colours[l.colour] && p.sizes.some(s => s.available && s.size === l.size);
        });
  } catch {
    lines = [];
  }
}

function persist() {
  try {
    window.localStorage.setItem(BAG_KEY, JSON.stringify(lines));
  } catch {
    /* storage full / private mode: keep in memory */
  }
}

function emit() {
  persist();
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
  if (e.key !== null && e.key !== BAG_KEY) return;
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
  return lines;
}

export const bag = {
  add(productId: string, size: Size, qty = 1, colour = 0) {
    load();
    const i = lines.findIndex((l) => l.productId === productId && l.size === size && l.colour === colour);
    lines =
      i >= 0
        ? lines.map((l, j) => (j === i ? { ...l, qty: l.qty + qty } : l))
        : [...lines, { productId, size, qty, colour }];
    emit();
  },
  setQty(productId: string, size: Size, qty: number, colour = 0) {
    load();
    lines = lines
      .map((l) => (l.productId === productId && l.size === size && l.colour === colour ? { ...l, qty } : l))
      .filter((l) => l.qty > 0);
    emit();
  },
  remove(productId: string, size: Size, colour = 0) {
    bag.setQty(productId, size, 0, colour);
  },
  clear() {
    lines = [];
    emit();
  },
};

export function useBagLines(): BagLine[] {
  return useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);
}

export function useBagCount(): number {
  return useBagLines().reduce((n, l) => n + l.qty, 0);
}
