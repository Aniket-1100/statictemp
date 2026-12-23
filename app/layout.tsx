import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { BRAND, INTRO_KEY } from "@/lib/config";
import { DEFAULT_LOOK, LOOK_IDS, LOOKS } from "@/data/looks";
import { modelSizes } from "@/lib/images";
import "./globals.css";

/* Self-hosted WOFF2 latin subsets (from Google Fonts, OFL). Variable where
   available; next/font preloads the display + UI faces used above the fold. */
const display = localFont({
  src: "../public/fonts/BigShouldersDisplay-latin-var.woff2",
  variable: "--font-display",
  weight: "100 900",
  display: "swap",
  preload: true,
  fallback: ["Impact", "Arial Narrow", "sans-serif"],
});

const grotesk = localFont({
  src: "../public/fonts/SpaceGrotesk-latin-var.woff2",
  variable: "--font-grotesk",
  weight: "300 700",
  display: "swap",
  preload: true,
  fallback: ["Helvetica Neue", "Arial", "sans-serif"],
});

const mono = localFont({
  src: [
    { path: "../public/fonts/SpaceMono-400-latin.woff2", weight: "400", style: "normal" },
    { path: "../public/fonts/SpaceMono-700-latin.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-mono",
  display: "swap",
  preload: false,
  fallback: ["ui-monospace", "Menlo", "Consolas", "monospace"],
});

/* ₹ (U+20B9) is outside the latin subsets. Space Mono's ₹ is a heavy, tiny
   glyph that reads as a block at price sizes, so prices borrow Space
   Grotesk's ₹ (same family system, 868-byte subset). */
const monoInr = localFont({
  src: "../public/fonts/SpaceGrotesk-inr-var.woff2",
  variable: "--font-mono-inr",
  weight: "300 700",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+20B9" }],
});

const siteOrigin = process.env.NEXT_PUBLIC_SITE_URL || process.env.URL;

export const metadata: Metadata = {
  metadataBase: siteOrigin ? new URL(siteOrigin) : null,
  title: {
    default: `${BRAND.name}: Drop 01, Signal Lost`,
    template: `%s · ${BRAND.name}`,
  },
  description:
    "Independent streetwear. Drop 01, Signal Lost: four looks in heavyweight washed cotton, built around interference.",
  openGraph: {
    type: "website",
    siteName: BRAND.name,
    title: `${BRAND.name}: Drop 01, Signal Lost`,
    description: "Four looks built around interference. SS27.",
  },

};

export const viewport: Viewport = {
  themeColor: "#F7869B",
  width: "device-width",
  initialScale: 1,
};

/* Model preloads for linked looks (?look=…). The default look's preload is
   in the static HTML (app/page.tsx); any other look is only known here, so
   the boot script adds a preload with the same candidates and sizes as its
   <picture>, so the browser fetches the exact file it will display. */
const linkedPreloads = Object.fromEntries(
  LOOKS.filter((l) => l.id !== DEFAULT_LOOK).map((l) => [
    l.id,
    [
      l.model.widths.map((w) => `${l.model.base}-${w}.avif ${w}w`).join(", "),
      modelSizes(l.model.aspect, l.fit.height, l.fit.heightSm ?? l.fit.height),
    ],
  ]),
);

/* Runs before paint: applies ?look= (colours + model layer) and preloads that
   look's model image, flags JS motion so reveal targets start hidden, and
   marks a first visit for the intro. A fail-safe reveals everything if the
   motion code never starts. */
const bootScript = `(() => {
  try {
    const root = document.documentElement;
    const looks = ${JSON.stringify(LOOK_IDS)};
    const images = ${JSON.stringify(linkedPreloads)};
    const id = new URLSearchParams(location.search).get("look");
    if (looks.includes(id)) root.dataset.look = id;
    if (location.pathname !== "/") return;
    function preloadModel(name) {
      if (!Object.hasOwn(images, name)) return;
      const preload = document.createElement("link");
      preload.rel = "preload";
      preload.as = "image";
      preload.type = "image/avif";
      preload.imageSrcset = images[name][0];
      preload.imageSizes = images[name][1];
      preload.fetchPriority = "high";
      document.head.appendChild(preload);
    }
    preloadModel(id);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || location.hash ||
        performance.getEntriesByType("navigation")[0]?.type === "back_forward") return;
    if (!sessionStorage.getItem("${INTRO_KEY}")) {
      if (id !== "pixel") preloadModel("pixel");
      root.classList.add("film-entry", "motion-ready");
      return;
    }
    root.classList.add("js-motion");
    setTimeout(() => root.classList.add("motion-ready"), 3500);
  } catch {}
})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en-IN"
      data-look={DEFAULT_LOOK}
      className={`${display.variable} ${grotesk.variable} ${mono.variable} ${monoInr.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body>
        <a href="#main" className="skip-link focus-ring">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
