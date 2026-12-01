import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { advanceCareerSim, openCareerSim, resetArchiveMemory, type CareerSimJob } from "./engine.ts";
import { clearLive, loadLive, saveLive } from "./save.ts";
import { createRng } from "./rng.ts";
import { ENGINE_VERSION } from "./config.ts";

class MemoryStorage implements Storage {
  values = new Map<string, string>();
  get length() { return this.values.size; }
  clear() { this.values.clear(); }
  getItem(k: string) { return this.values.get(k) ?? null; }
  key(i: number) { return [...this.values.keys()][i] ?? null; }
  removeItem(k: string) { this.values.delete(k); }
  setItem(k: string, v: string) { this.values.set(k, String(v)); }
}

/* Salvataggi creati con 2.20–2.25 devono caricarsi e continuare con le loro regole, non con quelle della versione corrente. */
for (const version of ["2.20.0-beta", "2.21.0-beta", "2.22.0-beta", "2.23.0-beta", "2.24.0-beta", "2.25.0", ENGINE_VERSION]) {
  test(`${version} save loads and keeps simulating on its own rules under ${ENGINE_VERSION}`, () => {
    for (const seed of [4101, 4202, 4303]) {
      Object.defineProperty(globalThis, "localStorage", { configurable: true, value: new MemoryStorage() });
      Object.defineProperty(globalThis, "sessionStorage", { configurable: true, value: new MemoryStorage() });
      resetArchiveMemory();
      clearLive();
      const job = openCareerSim({ seed, difficulty: "pro", name: "Legacy", engineVersion: version });
      for (let i = 0; i < 3; i++) advanceCareerSim(job);
      job.s.rngState = job.rng.getState();
      assert.equal(saveLive({ player: job.s, pending: null, log: [], screen: "career", tab: "log", logSeq: 1 }), true);
      const loaded = loadLive();
      assert.ok(loaded, "save must load");
      assert.equal(loaded.player.engineVersion, version);
      const rng = createRng(seed);
      rng.setState(loaded.player.rngState!);
      const resumed: CareerSimJob = { rng, s: loaded.player, n: job.n, opts: job.opts };
      for (let i = 0; i < 40; i++) {
        const a = advanceCareerSim(job);
        const b = advanceCareerSim(resumed);
        assert.equal(a, b);
        if (a) break;
      }
      assert.equal(resumed.s.engineVersion, version, "engineVersion must not be upgraded");
      assert.deepEqual(resumed.s.seasonHistory, job.s.seasonHistory, "resumed career must match the uninterrupted one");
      clearLive();
    }
  });
}

/* 2.26 activation (#172): a career saved on 2.24 (live before 2.26) resumes byte for byte as on main ffb6517
   (engine 2.24.0-beta, engine226 off): same seasons, choices, milestones, attributes, OVR, peak, RNG, no Career State.
   Hashes recorded by running this same flow on main before the activation. */
const MAIN_2_24_RESUME: Record<number, string> = { 4101: "cad46aca4c8420ee", 4202: "97434eff3be4bea2", 4303: "0818ed7f6dcb935a", 4404: "7c47d267ec478978" };
test("2.26 activation: 2.24 saves resume identical to main; new careers start on 2.26", () => {
  for (const [seed, difficulty] of [[4101, "esordio"], [4202, "pro"], [4303, "allstar"], [4404, "leggenda"]] as const) {
    Object.defineProperty(globalThis, "localStorage", { configurable: true, value: new MemoryStorage() });
    Object.defineProperty(globalThis, "sessionStorage", { configurable: true, value: new MemoryStorage() });
    resetArchiveMemory();
    clearLive();
    const job = openCareerSim({ seed, difficulty, name: "Legacy", engineVersion: "2.24.0-beta" });
    for (let i = 0; i < 4; i++) advanceCareerSim(job);
    job.s.rngState = job.rng.getState();
    assert.equal(saveLive({ player: job.s, pending: null, log: [], screen: "career", tab: "log", logSeq: 1 }), true);
    const loaded = loadLive();
    assert.ok(loaded, "2.24 save must load under 2.26");
    const rng = createRng(seed);
    rng.setState(loaded.player.rngState!);
    const res: CareerSimJob = { rng, s: loaded.player, n: job.n, opts: job.opts };
    for (let i = 0; i < 40 && !advanceCareerSim(res); i++);
    res.s.rngState = res.rng.getState();
    const s = res.s;
    const fp = JSON.stringify([s.engineVersion, s.seasonHistory, s.choiceLog, s.milestones, s.attrs, s.hidden, s.overall, s.peakOverall, s.potential, s.rngState, "cs" in s]);
    assert.equal(s.engineVersion, "2.24.0-beta");
    assert.equal(s.cs, undefined, "a 2.24 career never gets the Career State");
    assert.equal(createHash("sha256").update(fp).digest("hex").slice(0, 16), MAIN_2_24_RESUME[seed], `seed ${seed}`);
    clearLive();
  }
  assert.equal(ENGINE_VERSION, "2.26.0-beta");
  const fresh = openCareerSim({ seed: 4505, difficulty: "pro", name: "Nuova" });
  assert.equal(fresh.s.engineVersion, "2.26.0-beta");
  for (let i = 0; i < 3; i++) advanceCareerSim(fresh);
  assert.equal(fresh.s.cs?.v, 1, "a new career runs the Career State");
});
