import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = join(dirname(fileURLToPath(import.meta.url)), "../../..");
const fontDir = join(root, "public/fonts/oswald");
const woff = join(fontDir, "oswald-latin-wght-500-700.woff2");
const ofl = join(fontDir, "OFL.txt");
const css = readFileSync(join(root, "src/styles/legacy.css"), "utf8");
const vercel = readFileSync(join(root, "vercel.json"), "utf8");
const html = readFileSync(join(root, "index.html"), "utf8");

test("Oswald is self-hosted: Latin woff2 under 27 KB and the OFL license sits next to it", () => {
  assert.equal(existsSync(woff), true);
  assert.equal(existsSync(ofl), true);
  const kb = statSync(woff).size / 1024;
  assert.ok(kb > 8 && kb <= 27, `expected ≤27 KB, got ${kb.toFixed(1)} KB`);
  const license = readFileSync(ofl, "utf8");
  assert.match(license, /SIL Open Font License, Version 1\.1/);
  assert.match(license, /Oswald Project Authors/);
});

test("Oswald is declared with font-display swap and no Google Fonts request", () => {
  assert.match(css, /@font-face\s*\{[\s\S]*font-family:\s*Oswald/);
  assert.match(css, /font-display:\s*swap/);
  assert.match(css, /url\("\/fonts\/oswald\/oswald-latin-wght-500-700\.woff2"\)/);
  assert.doesNotMatch(css, /fonts\.googleapis|fonts\.gstatic|fontsource/);
  assert.doesNotMatch(html, /fonts\.googleapis|fonts\.gstatic|fontsource/);
  assert.doesNotMatch(css, /@import/);
});

test("production CSP is untouched: font-src stays 'self' data:, no extra hosts", () => {
  assert.match(vercel, /font-src 'self' data:/);
  assert.doesNotMatch(vercel, /fonts\.googleapis|fonts\.gstatic|fontsource/);
});
