"use client";
import { useEffect, useRef, useState } from "react";
import { DEFAULT_LOOK, DROP, LOOKS, getLook, isLookId } from "@/data/looks";
import { getProduct } from "@/data/products";
import type { LookId } from "@/lib/types";
import { pad2 } from "@/lib/format";
import { gsap } from "@/lib/motion/gsap";
import { ORBIT_PERIOD } from "@/lib/motion/tokens";
import { fontsReady, useGsapContext, useIsoLayoutEffect } from "@/lib/motion/hooks";
import { Picture } from "@/components/ui/Picture";
import { modelSizes } from "@/lib/images";
import { HeroTitle } from "./HeroTitle";
import { Orbit, ORBIT, ORBIT_REST, orbitPoint } from "./Orbit";
import { LookSwitcher } from "./LookSwitcher";
import { PurchaseRow } from "./PurchaseRow";

const RM = "(prefers-reduced-motion: reduce)";
/** Dash length for the SIGNAL outlines (user units of the 2000-upm SVG). */
const SIGNAL_DASH = 9000;

type HeroApi = {
  switchTo?: (from: LookId, to: LookId) => void;
  setPaused?: (paused: boolean) => void;
};

export function Hero() {
  const [lookId, setLookId] = useState<LookId>(DEFAULT_LOOK);
  const [paused, setPaused] = useState(false);
  const [storyOpen, setStoryOpen] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const api = useRef<HeroApi>({});

  const look = getLook(lookId);
  const product = getProduct(look.productId)!;

  // The inline head script already applied ?look= to <html data-look> before
  // paint (colours + model layer). Sync React state to it after hydration.
  useIsoLayoutEffect(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("look");
    const id = isLookId(fromUrl) ? fromUrl : DEFAULT_LOOK;
    document.documentElement.dataset.look = id;
    setLookId(id);
  }, []);

  const select = (id: LookId) => {
    if (id === lookId) return;
    const prev = lookId;
    document.documentElement.dataset.look = id;
    setLookId(id);
    window.history.replaceState(null, "", `${window.location.pathname}?look=${id}`);
    api.current.switchTo?.(prev, id);
  };

  useEffect(() => {
    api.current.setPaused?.(paused);
  }, [paused]);

  useGsapContext(rootRef, (context) => {
    const root = rootRef.current!;
    const q = gsap.utils.selector(root);
    const html = document.documentElement;
    const preference = window.matchMedia(RM);
    const reduced = () => preference.matches;
    let entrance: gsap.core.Timeline | undefined;
    let disposed = false;

    /* ---------------- Orbit dot ---------------- */
    const dotFront = q('[data-orbit-dot="front"]')[0] as HTMLElement;
    const dotBack = q('[data-orbit-dot="back"]')[0] as HTMLElement;
    const track = dotFront.parentElement as HTMLElement;
    let W = track.clientWidth;
    let H = track.clientHeight;
    const state = { theta: ORBIT_REST, offset: 0 };
    let jsDot = false;
    let loopAllowed = false;
    let loopOn = false;
    let visible = true;
    let pausedFlag = false;

    const placeDot = () => {
      if (!jsDot) {
        gsap.set([dotFront, dotBack], { left: 0, top: 0, visibility: "visible" });
        jsDot = true;
      }
      const t = state.theta + state.offset;
      const p = orbitPoint(t);
      const x = (p.x / ORBIT.w) * W;
      const y = (p.y / ORBIT.h) * H;
      const front = Math.sin(t) >= 0;
      const position = "translate3d(" + x + "px," + y + "px,0)";
      dotFront.style.transform = dotBack.style.transform = position;
      dotFront.style.opacity = front ? "1" : "0";
      dotBack.style.opacity = front ? "0" : "1";
    };
    const speed = (Math.PI * 2) / ORBIT_PERIOD;
    const tick = (_time: number, deltaMs: number) => {
      state.theta += (Math.min(deltaMs, 64) / 1000) * speed;
      placeDot();
    };
    const startLoop = () => {
      if (loopOn || !loopAllowed || film?.open || pausedFlag || !visible || document.hidden || reduced()) return;
      gsap.ticker.add(tick);
      loopOn = true;
    };
    const stopLoop = () => {
      if (!loopOn) return;
      gsap.ticker.remove(tick);
      loopOn = false;
    };
    const ro = new ResizeObserver(() => {
      W = track.clientWidth;
      H = track.clientHeight;
      if (jsDot) placeDot();
    });
    ro.observe(track);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) startLoop();
      else stopLoop();
    });
    io.observe(root);
    const onVis = () => (document.hidden ? stopLoop() : startLoop());
    document.addEventListener("visibilitychange", onVis);

    /* ---------------- Parallax handles (set up in matchMedia) ---------------- */
    let resetParallax: (() => void) | null = null;

    /* ---------------- Look switch ---------------- */
    api.current.switchTo = (from, to) => {
      if (reduced()) return; // CSS swaps instantly
      // Layers keep CSS centering (translate); GSAP moves the inner <picture>.
      const layers = q("[data-model-layer]");
      const pics = layers.map((l) => l.firstElementChild as HTMLElement);
      const out = q(`[data-model-layer="${from}"]`)[0];
      const inc = q(`[data-model-layer="${to}"]`)[0];
      gsap.killTweensOf([...layers, ...pics]);
      // Preserve per-model fit variables during interrupted switches.
      gsap.set(layers, { clearProps: "visibility,zIndex" });
      gsap.set(pics, { clearProps: "clipPath,opacity,visibility,transform" });
      gsap.set(out, { visibility: "visible", zIndex: 1 });
      gsap.set(inc, { visibility: "visible", zIndex: 2 });
      gsap.fromTo(
        inc.firstElementChild,
        { clipPath: {
          noise: "inset(100% 0% 0% 0%)",
          pixel: "inset(0% 100% 0% 0%)",
          static: "inset(50% 0% 50% 0%)",
          signal: "inset(0% 0% 100% 0%)",
        }[to] },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 0.78,
          ease: to === "pixel" ? "steps(9)" : "static.inout",
          clearProps: "all",
          onComplete: () => gsap.set(inc, { clearProps: "visibility,zIndex" }),
        },
      );
      gsap.to(out.firstElementChild, {
        y: 20,
        autoAlpha: 0,
        duration: 0.5,
        delay: 0.16,
        ease: "static.inout",
        clearProps: "all",
        onComplete: () => gsap.set(out, { clearProps: "visibility,zIndex" }),
      });
      if (!pausedFlag && loopAllowed) {
        // one fast lap with a little overshoot, then the loop carries on
        gsap.to(state, {
          offset: state.offset + Math.PI * 2 + Math.PI / 4,
          duration: 1.1,
          ease: "back.out(1.4)",
          overwrite: true,
          onUpdate: () => {
            if (!loopOn) placeDot();
          },
        });
      }
    };

    /* ---------------- Pause (WCAG 2.2.2) ---------------- */
    api.current.setPaused = (p) => {
      pausedFlag = p;
      if (p) {
        stopLoop();
        gsap.killTweensOf(state);
        resetParallax?.();
      } else {
        startLoop();
      }
    };

    // A first visit cuts straight into the fully composed poster.
    const film = document.querySelector<HTMLDialogElement>("#brand-film[open]");
    if (reduced() || html.classList.contains("motion-ready")) {
      html.classList.add("motion-ready");
      loopAllowed = true;
      placeDot();
      if (film) film.addEventListener("close", startLoop, { once: true });
      else startLoop();
    } else {
      fontsReady().then(() => {
        if (disposed) return;
        if (reduced() || html.classList.contains("motion-ready")) {
          html.classList.add("motion-ready");
          loopAllowed = true;
          startLoop();
        } else context.add(enterHero);
      });
    }

    function enterHero() {
      const tl = gsap.timeline({
        defaults: { ease: "static.out" },
        onComplete: () => html.classList.add("motion-ready"),
      });

      entrance = tl;
      // 2 — model rises into focus
      tl.fromTo(
        q("[data-model-enter]"),
        { autoAlpha: 0, y: 34 },
        { autoAlpha: 1, y: 0, duration: 0.88, ease: "static.expo", clearProps: "transform" },
        0,
      );

      // 3 — SIGNAL outlines draw on; LOST rises from a mask
      tl.set(q(".signal-svg"), { autoAlpha: 1 }, "<");
      tl.fromTo(
        q("[data-signal-letter]"),
        { strokeDasharray: SIGNAL_DASH, strokeDashoffset: SIGNAL_DASH },
        { strokeDashoffset: 0, duration: 1.1, stagger: 0.06, ease: "static.inout" },
        "<0.1",
      );
      const lostEl = q("[data-lost]")[0] as HTMLElement;
      tl.set(lostEl, { autoAlpha: 1 }, "<");
      tl.from(q(".lost-char"), { yPercent: 115, duration: 0.7, stagger: 0.05, ease: "static.expo" }, "<0.15");

      // 4 — orbit draws itself, then the dot starts circling
      tl.fromTo(
        q("[data-orbit-path]"),
        { autoAlpha: 0, strokeDasharray: 1, strokeDashoffset: 1 },
        { autoAlpha: 1, strokeDashoffset: 0, duration: 0.6, ease: "static.inout" },
        "-=0.5",
      );
      tl.add(() => {
        placeDot();
        loopAllowed = true;
        startLoop();
      });
      tl.fromTo([dotFront, dotBack], { scale: 0 }, { scale: 1, duration: 0.3, ease: "back.out(2)" }, "<");

      // 5 — copy fades up; metadata types in (mono → equal-width steps)
      // Masked rise (clip + transform, no opacity): text never renders at a
      // partial colour, so contrast holds at every frame of the sequence.
      tl.fromTo(
        q("[data-copy]"),
        { autoAlpha: 1, yPercent: 60, clipPath: "inset(100% 0% 0% 0%)" },
        {
          yPercent: 0,
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 0.6,
          stagger: 0.06,
          ease: "static.expo",
          clearProps: "transform,clipPath",
        },
        "-=0.6",
      );
      q("[data-type]").forEach((el) => {
        const n = Math.max(1, (el.textContent ?? "").length);
        tl.fromTo(
          el,
          { autoAlpha: 1, clipPath: "inset(0% 100% 0% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: n * 0.02, ease: `steps(${n})`, clearProps: "clipPath" },
          "<0.04",
        );
      });

      // 6 — switcher + purchase slide in from the right
      tl.fromTo(
        q("[data-shop-item]"),
        { autoAlpha: 1, x: 40, clipPath: "inset(0% 0% 0% 100%)" },
        {
          x: 0,
          clipPath: "inset(-12% -4% -12% 0%)",
          duration: 0.55,
          stagger: 0.04,
          ease: "static.out",
          clearProps: "transform,clipPath",
        },
        "-=0.4",
      );
    }

    const onPreference = () => {
      if (reduced()) {
        entrance?.progress(1);
        gsap.killTweensOf(state);
        stopLoop();
      } else startLoop();
    };
    preference.addEventListener("change", onPreference);

    /* ---------------- Responsive / preference-gated motion ---------------- */
    const mm = gsap.matchMedia();
    mm.add(
      {
        motion: "(prefers-reduced-motion: no-preference)",
        pointer: "(hover: hover) and (pointer: fine) and (min-width: 1024px)",
      },
      (ctx) => {
        const { motion, pointer } = ctx.conditions as { motion: boolean; pointer: boolean };
        if (!motion) return;

        // Scroll: frame opens to full bleed, words drift apart
        const field = q(".hero__field")[0];
        gsap
          .timeline({
            scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: 0.6 },
          })
          .fromTo(field, { "--bleed": 0 }, { "--bleed": 1, duration: 0.45, ease: "none" }, 0)
          .fromTo(q('[data-drift="signal"]'), { xPercent: 0, yPercent: 0 }, { xPercent: 5, yPercent: -16, duration: 1, ease: "none" }, 0)
          .fromTo(q('[data-drift="lost"]'), { xPercent: 0, yPercent: 0 }, { xPercent: -5, yPercent: 16, duration: 1, ease: "none" }, 0);

        if (!pointer) return;

        // Depth parallax (desktop mouse only). quickTo settles and sleeps.
        const layers: [Element[], number][] = [
          [q('[data-parallax="signal"]'), 6],
          [q('[data-parallax="model"]'), 12],
          [q('[data-parallax="lost"]'), 18],
          [q('[data-parallax^="orbit-"]'), 10],
        ];
        const movers = layers.map(([els, amp]) => ({
          amp,
          x: gsap.quickTo(els, "x", { duration: 0.9, ease: "power3.out" }),
          y: gsap.quickTo(els, "y", { duration: 0.9, ease: "power3.out" }),
        }));
        const onMove = (e: PointerEvent) => {
          if (pausedFlag || e.pointerType !== "mouse") return;
          const nx = (e.clientX / window.innerWidth) * 2 - 1;
          const ny = (e.clientY / window.innerHeight) * 2 - 1;
          movers.forEach((m) => {
            m.x(nx * m.amp);
            m.y(ny * m.amp * 0.6);
          });
        };
        resetParallax = () => movers.forEach((m) => (m.x(0), m.y(0)));
        root.addEventListener("pointermove", onMove);
        root.addEventListener("pointerleave", resetParallax);
        return () => {
          root.removeEventListener("pointermove", onMove);
          if (resetParallax) root.removeEventListener("pointerleave", resetParallax);
          resetParallax = null;
        };
      },
    );

    return () => {
      disposed = true;
      preference.removeEventListener("change", onPreference);
      film?.removeEventListener("close", startLoop);
      gsap.killTweensOf([state, ...q("[data-model-layer], [data-model-layer] picture")]);
      stopLoop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      mm.revert();
      api.current = {};
    };
  }, []);

  return (
    <section id="hero" ref={rootRef} className="hero" aria-labelledby="hero-title">
      <div className="hero__field" aria-hidden="true" />


      <div className="hero__frame">
        <p className="hero__manifesto" data-copy data-reveal>
          {DROP.manifesto}
        </p>

        <p className="hero__meta hero__meta--tr mono">
          <span data-type data-reveal>
            {DROP.season} / N°{DROP.number}
          </span>
        </p>

        <div className="hero__title-wrap">
          <HeroTitle />
        </div>

        <Orbit half="back" />

        <div className="hero__model">
          <div className="model__parallax" data-parallax="model">
            <div className="model__enter" data-model-enter data-reveal>
              <div className="model__shadow" aria-hidden="true" />
              {LOOKS.map((l) => (
                <div
                  key={l.id}
                  className="model-layer"
                  data-model-layer={l.id}
                  aria-hidden={l.id !== lookId}
                  style={
                    {
                      "--fit-h": l.fit.height,
                      "--fit-x": `${l.fit.x}%`,
                      "--fit-h-sm": l.fit.heightSm ?? l.fit.height,
                      "--fit-pad": l.fit.pad ?? 0,
                    } as React.CSSProperties
                  }
                >
                  <Picture
                    image={l.model}
                    sizes={modelSizes(l.model.aspect, l.fit.height, l.fit.heightSm ?? l.fit.height)}
                    priority={l.id === DEFAULT_LOOK}
                    imgClassName="model-layer__img"
                    draggable={false}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        <Orbit half="front" />

        <div className="hero__meta hero__meta--bl mono">
          <button
            type="button"
            className="pause-btn mono focus-ring"
            aria-pressed={paused}
            onClick={() => setPaused((p) => !p)}
          >
            <span className="pause-btn__icon" aria-hidden="true" data-paused={paused || undefined} />
            {paused ? "Play motion" : "Pause motion"}
          </button>
          <span className="hero__meta-range" data-type data-reveal>LOOK 01—04</span>
          <span className="hero__meta-now" data-copy data-reveal>
            <span className="sr-only">Current look: </span>
            {pad2(look.index)} {look.name} <span className="hero__meta-note">/ {look.note}</span>
          </span>
        </div>
      </div>

      <div className="hero__bottom">
        <div className="hero__story" data-story-open={storyOpen || undefined}>
          <h2 className="hero__drop" data-copy data-reveal>
            <span aria-hidden="true">{"// "}</span>Drop {DROP.number} — {DROP.name}
          </h2>
          <p className="hero__story-text" id="hero-story" data-copy data-reveal>
            {DROP.story}
          </p>
          <button
            type="button"
            className="hero__readmore mono focus-ring"
            aria-expanded={storyOpen}
            aria-controls="hero-story"
            onClick={() => setStoryOpen((o) => !o)}
          >
            {storyOpen ? "Read less" : "Read more"}
          </button>
        </div>

        <div className="hero__shop">
          <LookSwitcher looks={LOOKS} active={lookId} onSelect={select} />
          <PurchaseRow product={product} lookName={look.name} />
        </div>
      </div>
    </section>
  );
}
