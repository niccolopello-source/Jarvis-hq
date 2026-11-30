import assert from "node:assert/strict";
import test from "node:test";
import {
  ADMIN_CACHE_CONTROL,
  FEEDBACK_PUBLIC_THRESHOLD,
  SUMMARY_CACHE_CONTROL,
  bearerMatches,
  handleAdminGet,
  handleAdminPatch,
  handleFeedbackPost,
  handleSummaryGet,
  memoryRepository,
  publicThreshold,
  type StoredFeedback,
} from "./feedback-server.ts";

const envOn = { DATABASE_URL: "postgres://example", FEEDBACK_READ_TOKEN: "secret-token-value" };
const now = 1_700_000_000_000;

function row(partial: Partial<StoredFeedback> = {}): StoredFeedback {
  return {
    id: "f1",
    deviceId: "d-device-1",
    stars: 5,
    review: "ok",
    lang: "it",
    engineVersion: "2.24.0-beta",
    seasons: 12,
    titles: 1,
    peak: 82,
    difficulty: "pro",
    role: "SG",
    simulated: false,
    hidden: false,
    createdAt: now,
    updatedAt: now,
    starsEditedAt: now,
    ...partial,
  };
}

function postBody(extra: Record<string, unknown> = {}) {
  return {
    stars: 5,
    review: "Mi e piaciuto il ritmo.",
    lang: "it",
    engineVersion: "2.24.0-beta",
    deviceId: "d-device-1",
    careerSummary: { seasons: 12, titles: 1, peak: 82, difficulty: "pro", role: "SG" },
    ...extra,
  };
}

test("summary stays hidden when collection is off, below the threshold, or after an error", async () => {
  assert.equal(FEEDBACK_PUBLIC_THRESHOLD, 10);
  assert.equal(publicThreshold({}), 10);
  const off = await handleSummaryGet(null, {});
  assert.equal(off.status, 200);
  const offBody = off.body as { visible: boolean; reason: string; threshold: number };
  assert.equal(offBody.visible, false);
  assert.equal(offBody.reason, "collect-off");
  assert.equal(offBody.threshold, 10);
  assert.equal(off.headers["cache-control"], SUMMARY_CACHE_CONTROL);
  assert.ok(!JSON.stringify(off.body).includes("average"));

  const repo = memoryRepository(Array.from({ length: 9 }, (_, i) => row({ id: `f${i}`, deviceId: `d${i}`, stars: 5 })));
  const below = await handleSummaryGet(repo, envOn);
  const belowBody = below.body as { visible: boolean; reason: string };
  assert.equal(belowBody.visible, false);
  assert.equal(belowBody.reason, "below-threshold");
  assert.ok(!JSON.stringify(below.body).includes("average"));
});

test("summary returns only average and count once 10 visible ratings exist", async () => {
  const repo = memoryRepository(Array.from({ length: 10 }, (_, i) => row({ id: `f${i}`, deviceId: `d${i}`, stars: i < 6 ? 5 : 4 })));
  const res = await handleSummaryGet(repo, envOn);
  assert.equal(res.status, 200);
  const body = res.body as { visible: boolean; average: number; count: number };
  assert.equal(body.visible, true);
  assert.equal(body.count, 10);
  assert.equal(body.average, 4.6);
  assert.equal(JSON.stringify(body).includes("review"), false);
  assert.equal(JSON.stringify(body).includes("device"), false);
});

test("hidden rows are excluded from the public average", async () => {
  const repo = memoryRepository([
    ...Array.from({ length: 10 }, (_, i) => row({ id: `ok${i}`, deviceId: `ok${i}`, stars: 4 })),
    row({ id: "hid", deviceId: "hid", stars: 1, hidden: true }),
  ]);
  const body = (await handleSummaryGet(repo, envOn)).body as { average: number; count: number };
  assert.equal(body.count, 10);
  assert.equal(body.average, 4);
});

test("POST is rejected while collection is off, and validates stars, length, and forbidden fields", async () => {
  const off = await handleFeedbackPost(postBody(), null, {}, now);
  assert.equal(off.status, 503);
  const repo = memoryRepository();
  const badStar = await handleFeedbackPost(postBody({ stars: 6 }), repo, envOn, now);
  assert.equal(badStar.status, 400);
  const long = await handleFeedbackPost(postBody({ review: "a".repeat(501) }), repo, envOn, now);
  assert.equal(long.status, 400);
  const pii = await handleFeedbackPost(postBody({ name: "Test Player" }), repo, envOn, now);
  assert.equal(pii.status, 400);
  const seed = await handleFeedbackPost(postBody({ seed: 12 }), repo, envOn, now);
  assert.equal(seed.status, 400);
});

test("POST upserts a review and keeps the honeypot from writing", async () => {
  const repo = memoryRepository();
  const spam = await handleFeedbackPost(postBody({ trap: "bot" }), repo, envOn, now);
  assert.equal(spam.status, 200);
  assert.deepEqual(await repo.list({ hidden: "all" }), []);
  const ok = await handleFeedbackPost(postBody(), repo, envOn, now);
  assert.equal(ok.status, 200);
  const listed = await repo.list({ hidden: "all" });
  assert.equal(listed.length, 1);
  assert.equal(listed[0]!.stars, 5);
  assert.equal(listed[0]!.review.includes("ritmo"), true);
  const locked = await handleFeedbackPost(postBody({ stars: 2, review: "cambio" }), repo, envOn, now + 1000);
  assert.equal(locked.status, 409);
  const later = await handleFeedbackPost(postBody({ stars: 4, review: "dopo un mese" }), repo, envOn, now + 30 * 24 * 60 * 60 * 1000);
  assert.equal(later.status, 200);
  const again = await repo.getByDeviceId("d-device-1");
  assert.equal(again?.stars, 4);
  assert.equal(again?.review, "dopo un mese");
});

test("admin requires a bearer token and never returns the full device id", async () => {
  const repo = memoryRepository([row({ deviceId: "d-secret-device", review: "testo privato" })]);
  const missing = await handleAdminGet("Bearer secret-token-value", repo, {}, new URLSearchParams());
  assert.equal(missing.status, 503);
  const denied = await handleAdminGet("Bearer wrong", repo, envOn, new URLSearchParams());
  assert.equal(denied.status, 401);
  assert.equal(denied.headers["cache-control"], ADMIN_CACHE_CONTROL);
  const ok = await handleAdminGet("Bearer secret-token-value", repo, envOn, new URLSearchParams());
  assert.equal(ok.status, 200);
  const body = ok.body as { rows: Array<{ review: string; devicePrefix: string; deviceId?: string }> };
  assert.equal(body.rows[0]!.review, "testo privato");
  assert.equal(body.rows[0]!.devicePrefix, "d-secret");
  assert.equal(body.rows[0]!.deviceId, undefined);
  assert.equal(JSON.stringify(body).includes("d-secret-device"), false);
  assert.equal(bearerMatches("Bearer secret-token-value", "secret-token-value"), true);
  assert.equal(bearerMatches("Bearer other", "secret-token-value"), false);
});

test("admin can filter, export CSV, and hide a review from the public average", async () => {
  const repo = memoryRepository([
    row({ id: "a", deviceId: "da", lang: "it", stars: 5, review: "ciao" }),
    row({ id: "b", deviceId: "db", lang: "en", stars: 3, review: "" }),
  ]);
  const filtered = await handleAdminGet("Bearer secret-token-value", repo, envOn, new URLSearchParams("lang=it&hasReview=1"));
  const rows = (filtered.body as { rows: Array<{ id: string }> }).rows;
  assert.deepEqual(rows.map((r) => r.id), ["a"]);
  const csv = await handleAdminGet("Bearer secret-token-value", repo, envOn, new URLSearchParams("format=csv"));
  assert.equal(csv.headers["content-type"], "text/csv; charset=utf-8");
  assert.equal(typeof csv.body, "string");
  assert.equal((csv.body as string).includes("ciao"), true);
  const hide = await handleAdminPatch("Bearer secret-token-value", repo, envOn, { id: "a", hidden: true });
  assert.equal(hide.status, 200);
  const hidden = await repo.getByDeviceId("da");
  assert.equal(hidden?.hidden, true);
});
