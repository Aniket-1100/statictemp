/**
 * Brand configuration. "STATIC" is a working name: change it here only.
 */
export const BRAND = {
  name: "STATIC",
  legalName: "STATIC Studio",
  tagline: "Independent streetwear. Drop 01: Signal Lost.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://static-ecom.web.app", // placeholder; set to the real domain
  locale: "en-IN",
  currency: "INR" as const,
} as const;


export const NAV_LINKS = [
  { label: "New in", href: "/new-in/" },
  { label: "Shop", href: "/shop/" },
  { label: "Collections", href: "/collections/" },
  { label: "Lookbook", href: "/lookbook/" },
  { label: "About", href: "/about/" },
] as const;

/** sessionStorage key: intro (loader) plays once per session */
export const INTRO_KEY = "static:intro-seen";
/** localStorage key for the bag (MOCK persistence until a cart API exists) */
export const BAG_KEY = "static:bag";
/** localStorage key for the wishlist (MOCK persistence until accounts exist) */
export const WISHLIST_KEY = "static:wishlist";
/** Renamed product ids: saved bags / wishlists are carried over on load */
export const RENAMED_PRODUCT_IDS: Record<string, string> = {
  "sl-02-pixel-hoodie": "sl-02-pixel-chalk-jacket",
};

export const NEWSLETTER_URL = process.env.NEXT_PUBLIC_NEWSLETTER_URL;
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
