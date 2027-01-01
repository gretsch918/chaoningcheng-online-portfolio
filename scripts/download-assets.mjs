// Downloads every image listed in assets/asset-manifest.json into public/images/.
// Run on your own machine from the project root:  node scripts/download-assets.mjs
// Requires Node 18+. Skips files that already exist, so it is safe to re-run.
import { readFile, writeFile, mkdir, access } from "node:fs/promises";
import path from "node:path";

const manifest = JSON.parse(await readFile("assets/asset-manifest.json", "utf8"));
let ok = 0, skipped = 0, failed = [];

for (const img of manifest.images) {
  const dest = path.join("public", img.path);
  try { await access(dest); skipped++; continue; } catch {}
  // Framer URLs without resize parameters serve the original upload.
  const url = img.source.split("?")[0];
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    await mkdir(path.dirname(dest), { recursive: true });
    await writeFile(dest, Buffer.from(await res.arrayBuffer()));
    ok++;
    console.log("saved", dest);
  } catch (err) {
    failed.push(`${img.path} (${err.message})`);
  }
}

console.log(`\nDone: ${ok} downloaded, ${skipped} already there, ${failed.length} failed.`);
if (failed.length) console.log("Failed:\n  " + failed.join("\n  "));
