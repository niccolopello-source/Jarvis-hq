import assert from "node:assert/strict";
import test from "node:test";
import { careerEndAge, playCareerSim } from "./engine";
import { bustDiagnosis, extraYearVoided } from "./career-coherence";
import { careerEndingSignal } from "./peak";

function histOf(xs: number[]) {
  const m = new Map<number, number>();
  for (const x of xs) m.set(x, (m.get(x) ?? 0) + 1);
  return m;
}

/*
 * Statistical engine checks moved verbatim from engine.test.ts (D-22): together they take ~250 s,
 * so they run as their own CI job in parallel with the fast suite (and nightly), not less often.
 * Run locally with `pnpm test:stats`; `pnpm test:all` runs everything.
 */

test("5,000 Pro careers meet the P0-LIFE age distribution without changing the peak window", () => {
  // 7 Dec 2026 (Pello): Dallak option A. The lab-miss check is a rate on 5,000 Pro careers
  // (same P0-LIFE schema, fixed seeds), not "0 cases on 1,000". Definition unchanged:
  // labMiss ⇔ potential ≥ 85 && peakOverall ≤ potential − 8. Threshold 2.0% sits above the
  // Wilson 95% upper bound of the current 2.26 tail (~1.01%) and still catches a doubling.
  const N = 5000;
  const careers = Array.from({ length: N }, (_, i) =>
    playCareerSim({
      name: "P0-LIFE",
      role: (["PG", "SG", "SF", "PF", "C"] as const)[i % 5],
      nationality: "ITA",
      number: 23,
      difficulty: "pro",
      path: (["NCAA", "Europa", "G-League"] as const)[i % 3],
      seed: (i + 1) * 1000 + 17,
      draft: "random",
    }),
  );
  const endingAges = careers.map(careerEndAge);
  const early = careers.filter((career) => careerEndAge(career) < 34);

  assert.ok(early.length >= Math.round(N * 0.15), `${early.length}/${N} ended before age 34`);
  assert.ok(endingAges.some((age) => age === 36), "no career reached age 36");
  assert.ok(endingAges.every((age, i) => age === careers[i]?.seasonHistory.at(-1)?.age),
    "career ending age differs from the last recorded season");
  assert.ok(new Set(endingAges).size > 1, `all careers ended at age ${endingAges[0]}`);
  assert.ok(careers.every((career) => career.apexAge >= 26 && career.apexAge <= 28), "peak age left 26–28");
  // Every early ending has a cause: the injury load or the minutes bar. From 2.19.0 (P1-INJ) the
  // injury bars before 33 are injuryRetireBars219, some below 2.5, so the cause is read from the rule itself.
  assert.ok(early.every((career) => careerEndingSignal(career) !== null || career.injuryDrag >= 2.5 || (career.seasonHistory.at(-1)?.min ?? Number.POSITIVE_INFINITY) <= 11.5));
  // The exact age histogram is measured on 2.15 (A2 spread from 2.14 + the played age-36 season from 2.15).
  // It is replaced when those rules change. It is not a tuning target.
  const hist = Object.fromEntries([...histOf(endingAges)].sort((a, b) => Number(a[0]) - Number(b[0])));
  assert.equal(endingAges.filter((age) => age < 29).length, 0, "nobody retires before the age-29 season");
  assert.ok(Object.keys(hist).length >= 4, "early endings are not a single age");
  const voided = careers.filter(extraYearVoided);
  assert.equal(voided.length, 0, "an accepted age-36 season is played");
  const diagnosed = careers.map(bustDiagnosis);
  const nHi = careers.filter((c) => c.potential >= 85).length;
  const labMiss = diagnosed.filter((d) => d.labMiss).length;
  assert.ok(nHi >= 400, `nHi ${nHi} < 400 (not enough pot≥85 careers to measure the lab-miss rate)`);
  const rate = labMiss / nHi;
  // Printed so CI and local logs keep the measured rate even when the assertion passes.
  process.stdout.write(`P0-LIFE lab-miss: ${labMiss}/${nHi} = ${(100 * rate).toFixed(2)}% (cap 2.0%)\n`);
  assert.ok(rate <= 0.02, `lab-miss rate ${labMiss}/${nHi} = ${(100 * rate).toFixed(2)}% exceeds 2.0%`);
  const official = diagnosed.filter((d) => d.official).length;
  assert.ok(official >= Math.round(N * 0.12) && official <= Math.round(N * 0.18), `official busts ${official}/${N} left the 12–18% band`);
});


test("an already-won MVP or title makes the next one less common on Esordio", () => {
  const n = 2000;
  let maxMvp = 0;
  let titles6 = 0;
  let anyMvp = 0;
  for (let i = 0; i < n; i++) {
    const role = (["PG", "SG", "SF", "PF", "C"] as const)[i % 5];
    const path = (["NCAA", "Europa", "G-League"] as const)[i % 3];
    const player = playCareerSim({
      name: "Repro",
      role,
      nationality: "ITA",
      number: 23,
      difficulty: "esordio",
      path,
      seed: (i + 1) * 1000 + 3,
      draft: "random",
    });
    maxMvp = Math.max(maxMvp, player.mvpCount);
    if (player.titleCount >= 6) titles6 += 1;
    if (player.mvpCount > 0) anyMvp += 1;
  }
  assert.ok(maxMvp <= 6, `max MVP ${maxMvp}`);
  assert.ok(titles6 / n < 0.02, `six-title share ${titles6 / n}`);
  assert.ok(anyMvp > 0, "MVP disappeared");
  // P0-LIFE permits early retirement. The Pro distribution test separately
  // verifies that viable careers still reach the age-36 final season.
});
