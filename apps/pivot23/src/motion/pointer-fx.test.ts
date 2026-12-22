import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { finePointer, localPoint, MAX_TILT_DEG, motionAllowed, normalisedOffset, tiltFor } from "./pointer-fx.ts";

const box = { left: 100, top: 50, width: 200, height: 100 };

test("normalisedOffset maps the box to -1..1 and clamps outside points", () => {
  assert.deepEqual(normalisedOffset(box, 200, 100), { nx: 0, ny: 0 });
  assert.deepEqual(normalisedOffset(box, 100, 50), { nx: -1, ny: -1 });
  assert.deepEqual(normalisedOffset(box, 300, 150), { nx: 1, ny: 1 });
  assert.deepEqual(normalisedOffset(box, 900, -900), { nx: 1, ny: -1 });
  assert.deepEqual(normalisedOffset({ left: 0, top: 0, width: 0, height: 0 }, 5, 5), { nx: 0, ny: 0 });
});

test("tiltFor never exceeds the maximum and leans toward the pointer", () => {
  assert.deepEqual(tiltFor(0, 0), { rx: 0, ry: 0 });
  assert.deepEqual(tiltFor(1, -1), { rx: MAX_TILT_DEG, ry: MAX_TILT_DEG });
  assert.deepEqual(tiltFor(-1, 1), { rx: -MAX_TILT_DEG, ry: -MAX_TILT_DEG });
  for (const v of [-1, -0.3, 0.5, 1]) {
    const { rx, ry } = tiltFor(v, v);
    assert.ok(Math.abs(rx) <= MAX_TILT_DEG && Math.abs(ry) <= MAX_TILT_DEG);
  }
});

test("localPoint stays inside the element", () => {
  assert.deepEqual(localPoint(box, 150, 60), { px: 50, py: 10 });
  assert.deepEqual(localPoint(box, 0, 999), { px: 0, py: 100 });
});

test("media gates: reduced motion turns motion off, coarse pointers get no hover effects", () => {
  const media = (on: string[]) => ({ matchMedia: (q: string) => ({ matches: on.includes(q) }) });
  assert.equal(motionAllowed(media([])), true);
  assert.equal(motionAllowed(media(["(prefers-reduced-motion: reduce)"])), false);
  assert.equal(finePointer(media(["(hover: hover) and (pointer: fine)"])), true);
  assert.equal(finePointer(media([])), false);
});

const css = readFileSync(new URL("./motion.css", import.meta.url), "utf8");

test("motion.css animates only transform and opacity, and every rule is scoped to html.pivot-fx", () => {
  const frames = [...css.matchAll(/@keyframes\s+[\w-]+\s*\{([\s\S]*?)\n\}/g)].map((m) => m[1]!);
  assert.ok(frames.length >= 3);
  for (const body of frames) {
    const props = [...body.matchAll(/([a-z-]+)\s*:/g)].map((m) => m[1]);
    for (const p of props) assert.ok(p === "opacity" || p === "transform", `keyframe animates ${p}`);
  }
  const selectors = css
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/@keyframes[\s\S]*?\n\}/g, "")
    .replace(/@media[^{]*\{/g, "")
    .split("}")
    .map((chunk) => chunk.split("{")[0]!.trim())
    .filter((sel) => sel && !sel.startsWith(":root") && !/^\s*$/.test(sel));
  for (const sel of selectors) {
    for (const part of sel.split(/,(?![^(]*\))/)) assert.match(part.trim(), /^html\.pivot-fx/, part);
  }
});

test("motion.css switches everything off under prefers-reduced-motion and on lean devices", () => {
  const reduced = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
  assert.ok(reduced.length > 0);
  for (const needle of [".home-mark { transform: none", "::after { display: none; animation: none; }", "section.fade-in { animation: none; }"]) {
    assert.ok(reduced.includes(needle), needle);
  }
  assert.match(css, /html\.pivot-fx\.pivot-lean \.pivot-app > section\.fade-in \{ animation: none; \}/);
});

test("motion layer loads nothing external and needs no CSP change", () => {
  const ts = readFileSync(new URL("./pointer-fx.ts", import.meta.url), "utf8");
  assert.doesNotMatch(css + ts, /url\(|https?:\/\/|import\(|WebAssembly|new Worker/);
});
