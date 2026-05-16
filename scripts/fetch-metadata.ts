/**
 * Downloads items.json and world.json from the AODP ao-bin-dumps GitHub repo.
 * Run via: pnpm fetch:meta (from apps/web) or: npx tsx scripts/fetch-metadata.ts (from repo root)
 *
 * Output: apps/web/data/items.json, apps/web/data/world.json
 */

import fs from "fs";
import path from "path";
import https from "https";

const BASE_URL = "https://raw.githubusercontent.com/broderickhyman/ao-bin-dumps/master";
const OUT_DIR = path.resolve(__dirname, "../apps/web/data");

const FILES = [
  { remote: "formatted/items.json", local: "items.json" },
  { remote: "formatted/world.json", local: "world.json" },
];

function download(url: string, dest: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    https
      .get(url, (res) => {
        if (res.statusCode === 301 || res.statusCode === 302) {
          file.close();
          return download(res.headers.location!, dest).then(resolve).catch(reject);
        }
        if (res.statusCode !== 200) {
          file.close();
          return reject(new Error(`HTTP ${res.statusCode} for ${url}`));
        }
        res.pipe(file);
        file.on("finish", () => file.close(() => resolve()));
      })
      .on("error", (err) => {
        fs.unlink(dest, () => undefined);
        reject(err);
      });
  });
}

async function main() {
  if (!fs.existsSync(OUT_DIR)) {
    fs.mkdirSync(OUT_DIR, { recursive: true });
  }

  for (const { remote, local } of FILES) {
    const url = `${BASE_URL}/${remote}`;
    const dest = path.join(OUT_DIR, local);
    process.stdout.write(`Downloading ${remote}… `);
    await download(url, dest);
    const size = fs.statSync(dest).size;
    console.log(`done (${(size / 1024).toFixed(0)} KB)`);
  }

  console.log("\n✓ Metadata saved to apps/web/data/");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
