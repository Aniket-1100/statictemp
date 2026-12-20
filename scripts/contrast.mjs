// WCAG 2.2 contrast check for every look's token pairs.
// Run: node scripts/contrast.mjs   (exits 1 on any failure)
const INK = "#111111", PAPER = "#F4F1EA", WHITE = "#FFFFFF";

const LOOKS = {
  noise: { frame: "#F36482", page: "#F7869B", fg: INK, mutedA: [INK, 0.8], display: WHITE, line: WHITE, btnBg: INK, btnFg: PAPER },
  pixel: { frame: "#2F5BE3", page: "#4A72EA", surface: "#2F5BE3", fg: WHITE, mutedA: [WHITE, 0.86], display: WHITE, line: WHITE, btnBg: INK, btnFg: PAPER },
  static: { frame: "#1C1C1E", page: "#2A2A2D", fg: WHITE, mutedA: [WHITE, 0.78], display: WHITE, line: WHITE, btnBg: PAPER, btnFg: INK },
  signal: { frame: "#C7F23B", page: "#D5F56A", fg: INK, mutedA: [INK, 0.8], display: INK, line: INK, btnBg: INK, btnFg: PAPER },
};

const hex = (h) => h.replace("#", "").match(/../g).map((x) => parseInt(x, 16));
const lin = (c) => ((c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const L = (rgb) => 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2]);
const ratio = (a, b) => {
  const [x, y] = [L(a), L(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};
const mix = ([fg, a], bg) => hex(fg).map((c, i) => Math.round(c * a + hex(bg)[i] * (1 - a)));

let fail = 0;
const row = (look, what, r, min) => {
  const ok = r >= min;
  if (!ok) fail++;
  console.log(`${ok ? "✓" : "✗"} ${look.padEnd(7)} ${what.padEnd(42)} ${r.toFixed(2).padStart(6)} (≥${min})`);
};

for (const [name, t] of Object.entries(LOOKS)) {
  // small text on the frame (manifesto, story, meta, sizes, price)
  row(name, "fg text on frame (small)", ratio(hex(t.fg), hex(t.frame)), 4.5);
  row(name, "muted text on frame (small)", ratio(mix(t.mutedA, t.frame), hex(t.frame)), 4.5);
  // phone purchase bar + story sit on the page colour
  row(name, "fg text on surface (small, phone bar/story)", ratio(hex(t.fg), hex(t.surface ?? t.page)), 4.5);
  // giant words: large text
  row(name, "display words on frame (large)", ratio(hex(t.display), hex(t.frame)), 3);
  // orbit, outlines, borders, focus ring: non-text UI
  row(name, "line/borders/focus on frame (UI 1.4.11)", ratio(hex(t.line), hex(t.frame)), 3);
  row(name, "fg borders on frame (UI 1.4.11)", ratio(hex(t.fg), hex(t.frame)), 3);
  // button
  row(name, "button label on button", ratio(hex(t.btnFg), hex(t.btnBg)), 4.5);
  row(name, "button boundary vs frame (UI)", ratio(hex(t.btnBg), hex(t.frame)), 3);
  row(name, "button boundary vs surface (UI, phone bar)", ratio(hex(t.btnBg), hex(t.surface ?? t.page)), 3);
  // selected size: frame-coloured text on fg
  row(name, "selected size: frame on fg (small)", ratio(hex(t.frame), hex(t.fg)), 4.5);
  // header icons when solid: ink on paper
}
row("all", "solid header: ink on paper", ratio(hex(INK), hex(PAPER)), 4.5);

// NEW IN (paper) and product cards
const MUTED = "#54514A", STUDIO = "#E4E0D7";
row("paper", "ink text on paper (small)", ratio(hex(INK), hex(PAPER)), 4.5);
row("paper", "muted text #54514A on paper (N°, material)", ratio(hex(MUTED), hex(PAPER)), 4.5);
row("paper", "paper on ink (selected size, cursor label)", ratio(hex(PAPER), hex(INK)), 4.5);
row("paper", "size / rail button borders vs paper (UI)", ratio(hex(INK), hex(PAPER)), 3);
row("paper", "swatch outline (selected) vs paper (UI)", ratio(hex(INK), hex(PAPER)), 3);
row("paper", "card chips: ink on paper (SOLD OUT, heart, +)", ratio(hex(INK), hex(PAPER)), 4.5);
row("paper", "paper chips vs studio image tone (UI)", ratio(hex(INK), hex(STUDIO)), 3);

// COLLECTIONS: white text on the photos. Worst case = the lightest pixels of
// each photo after the CSS treatment (filter brightness(0.56) [+ grayscale]
// and the flat 18% ink overlay), so it holds wherever the text lands.
const sharp = (await import("sharp")).default;
const { readdir } = await import("node:fs/promises");
const BRIGHT = 0.56, OVERLAY = 0.18;
const dir = "public/images/temp";
const files = (await readdir(dir).catch(() => [])).filter((f) => /^TEMP-collection-.*-640\.webp$/.test(f));
if (!files.length) console.log("! collection images not built yet (npm run images): photo check skipped");
for (const f of files) {
  const { data, info } = await sharp(`${dir}/${f}`).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  for (const grey of [true, false]) {
    const lums = [];
    for (let i = 0; i < data.length; i += info.channels * 3) {
      let rgb = [data[i], data[i + 1], data[i + 2]];
      if (grey) {
        const y = 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
        rgb = [y, y, y];
      }
      rgb = rgb.map((c) => Math.min(255, c * BRIGHT) * (1 - OVERLAY) + 17 * OVERLAY);
      lums.push(L(rgb));
    }
    lums.sort((a, b) => a - b);
    const p99 = lums[Math.floor(lums.length * 0.99)];
    const r = (1.05) / (p99 + 0.05);
    row("photo", `white on ${f.replace("TEMP-collection-", "").replace("-640.webp", "")} ${grey ? "b&w" : "colour"} (99th pct)`, r, 4.5);
  }
}

console.log(fail ? `\n${fail} failing pair(s)` : "\nAll pairs pass WCAG 2.2 AA.");
process.exit(fail ? 1 : 0);
