// On Windows the exporter can nest segment paths that the router requests
// as dot-separated files. Keep the originals and supply the browser URLs.
import { readdirSync, copyFileSync } from "node:fs";
import { join, sep } from "node:path";

for (const file of readdirSync("out", { recursive: true })) {
  const parts = file.split(sep);
  const start = parts.findIndex(part=>part.startsWith("__next."));
  if (start < 0 || start === parts.length-1 || !file.endsWith(".txt")) continue;
  const dest = join("out", ...parts.slice(0,start), parts.slice(start).join("."));
  copyFileSync(join("out",file),dest);
}
