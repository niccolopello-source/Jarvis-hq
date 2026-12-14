import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { STORY_POOL } from "./data.ts";
import { advanceCareerSim, openCareerSim, playCareerSim } from "./engine.ts";
import { careerShape, careerSimilarity, careerTelemetry, identityKey, macroIdentity } from "./replayability.ts";

const FIXED = {
  name: "Audit",
  role: "SF" as const,
  nationality: "ITA",
  number: 23,
  path: "NCAA" as const,
  difficulty: "pro" as const,
  draft: "random" as const,
};

test("the same seed and the same decisions replay the same career identity", () => {
  const left = playCareerSim({ ...FIXED, seed: 4242 });
  const right = playCareerSim({ ...FIXED, seed: 4242 });
  const a = careerShape(left);
  const b = careerShape(right);
  assert.equal(identityKey(a), identityKey(b));
  assert.equal(careerSimilarity(a, b), 1);
  assert.equal(careerTelemetry(left).career_fingerprint, identityKey(a));
});

test("a different seed diverges, and a trade decision diverges from the same seed", () => {
  const base = playCareerSim({ ...FIXED, seed: 4242, trade: "accept" });
  const other = playCareerSim({ ...FIXED, seed: 4243, trade: "accept" });
  // First seed from 42 whose career is offered a trade: a fixed seed breaks each time an engine change
  // moves the career path (42 had one up to 2.24, not on 2.26). Fails loudly if none of 42..241 does.
  const traded = (seed: number) => playCareerSim({ ...FIXED, seed, role: "PG", trade: "accept" }).choiceLog.some((c) => c.title === "Scambio");
  let seed = 42;
  while (seed < 242 && !traded(seed)) seed++;
  assert.ok(seed < 242, "no career from seed 42..241 is offered a trade");
  const refused = playCareerSim({ ...FIXED, seed, role: "PG", trade: "refuse" });
  const accepted = playCareerSim({ ...FIXED, seed, role: "PG", trade: "accept" });
  assert.notEqual(identityKey(careerShape(base)), identityKey(careerShape(other)));
  assert.notEqual(identityKey(careerShape(refused)), identityKey(careerShape(accepted)));
  assert.ok(careerSimilarity(careerShape(base), careerShape(other)) < 1);
});

test("retiring at the offer leaves out the age-36 season the other choice plays", () => {
  // First seed that reaches the age-36 offer: a fixed seed (29930, then 2) broke each time an
  // engine change moved the career path. Fails loudly if none of 1..200 does.
  let seed = 1;
  while (seed <= 200 && !playCareerSim({ ...FIXED, seed, retirement: "play36" }).extraSeason) seed++;
  assert.ok(seed <= 200, "no career from seed 1..200 reaches the age-36 offer");
  const play = playCareerSim({ ...FIXED, seed, retirement: "play36" });
  const stop = playCareerSim({ ...FIXED, seed, retirement: "retire" });
  assert.equal(play.extraSeason, true);
  assert.equal(stop.extraSeason, false);
  assert.equal(play.seasonHistory.some((row) => row.age === 36), true);
  assert.equal(stop.seasonHistory.some((row) => row.age === 36), false);
  assert.notEqual(identityKey(careerShape(play)), identityKey(careerShape(stop)));
});

test("a macro archetype is earned by the career, and the same seed repeats it", () => {
  const player = playCareerSim({ ...FIXED, seed: 4242 });
  const again = macroIdentity(playCareerSim({ ...FIXED, seed: 4242 }));
  const id = macroIdentity(player);
  assert.equal(id.key, again.key);
  assert.equal(id.archetype, again.archetype);
  const allowed = new Set([
    null,
    "injury-comeback",
    "franchise-icon",
    "one-team",
    "draft-steal",
    "international-star",
    "international-return",
    "ring-chaser",
    "g-league-elevator",
    "almost-great",
    "journeyman",
    "short-peak",
    "unfulfilled",
    "loyal-star",
    "defensive-specialist",
  ]);
  assert.equal(allowed.has(id.archetype), true);
  if (id.archetype === "franchise-icon") {
    assert.ok(player.titleCount >= 1);
    assert.ok(id.streak >= 8);
  }
  if (id.archetype === "journeyman") {
    assert.equal(player.titleCount, 0);
  }
});

test("story pool events are not repeated inside one career", () => {
  const player = playCareerSim({ ...FIXED, seed: 4242 });
  assert.equal(new Set(player.usedEventIds).size, player.usedEventIds.length);
  const pool = new Set(STORY_POOL.map((event) => event.id));
  const used = player.usedEventIds.filter((id) => pool.has(id));
  assert.equal(new Set(used).size, used.length);
  assert.ok(used.length > 0);
});

test("gameplay modules do not call Math.random", () => {
  const root = dirname(fileURLToPath(import.meta.url));
  const needle = "Math" + ".random(";
  const offenders: string[] = [];
  const walk = (dir: string) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.name.endsWith(".ts")) {
        const text = readFileSync(path, "utf8");
        if (text.includes(needle)) offenders.push(path.slice(root.length + 1));
      }
    }
  };
  walk(root);
  assert.deepEqual(offenders, []);
});

/* PR #61 QA: seed 29930 was moved out of the age-36 test. It is not a bug: after the isolated ROY
   stream changed the career path, this journeyman (peak OVR 63) reaches the 33 summer with
   injuryDrag 3.2 >= 2.5, so careerEndingSignal() closes the career before any 36 offer.
   This is a 2.12 career path: on 2.13.0 (#66, D-09 world regress) the same seed reaches 36, so the
   check runs on a career created on 2.12.0-beta, which must still end exactly as before. */
const legacyCareer = (opts: Parameters<typeof openCareerSim>[0]) => {
  // 2.23.0: the draft runs inside openCareerSim, so the legacy version goes in before it (start OVR 60 rules).
  const job = openCareerSim({ engineVersion: "2.12.0-beta", ...opts });
  job.s.engineVersion = "2.12.0-beta";
  while (!advanceCareerSim(job));
  return job.s;
};
test("seed 29930 ends at 32 by the injury rule, so both retirement choices give the same career", async () => {
  const { careerEndingSignal } = await import("./peak.ts");
  const play = legacyCareer({ ...FIXED, seed: 29930, retirement: "play36" });
  const stop = legacyCareer({ ...FIXED, seed: 29930, retirement: "retire" });
  assert.equal(play.seasonHistory.at(-1)?.age, 32);
  assert.equal(careerEndingSignal(play), "injury");
  assert.ok(play.injuryDrag >= 2.5);
  assert.equal(play.extraSeason, false);
  assert.equal(stop.extraSeason, false);
  assert.equal(identityKey(careerShape(play)), identityKey(careerShape(stop)));
});

test("every career that stops before 36 is explained by a retirement rule, never by a ghost stop", async () => {
  const { careerEndingSignal } = await import("./peak.ts");
  const unexplained: string[] = [];
  for (let seed = 29900; seed < 29960; seed++) {
    const s = playCareerSim({ ...FIXED, seed, retirement: "play36" });
    const last = s.seasonHistory.at(-1)?.age ?? 0;
    if (last < 36 && careerEndingSignal(s) === null) unexplained.push(`${seed}: last age ${last}`);
    const ages = s.seasonHistory.map((r) => r.age);
    if (new Set(ages).size !== ages.length) unexplained.push(`${seed}: repeated age`);
  }
  assert.deepEqual(unexplained, []);
});
