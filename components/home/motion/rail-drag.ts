/**
 * Rail mouse drag with momentum, then a snap to the nearest card (loaded
 * when the rail is near). Touch and pens keep native scrolling.
 */
type Nearest = () => { els: HTMLElement[]; best: number; pad: number };

export function attachDrag(track: HTMLElement, nearest: Nearest): () => void {
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let startX = 0;
  let startScroll = 0;
  let lastX = 0;
  let lastT = 0;
  let v = 0; // px per ms, positive = content moves right
  let down = false;
  let dragging = false;
  let raf = 0;
  let settleTimer = 0;

  const settle = () => {
    const { els, best, pad } = nearest();
    const el = els[best];
    const target = el ? el.offsetLeft - pad : track.scrollLeft;
    track.scrollTo({ left: target, behavior: reduced() ? "auto" : "smooth" });
    const done = () => {
      track.classList.remove("is-dragging");
      track.removeEventListener("scrollend", done);
      clearTimeout(settleTimer);
    };
    track.addEventListener("scrollend", done);
    settleTimer = window.setTimeout(done, 700);
  };

  const glide = () => {
    let prev = performance.now();
    const step = (now: number) => {
      const dt = Math.min(32, now - prev);
      prev = now;
      v *= Math.pow(0.94, dt / 16);
      track.scrollLeft -= v * dt;
      const max = track.scrollWidth - track.clientWidth;
      if (Math.abs(v) < 0.05 || track.scrollLeft <= 0 || track.scrollLeft >= max) {
        settle();
        return;
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  };

  const onDown = (e: PointerEvent) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    cancelAnimationFrame(raf);
    down = true;
    dragging = false;
    startX = lastX = e.clientX;
    lastT = performance.now();
    startScroll = track.scrollLeft;
    v = 0;
  };
  const onMove = (e: PointerEvent) => {
    if (!down) return;
    const dx = e.clientX - startX;
    if (!dragging && Math.abs(dx) > 5) {
      dragging = true;
      track.classList.add("is-dragging");
    }
    if (!dragging) return;
    e.preventDefault();
    track.scrollLeft = startScroll - dx;
    const now = performance.now();
    const dt = Math.max(1, now - lastT);
    v = 0.8 * ((e.clientX - lastX) / dt) + 0.2 * v;
    lastX = e.clientX;
    lastT = now;
  };
  const onUp = () => {
    if (!down) return;
    down = false;
    if (!dragging) return;
    // swallow the click that ends a drag
    const stop = (ev: MouseEvent) => {
      ev.preventDefault();
      ev.stopPropagation();
    };
    track.addEventListener("click", stop, { capture: true, once: true });
    window.setTimeout(() => track.removeEventListener("click", stop, { capture: true }), 0);
    if (performance.now() - lastT > 80) v = 0; // paused before release
    if (reduced() || Math.abs(v) < 0.05) settle();
    else glide();
  };
  const noDrag = (e: DragEvent) => e.preventDefault();

  track.addEventListener("pointerdown", onDown);
  window.addEventListener("pointermove", onMove, { passive: false });
  window.addEventListener("pointerup", onUp);
  window.addEventListener("pointercancel", onUp);
  track.addEventListener("dragstart", noDrag);
  return () => {
    cancelAnimationFrame(raf);
    clearTimeout(settleTimer);
    track.removeEventListener("pointerdown", onDown);
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", onUp);
    track.removeEventListener("dragstart", noDrag);
  };
}
