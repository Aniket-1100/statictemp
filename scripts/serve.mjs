// Minimal static server for the exported site (out/), no dependencies.
// Usage: node scripts/serve.mjs [port]
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { brotliCompressSync, gzipSync, constants } from "node:zlib";

const ROOT = path.resolve("out");
const PORT = Number(process.argv[2] ?? 4173);
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".woff2": "font/woff2",
  ".ico": "image/x-icon",
  ".txt": "text/plain",
};

createServer(async (req, res) => {
  try {
    const url = new URL(req.url ?? "/", "http://x");
    let file = path.join(ROOT, decodeURIComponent(url.pathname));
    if (file !== ROOT && !file.startsWith(ROOT + path.sep)) throw new Error("bad path");
    const s = await stat(file).catch(() => null);
    if (s?.isDirectory()) file = path.join(file, "index.html");
    else if (!s) file = (await stat(file + ".html").catch(() => null)) ? file + ".html" : path.join(ROOT, "404.html");
    let body = await readFile(file);
    // Mirror Firebase Hosting, which serves text assets brotli/gzip-compressed
    const ext = path.extname(file);
    const textual = [".html", ".js", ".css", ".json", ".svg", ".txt"].includes(ext);
    const accept = String(req.headers["accept-encoding"] ?? "");
    let encoding = null;
    if (textual && accept.includes("br")) {
      body = brotliCompressSync(body, { params: { [constants.BROTLI_PARAM_QUALITY]: 9 } });
      encoding = "br";
    } else if (textual && accept.includes("gzip")) {
      body = gzipSync(body);
      encoding = "gzip";
    }
    const isStatic = file.includes(`${path.sep}_next${path.sep}`) || file.includes(`${path.sep}fonts${path.sep}`);
    res.writeHead(file.endsWith("404.html") && !url.pathname.endsWith("404.html") ? 404 : 200, {
      "Content-Type": TYPES[path.extname(file)] ?? "application/octet-stream",
      "Cache-Control": isStatic ? "public, max-age=31536000, immutable" : "no-cache",
      ...(encoding ? { "Content-Encoding": encoding, Vary: "Accept-Encoding" } : {}),
    });
    res.end(body);
  } catch {
    res.writeHead(404).end("not found");
  }
}).listen(PORT, () => console.log(`serving out/ on http://localhost:${PORT}`));
