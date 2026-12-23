"use client";

import { useEffect, useRef, useState } from "react";
import { LogoMark } from "@/components/layout/LogoMark";
import { Picture } from "@/components/ui/Picture";
import { getLook } from "@/data/looks";
import { modelSizes } from "@/lib/images";

// Open only when parsing a fresh home document. Native modality and dismissal
// work even while React is still downloading. The animation clock is CSS.
const openFilm = `(() => {
  const film = document.getElementById("brand-film");
  const root = document.documentElement;
  if (!film || !root.classList.contains("film-entry")) return;
  root.classList.remove("film-entry");
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  if (!film.showModal || media.matches) return;
  const events = new AbortController();
  const options = {signal: events.signal};
  let watchdog, deadline, startedAt;
  const timeout = 5800;
  let remaining = timeout;
  let ready = false, hold = false, running = false;
  const finish = () => {
    events.abort();
    clearTimeout(watchdog);
    clearTimeout(deadline);
    if (film.open) film.close();
  };
  const armWatchdog = () => {
    clearTimeout(watchdog);
    startedAt = performance.now();
    watchdog = setTimeout(finish, remaining);
  };
  const sync = () => {
    if (!film.open || events.signal.aborted) return;
    const pause = document.hidden || hold;
    film.toggleAttribute("data-paused", pause);
    if (pause && running) {
      clearTimeout(watchdog);
      remaining -= performance.now() - startedAt;
      running = false;
    } else if (!pause && !running) {
      running = true;
      armWatchdog();
    }
  };
  const release = () => {
    clearTimeout(deadline);
    ready = true;
    hold = false;
    sync();
  };
  const prepare = async () => {
    const hero = document.querySelector('[data-model-layer="' + root.dataset.look + '"] img');
    const images = [...film.querySelectorAll("img"), hero].filter(Boolean);
    await Promise.allSettled([document.fonts.ready, ...images.map(img => img.decode())]);
    release();
  };
  try {
    // Keep a startup fallback, but don't charge a delayed first paint
    // against the time available for the actual CSS sequence.
    film.addEventListener("animationstart", e => {
      if (e.animationName !== "film-gate") return;
      remaining = timeout;
      if (running) armWatchdog();
    }, options);
    film.addEventListener("animationend", e => {
      if (e.animationName === "film-gate") finish();
      if (e.animationName === "trace-line" && !ready) {
        hold = true;
        sync();
      }
    }, options);
    film.addEventListener("close", finish, options);
    film.querySelector("button").addEventListener("click", finish, options);
    media.addEventListener("change", finish, options);
    window.addEventListener("pagehide", finish, options);
    window.addEventListener("popstate", finish, options);
    document.addEventListener("visibilitychange", sync, options);
    // Masked detail crops may stay lazy until their shot opens, even when
    // the same source has already decoded for the full-length figure.
    for (const image of film.querySelectorAll("img")) image.loading = "eager";
    film.showModal();
    sync();
    deadline = setTimeout(release, 2200);
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", prepare, options);
    } else prepare();
  } catch { finish(); }
})();`;

function Frame({ id }: { id: "pixel" | "noise" }) {
  const { model, fit, name, index } = getLook(id);
  const sizes = modelSizes(model.aspect, fit.height, fit.heightSm ?? fit.height);
  return (
    <div className={"film-shot shot-" + id}>
      <strong>{name}</strong>
      <div className="film-print">
        <Picture image={model} sizes={sizes} alt="" loading="lazy" suppressHydrationWarning />
      </div>
      <Picture className="film-model" image={model} sizes={sizes} alt="" loading="lazy" suppressHydrationWarning />
      <span className="mono">0{index} / {name}</span>
      <svg className="film-arrow" viewBox="0 0 200 110" fill="none">
        <path d="M9 19Q93 -8 174 88L134 72L182 97L177 48M20 16Q89 5 167 83" />
      </svg>
    </div>
  );
}

export function BrandIntro() {
  const ref = useRef<HTMLDialogElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const remove = () => setDone(true);
    dialog.addEventListener("close", remove);
    const check = requestAnimationFrame(() => {
      if (!dialog.open) remove();
    });
    return () => {
      cancelAnimationFrame(check);
      dialog.removeEventListener("close", remove);
    };
  }, []);
  if (done) return null;

  return <>
    <dialog id="brand-film" className="ident" ref={ref} aria-label="STATIC brand intro" suppressHydrationWarning>
      <div className="ident-art" aria-hidden="true">
        <div className="ident-code mono">STATIC / 001</div>
        <div className="ident-edge mono">SS27 <i/> 35 MM</div>
        <div className="ident-count mono">01 — 04</div>
        <div className="ident-line" />
        <div className="ident-title">
          <b>BREAK</b>
          <em>THE
            <svg viewBox="0 0 300 150" fill="none">
              <path pathLength="1" d="M258 14C184 -9 24 21 10 84C-7 171 262 144 288 70C313 -4 87 -4 29 78M14 80C38 119 181 166 273 91" />
            </svg>
          </em>
          <b>SIGNAL<span>.</span></b>
        </div>
        <div className="ident-reel">
          <Frame id="noise" />
          <Frame id="pixel" />
        </div>
        <div className="ident-impact">
          <strong data-copy-text="STATIC">STATIC</strong>
          <svg viewBox="0 0 500 72" fill="currentColor">
            <path d="M2 56L79 35L42 47L196 14L139 29L407 2L343 13L499 7L415 16L477 14L159 49L213 38L25 69L62 55ZM93 62L399 21L288 41Z" />
          </svg>
        </div>
        <div className="ident-mark"><LogoMark /></div>
        <div className="ident-stock" />
        <div className="ident-cut" />
      </div>
      <button type="button" className="ident-skip mono">Skip intro ↗</button>
    </dialog>
    <script dangerouslySetInnerHTML={{__html: openFilm}} />
  </>;
}
