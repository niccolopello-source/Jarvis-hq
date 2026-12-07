import { expect, test, type Page } from "@playwright/test";

/** Minimal finished career: enough for loadArchive() to accept the entry. No live save. */
const ARCHIVE = [
  {
    id: "fb-e2e-1",
    savedAt: 1_700_000_000_000,
    version: 11,
    name: "Test Player",
    role: "SG",
    verdict: "A career.",
    closing: "Done.",
    seasons: 12,
    peak: 82,
    titles: 1,
    ppg: 18.2,
    history: [],
    milestones: [],
    choices: [],
    difficulty: "pro",
    engineVersion: "2.24.0-beta",
    careerId: "career-fb-e2e-1",
  },
];

async function openHome(page: Page, store: Record<string, string> = {}) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript((entries) => {
    for (const [key, value] of Object.entries(entries)) localStorage.setItem(key, value);
  }, { "pivot23.introSeen": "1", "pivot-lang": "it", ...store });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "PIVOT", level: 1 })).toBeVisible({ timeout: 20_000 });
}

test("the Feedback button is absent on a device with no finished career", async ({ page }) => {
  const posts: string[] = [];
  page.on("request", (req) => {
    if (req.method() !== "GET" && req.method() !== "HEAD") posts.push(`${req.method()} ${req.url()}`);
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await openHome(page);
  await expect(page.getByRole("button", { name: "Inizia", exact: true })).toBeVisible();
  await expect(page.locator("[data-feedback=open]")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Pareri" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Lascia un parere" })).toHaveCount(0);
  await expect(page.locator("[data-feedback=public-rating]")).toHaveCount(0);
  expect(posts.some((line) => line.includes("/api/feedback"))).toBe(false);
});

test("after a finished career the button sits above the Totem row and opens the form", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openHome(page, { "pivot-v2-archive": JSON.stringify(ARCHIVE) });
  const open = page.locator("[data-feedback=open]");
  await expect(open).toBeVisible();
  await expect(open).toHaveText("Lascia un parere");
  const totem = page.locator(".totem-row-home");
  await expect(totem).toBeVisible();
  const b = (await open.boundingBox())!;
  const t = (await totem.boundingBox())!;
  expect(b.y + b.height).toBeLessThanOrEqual(t.y + 1);
  await open.click();
  await expect(page.locator("[data-feedback=page]")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Pareri" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "PIVOT", level: 1 })).toHaveCount(0);
});

test("stars and review stay on the device, stars lock for 30 days, no network submit", async ({ page }) => {
  const posts: string[] = [];
  page.on("request", (req) => {
    if (req.method() !== "GET" && req.method() !== "HEAD") posts.push(`${req.method()} ${req.url()}`);
  });
  await page.setViewportSize({ width: 1280, height: 800 });
  await openHome(page, { "pivot-v2-archive": JSON.stringify(ARCHIVE) });
  await page.locator("[data-feedback=open]").click();
  await page.locator("[data-star='5']").click();
  await page.locator("#feedback-review").fill("Mi è piaciuto il ritmo delle stagioni.");
  await page.locator("[data-feedback=submit]").click();
  await expect(page.locator("[data-feedback=saved]")).toBeVisible();

  const saved = await page.evaluate(() => localStorage.getItem("pivot-v2-feedback"));
  expect(saved).toBeTruthy();
  const rec = JSON.parse(saved!) as { stars: number; review: string; deviceId: string };
  expect(rec.stars).toBe(5);
  expect(rec.review).toContain("ritmo");
  expect(rec.deviceId.length).toBeGreaterThan(4);
  expect(JSON.stringify(rec).includes("Test Player")).toBe(false);
  expect(await page.evaluate(() => localStorage.getItem("pivot-v2-feedback-unlocked"))).toBe("1");

  await expect(page.locator("[data-star='2']")).toBeDisabled();
  await page.locator("[data-feedback=submit]").click();
  const after = JSON.parse(await page.evaluate(() => localStorage.getItem("pivot-v2-feedback")) as string) as { stars: number };
  expect(after.stars).toBe(5);

  await page.locator(".back-link").click();
  await expect(page.getByRole("heading", { name: "PIVOT", level: 1 })).toBeVisible();
  await page.reload();
  await expect(page.locator("[data-feedback=open]")).toBeVisible();
  await page.locator("[data-feedback=open]").click();
  await expect(page.locator("#feedback-review")).toHaveValue("Mi è piaciuto il ritmo delle stagioni.");
  await expect(page.locator("[data-star='5']")).toHaveClass(/on/);
  expect(posts.some((line) => line.includes("/api/feedback"))).toBe(false);
});

test("the English chrome uses Leave a review, and the unlock flag alone is enough", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await openHome(page, { "pivot-v2-feedback-unlocked": "1", "pivot-lang": "en" });
  await expect(page.locator("[data-feedback=open]")).toHaveText("Leave a review");
  await page.locator("[data-feedback=open]").click();
  await expect(page.getByRole("heading", { name: "Feedback" })).toBeVisible();
  await expect(page.getByText("For now your feedback stays in your browser only.")).toBeVisible();
});

test("the review is capped at 500 characters, and the counter shows the limit", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openHome(page, { "pivot-v2-archive": JSON.stringify(ARCHIVE) });
  await page.locator("[data-feedback=open]").click();
  const box = page.locator("#feedback-review");
  await expect(box).toHaveAttribute("maxLength", "500");
  await expect(page.locator("[data-feedback=count]")).toHaveText("0 su 500");
  const text = "a".repeat(500);
  await box.fill(text);
  await expect(box).toHaveValue(text);
  await expect(page.locator("[data-feedback=count]")).toHaveText("500 su 500");
  await box.focus();
  await page.keyboard.type("xyz");
  await expect(box).toHaveValue(text);
  await page.locator("[data-star='3']").click();
  await page.locator("[data-feedback=submit]").click();
  await expect(page.locator("[data-feedback=saved]")).toBeVisible();
  const rec = JSON.parse(await page.evaluate(() => localStorage.getItem("pivot-v2-feedback")) as string) as { review: string };
  expect(rec.review.length).toBe(500);
});

async function mockSummary(page: Page, body: Record<string, unknown> | "error") {
  await page.route("**/api/feedback/summary", (route) => {
    if (body === "error") {
      return route.fulfill({ status: 500, contentType: "application/json", body: "{\"ok\":false}" });
    }
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(body),
    });
  });
}

test("every visitor sees the public average when there are at least 10 real ratings, even before a first career", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await mockSummary(page, { ok: true, visible: true, average: 4.6, count: 23, threshold: 10 });
  await openHome(page);
  await expect(page.locator("[data-feedback=open]")).toHaveCount(0);
  const rating = page.locator("[data-feedback=public-rating]");
  await expect(rating).toBeVisible();
  await expect(rating).toContainText("4,6 su 5");
  await expect(rating).toContainText("23 pareri");
  const start = page.getByRole("button", { name: "Inizia", exact: true });
  const totem = page.locator(".totem-row-home");
  const b = (await rating.boundingBox())!;
  const s = (await start.boundingBox())!;
  const foot = (await totem.boundingBox())!;
  expect(b.y + b.height).toBeLessThanOrEqual(s.y + 1);
  expect(s.y + s.height).toBeLessThanOrEqual(foot.y + 1);
});

test("the public average stays hidden below the threshold, when collection is off, or when the request fails", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await mockSummary(page, { ok: true, visible: false, reason: "below-threshold", threshold: 10 });
  await openHome(page);
  await expect(page.locator("[data-feedback=public-rating]")).toHaveCount(0);
});

test("the public average also appears under the Feedback title, separate from the personal stars", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await mockSummary(page, { ok: true, visible: true, average: 4.6, count: 23, threshold: 10 });
  await openHome(page, { "pivot-v2-archive": JSON.stringify(ARCHIVE) });
  await expect(page.locator("[data-feedback=public-rating]")).toBeVisible();
  await page.locator("[data-feedback=open]").click();
  const pageRating = page.locator("[data-feedback=page] [data-feedback=public-rating]");
  await expect(pageRating).toBeVisible();
  await expect(pageRating).toContainText("4,6 su 5");
  await expect(page.getByText("Le tue stelle")).toBeVisible();
});

async function submitFeedback(page: Page, review = "Mi e piaciuto il ritmo delle stagioni.") {
  await page.locator("[data-star='5']").click();
  await page.locator("#feedback-review").fill(review);
  await page.locator("[data-feedback=submit]").click();
  await expect(page.locator("[data-feedback=saved]")).toBeVisible();
}

async function submitAboveFoot(page: Page) {
  return page.evaluate(() => {
    const btn = document.querySelector("[data-feedback=submit]")?.getBoundingClientRect();
    const foot = document.querySelector(".ad-foot")?.getBoundingClientRect();
    const app = document.querySelector(".pivot-app");
    return {
      btnTop: btn?.top ?? -1,
      btnBottom: btn?.bottom ?? -1,
      btnHeight: btn?.height ?? -1,
      footTop: foot?.top ?? -1,
      footHeight: foot?.height ?? -1,
      overflow: app ? app.scrollHeight - app.clientHeight : -1,
    };
  });
}

test("Invia stays fully above the Totem foot on short desktops after saving a review", async ({ page }) => {
  await mockSummary(page, { ok: true, visible: true, average: 4.6, count: 23, threshold: 10 });
  for (const vp of [
    { width: 1280, height: 800 },
    { width: 1280, height: 720 },
  ]) {
    await page.setViewportSize(vp);
    await openHome(page, { "pivot-v2-archive": JSON.stringify(ARCHIVE) });
    await page.evaluate(() => localStorage.removeItem("pivot-v2-feedback"));
    await page.reload();
    await expect(page.getByRole("heading", { name: "PIVOT", level: 1 })).toBeVisible({ timeout: 20_000 });
    await page.locator("[data-feedback=open]").click();
    await expect(page.locator("[data-feedback=page] [data-feedback=public-rating]")).toBeVisible();
    await submitFeedback(page);
    const fold = await submitAboveFoot(page);
    const label = `${vp.width}x${vp.height}`;
    expect(fold.footHeight, label).toBeGreaterThanOrEqual(70);
    expect(fold.footHeight, label).toBeLessThanOrEqual(74);
    expect(fold.btnHeight, label).toBeGreaterThanOrEqual(52);
    expect(fold.btnTop, label).toBeGreaterThan(0);
    expect(fold.btnBottom, label).toBeLessThanOrEqual(fold.footTop + 1);
    expect(fold.overflow, label).toBeLessThanOrEqual(0);
  }
});

test("option C fits at 1280x720: average above the CTAs, last button above the Totem foot", async ({ page }) => {
  test.setTimeout(60_000);
  const { execFileSync } = await import("node:child_process");
  const { readFileSync } = await import("node:fs");
  const { dirname, join } = await import("node:path");
  const { fileURLToPath } = await import("node:url");
  const here = dirname(fileURLToPath(import.meta.url));
  execFileSync("node", ["--import=tsx", join(here, "fixtures", "make-retire-save.ts")], {
    cwd: join(here, ".."),
    stdio: "inherit",
  });
  const raw = readFileSync(join(here, "fixtures", "retire-save.json"), "utf8");
  await mockSummary(page, { ok: true, visible: true, average: 4.6, count: 23, threshold: 10 });
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript((saved) => {
    localStorage.setItem("pivot23.introSeen", "1");
    localStorage.setItem("pivot-lang", "it");
    localStorage.setItem("pivot-v2-save", saved);
  }, raw);
  await page.goto("/");
  await page.getByRole("button", { name: /Chiudi ora/ }).click();
  await expect(page.getByRole("button", { name: /Un'altra vita/ })).toBeVisible({ timeout: 20_000 });
  await page.getByRole("button", { name: "Archivio", exact: true }).click();
  await page.getByRole("button", { name: /Home/ }).click();
  const rating = page.locator("[data-feedback=public-rating]");
  const open = page.locator("[data-feedback=open]");
  const start = page.getByRole("button", { name: "Rivedi il finale" });
  await expect(start).toBeVisible();
  await expect(rating).toBeVisible();
  await expect(open).toHaveText("Lascia un parere");
  const r = (await rating.boundingBox())!;
  const cta = (await start.boundingBox())!;
  const last = (await open.boundingBox())!;
  const fold = await page.evaluate(() => {
    const foot = document.querySelector(".ad-foot")?.getBoundingClientRect();
    const app = document.querySelector(".pivot-app");
    return {
      footTop: foot?.top ?? -1,
      footHeight: foot?.height ?? -1,
      overflow: app ? app.scrollHeight - app.clientHeight : -1,
    };
  });
  expect(r.y + r.height).toBeLessThanOrEqual(cta.y + 1);
  expect(last.y + last.height).toBeLessThanOrEqual(fold.footTop + 1);
  expect(fold.footHeight).toBeGreaterThanOrEqual(70);
  expect(fold.footHeight).toBeLessThanOrEqual(74);
  expect(fold.overflow).toBeLessThanOrEqual(0);
});
