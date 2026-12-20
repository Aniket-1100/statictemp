import { NEWSLETTER_URL } from "./config";
export type SubscribeRequest = {
  email: string;
  /** The ticked consent line, stored with the sign-up */
  consent: string;
  /** Where the sign-up came from (list / tag on the provider) */
  source: "early-access-drop-02";
};

export type SubscribeResult = { ok: true } | { ok: false; reason: "invalid" | "network" | "unknown" };

export interface NewsletterAdapter {
  subscribe(req: SubscribeRequest): Promise<SubscribeResult>;
}

/** Same rule the form shows: something@something.tld, no spaces */
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const isValidEmail = (value: string) => EMAIL_PATTERN.test(value.trim());

export const newsletter: NewsletterAdapter = {
  async subscribe(req) {
    if (!isValidEmail(req.email)) return { ok: false, reason: "invalid" };
    if (!NEWSLETTER_URL) return { ok: false, reason: "unknown" };
    try {
      const res = await fetch(NEWSLETTER_URL, {
        method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(req), signal: AbortSignal.timeout(12000),
      });
      return res.ok ? { ok: true } : { ok: false, reason: "unknown" };
    } catch {
      return { ok: false, reason: "network" };
    }
  },
};
