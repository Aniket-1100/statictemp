"use client";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { NEWSLETTER_URL } from "@/lib/config";
import { isValidEmail, newsletter } from "@/lib/newsletter";
import { useSectionMotion } from "@/lib/motion/lazy";
import { SwapLabel } from "@/components/ui/SwapLabel";

const loadMotion = () => import("./motion/early");

const STRIP = "DROP 02 — EARLY ACCESS — DROP 02 — EARLY ACCESS — ";
const CONSENT = "I'm happy to get the Drop 02 email";
const MSG = {
  email: "Enter a valid email address",
  consent: "Tick the box so we can email you",
  loading: "Joining the list…",
  error: "Something went wrong. Try again in a moment.",
} as const;

type Status = "idle" | "loading" | "success" | "error";

/**
 * 04 / EARLY ACCESS: the current look's frame colour. A kinetic strip on
 * top (pausable, WCAG 2.2.2), then an asymmetric block: the headline on the
 * left and the copy + form on the right, starting at the headline's last line.
 * The form talks only to lib/newsletter.ts.
 */
export function EarlyAccess() {
  const ref = useRef<HTMLElement>(null);
  useSectionMotion(ref, loadMotion);

  return (
    <section ref={ref} id="early-access" className="early" aria-labelledby="early-title">
      <Strip />
      <div className="early__body" data-early-body="">
        <h2 id="early-title" className="early__title">
          <span className="early__line">
            <span className="early__word" data-early-word="">GET</span>{" "}
            <span className="early__word" data-early-word="">THE</span>
          </span>{" "}
          <span className="early__line">
            <span className="early__word" data-early-word="">SIGNAL</span>{" "}
            <span className="early__word" data-early-word="">FIRST.</span>
          </span>
        </h2>
        <div className="early__side" data-early-side="">
          {NEWSLETTER_URL ? <><p className="early__copy">One email when Drop 02 opens.</p><SignupForm /></> : <><p className="early__copy">Drop 02 signups are closed. Explore the four looks behind Signal Lost.</p><a className="store-action" href="/lookbook/">Open lookbook &#8599;</a></>}
        </div>
      </div>
    </section>
  );
}

/** Seamless loop (two identical halves). Pauses on hover, off screen, or with the button. */
function Strip() {
  const ref = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [away, setAway] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return setAway(false);
    const io = new IntersectionObserver(([e]) => setAway(!e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="early__strip" data-paused={paused || away ? "" : undefined}>
      <div className="early__track" aria-hidden="true">
        <span className="early__strip-text">{STRIP.repeat(2)}</span>
        <span className="early__strip-text">{STRIP.repeat(2)}</span>
      </div>
      <button
        type="button"
        className="early__pause focus-ring"
        aria-pressed={paused}
        aria-label="Pause the moving text"
        onClick={() => setPaused((p) => !p)}
      >
        {paused ? (
          <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false">
            <path d="M3 1.5v9l7-4.5z" fill="currentColor" />
          </svg>
        ) : (
          <svg viewBox="0 0 12 12" aria-hidden="true" focusable="false">
            <path d="M2.5 1.5h2.5v9H2.5zM7 1.5h2.5v9H7z" fill="currentColor" />
          </svg>
        )}
      </button>
    </div>
  );
}

function SignupForm() {
  const id = useId();
  const emailId = `${id}-email`;
  const consentId = `${id}-consent`;
  const emailRef = useRef<HTMLInputElement>(null);
  const consentRef = useRef<HTMLInputElement>(null);
  const resetRef = useRef<HTMLButtonElement>(null);

  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [emailError, setEmailError] = useState(false);
  const [consentError, setConsentError] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [joined, setJoined] = useState("");
  const [announce, setAnnounce] = useState("");
  const focusAfter = useRef<"reset" | "email" | null>(null);

  // Move focus once the view has switched (the hidden view is inert)
  useEffect(() => {
    if (!focusAfter.current) return;
    (focusAfter.current === "reset" ? resetRef : emailRef).current?.focus();
    focusAfter.current = null;
  });

  /** Same message again still gets announced (the region text changes) */
  const say = (text: string) => setAnnounce((prev) => (prev === text ? `${text}\u00a0` : text));

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (status === "loading") return;
    const value = email.trim();
    const badEmail = !isValidEmail(value);
    const badConsent = !consent;
    setEmailError(badEmail);
    setConsentError(badConsent);
    if (badEmail || badConsent) {
      if (status === "error") setStatus("idle");
      say([badEmail && MSG.email, badConsent && MSG.consent].filter(Boolean).join(". "));
      (badEmail ? emailRef : consentRef).current?.focus();
      return;
    }
    setStatus("loading");
    say(MSG.loading);
    const res = await newsletter.subscribe({ email: value, consent: CONSENT, source: "early-access-drop-02" });
    if (res.ok) {
      setJoined(value);
      setStatus("success");
      say(`You're on the list. We'll email ${value} when Drop 02 opens.`);
      focusAfter.current = "reset";
    } else if (res.reason === "invalid") {
      setStatus("idle");
      setEmailError(true);
      say(MSG.email);
      emailRef.current?.focus();
    } else {
      setStatus("error"); // the form keeps what was typed
      say(MSG.error);
    }
  }

  function reset() {
    setEmail("");
    setEmailError(false);
    setConsentError(false);
    setStatus("idle");
    say("Enter a different email");
    focusAfter.current = "email";
  }

  const done = status === "success";
  const loading = status === "loading";

  return (
    <div className="early__swap" data-view={done ? "done" : "form"}>
      <form className="early__form" noValidate onSubmit={onSubmit} inert={done} aria-labelledby={`${id}-label`}>
        <label id={`${id}-label`} htmlFor={emailId} className="early__label mono">
          EMAIL
        </label>
        <div className="early__row">
          <input
            ref={emailRef}
            id={emailId}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            spellCheck={false}
            required
            className="early__input"
            value={email}
            aria-invalid={emailError || undefined}
            aria-describedby={emailError ? `${emailId}-error` : undefined}
            onChange={(e) => {
              setEmail(e.target.value);
              if (emailError && isValidEmail(e.target.value)) setEmailError(false);
            }}
          />
          <button
            type="submit"
            className="early__btn swap-host focus-ring"
            aria-disabled={loading || undefined}
            data-loading={loading ? "" : undefined}
          >
            {loading ? (
              <span className="early__dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            ) : null}
            <span className="early__btn-label" aria-hidden={loading || undefined}>
              <SwapLabel>JOIN</SwapLabel>
              <span className="early__btn-arrow" aria-hidden="true">
                →
              </span>
            </span>
            {loading && <span className="sr-only">Joining</span>}
          </button>
        </div>
        <p id={`${emailId}-error`} className="early__error" hidden={!emailError}>
          {MSG.email}
        </p>

        <div className="early__check" data-invalid={consentError ? "" : undefined}>
          <input
            ref={consentRef}
            id={consentId}
            name="consent"
            type="checkbox"
            required
            className="early__check-input"
            checked={consent}
            aria-invalid={consentError || undefined}
            aria-describedby={consentError ? `${consentId}-error` : undefined}
            onChange={(e) => {
              setConsent(e.target.checked);
              if (e.target.checked) setConsentError(false);
            }}
          />
          <span className="early__box" aria-hidden="true">
            <svg viewBox="0 0 12 12" focusable="false">
              <path d="M2 6.2 4.8 9 10 3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
            </svg>
          </span>
          <label htmlFor={consentId} className="early__check-label">
            {CONSENT}
          </label>
        </div>
        <p id={`${consentId}-error`} className="early__error" hidden={!consentError}>
          {MSG.consent}
        </p>

        <p className="early__fail" hidden={status !== "error"}>
          {MSG.error}
        </p>

      </form>

      <div className="early__done" inert={!done}>
        <p className="early__done-title">YOU&rsquo;RE ON THE LIST.</p>
        <p className="early__done-copy">
          We&rsquo;ll email <strong>{joined}</strong> when Drop 02 opens.
        </p>
        <button ref={resetRef} type="button" className="early__reset focus-ring" onClick={reset}>
          Use a different email
        </button>
      </div>

      <p className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {announce}
      </p>
    </div>
  );
}
