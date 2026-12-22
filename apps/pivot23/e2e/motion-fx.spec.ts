import { expect, test } from "@playwright/test";

/**
 * Motion layer (src/motion): hero tilt, button spotlight, press ripple, screen entrance.
 * Decoration only: it must never block a click, and reduced motion turns all of it off.
 */

const start = (page: import("@playwright/test").Page) => page.getByRole("button", { name: "Inizia", exact: true });

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "hardwareConcurrency", { configurable: true, get: () => 8 });
  });
});

test("desktop: the hero logo tilts toward the cursor and settles back when it leaves", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  await expect(start(page)).toBeVisible();
  await expect(page.locator("html")).toHaveClass(/pivot-fx/);
  const hero = page.locator(".intro-hero.home-screen");
  const box = (await hero.boundingBox())!;
  await page.mouse.move(box.x + box.width * 0.95, box.y + box.height * 0.1, { steps: 4 });
  const mark = page.locator(".home-mark");
  await expect(mark).toHaveClass(/fx-tilting/);
  const ry = await mark.evaluate((el) => parseFloat(el.style.getPropertyValue("--fx-ry")));
  const rx = await mark.evaluate((el) => parseFloat(el.style.getPropertyValue("--fx-rx")));
  expect(ry).toBeGreaterThan(5);
  expect(ry).toBeLessThanOrEqual(9);
  expect(rx).toBeGreaterThan(5);
  await expect.poll(() => mark.evaluate((el) => getComputedStyle(el).transform)).not.toBe("none");
  await page.mouse.move(box.x + 2, box.y + box.height + 400 > 800 ? 799 : box.y + box.height + 40);
  await page.evaluate(() => document.dispatchEvent(new PointerEvent("pointerout", { bubbles: true, relatedTarget: null })));
  await expect(mark).not.toHaveClass(/fx-tilting/);
});

test("desktop: buttons light up under the cursor, ripple on press, and the next screen rises in", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const btn = start(page);
  await expect(btn).toBeVisible();
  await btn.hover();
  await expect(btn).toHaveClass(/fx-hot/);
  await expect.poll(() => btn.evaluate((el) => getComputedStyle(el, "::before").opacity)).toBe("1");
  await page.mouse.down();
  await expect(btn).toHaveClass(/fx-press/);
  await page.mouse.up();
  const title = page.locator("#setup-title");
  await expect(title).toBeVisible();
  const anim = await page.locator(".pivot-app > section.fade-in").first().evaluate((el) => getComputedStyle(el).animationName);
  expect(anim).toBe("fxScreenIn");
  // The title sweep ends fully transparent: no permanent decoration is added.
  await expect.poll(() => title.evaluate((el) => getComputedStyle(el, "::after").opacity), { timeout: 3000 }).toBe("0");
});

test("phone: a tap never leaves a hover or tilt state behind", async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const page = await ctx.newPage();
  await page.goto("/");
  const how = page.getByRole("button", { name: "Come si gioca" });
  await expect(how).toBeVisible();
  const box = (await how.boundingBox())!;
  await page.touchscreen.tap(box.x + 20, box.y + box.height / 2);
  await expect(how).not.toHaveClass(/fx-hot/);
  await expect(page.locator(".home-mark")).not.toHaveClass(/fx-tilting/);
  await ctx.close();
});

test("reduced motion: no tilt, no spotlight, no ripple, no entrance animation", async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  await page.goto("/");
  const btn = start(page);
  await expect(btn).toBeVisible();
  await btn.hover();
  await page.mouse.move(700, 200, { steps: 3 });
  await expect(btn).not.toHaveClass(/fx-hot/);
  await expect(page.locator(".home-mark")).not.toHaveClass(/fx-tilting/);
  expect(await page.locator(".home-mark").evaluate((el) => getComputedStyle(el).transform)).toBe("none");
  await btn.hover();
  await page.mouse.down();
  await expect(btn).not.toHaveClass(/fx-press/);
  await page.mouse.up();
  await expect(page.locator("#setup-title")).toBeVisible();
  const anim = await page.locator(".pivot-app > section.fade-in").first().evaluate((el) => getComputedStyle(el).animationName);
  expect(anim).toBe("none");
  await ctx.close();
});
