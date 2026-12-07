import assert from "node:assert/strict";
import test from "node:test";
import { loadPublicRating, resetPublicRatingCache } from "./feedback-public.ts";

function fakeFetch(payload: unknown, status = 200): typeof fetch {
  return (async () =>
    new Response(JSON.stringify(payload), { status, headers: { "content-type": "application/json" } })) as typeof fetch;
}

test("loadPublicRating hides the average when the endpoint fails or stays below the threshold", async () => {
  resetPublicRatingCache();
  assert.deepEqual(await loadPublicRating(fakeFetch({}, 404)), { visible: false });
  resetPublicRatingCache();
  assert.deepEqual(await loadPublicRating(fakeFetch({ ok: true, visible: false, reason: "below-threshold", threshold: 10 })), { visible: false });
  resetPublicRatingCache();
  assert.deepEqual(await loadPublicRating(fakeFetch({ ok: true, visible: true, average: 5, count: 2, threshold: 10 })), { visible: false });
});

test("loadPublicRating accepts a real average at or above the threshold", async () => {
  resetPublicRatingCache();
  assert.deepEqual(await loadPublicRating(fakeFetch({ ok: true, visible: true, average: 4.6, count: 23, threshold: 10 })), {
    visible: true,
    average: 4.6,
    count: 23,
    threshold: 10,
  });
});
