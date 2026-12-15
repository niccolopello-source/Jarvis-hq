/**
 * PIVOT 23 motion layer (Lucille, 10 Dec 2026): cursor and press feedback without a library.
 *
 * - Hero logo tilt: on the home, the B4 mark leans toward a fine pointer (mouse/trackpad), max 9 deg.
 * - Button spotlight: choice, primary, ghost and draft buttons light up under a fine pointer.
 * - Press ripple: every pointer (touch too) gets a short red ring from the press point.
 *
 * Only CSS custom properties and one class are written; React-owned text and attributes are never touched.
 * One delegated, passive listener per event, writes batched in a single requestAnimationFrame.
 * Off entirely under prefers-reduced-motion and on lean devices (html.pivot-lean, <= 2 cores).
 */

export const FX_TARGETS = ".choice-btn, .primary-btn, .ghost-btn, .draft-card";
export const TILT_HOST = ".intro-hero.home-screen";
export const TILT_TARGET = ".home-mark";
export const MAX_TILT_DEG = 9;

export type Box = { left: number; top: number; width: number; height: number };

/** Pointer position inside a box, normalised to -1..1 on each axis and clamped (centre = 0,0). */
export function normalisedOffset(box: Box, x: number, y: number): { nx: number; ny: number } {
  if (!(box.width > 0) || !(box.height > 0)) return { nx: 0, ny: 0 };
  const clamp = (v: number) => (v < -1 ? -1 : v > 1 ? 1 : v);
  const nx = clamp(((x - box.left) / box.width) * 2 - 1);
  const ny = clamp(((y - box.top) / box.height) * 2 - 1);
  return { nx: Object.is(nx, -0) ? 0 : nx, ny: Object.is(ny, -0) ? 0 : ny };
}

/** Tilt angles for the hero logo: the top edge leans toward the pointer (rotateX), the side follows it (rotateY). */
export function tiltFor(nx: number, ny: number, max = MAX_TILT_DEG): { rx: number; ry: number } {
  const r = (v: number) => Math.round(v * 100) / 100 || 0;
  return { rx: r(-ny * max), ry: r(nx * max) };
}

/** Pointer position inside an element in px, for the spotlight and ripple origin. */
export function localPoint(box: Box, x: number, y: number): { px: number; py: number } {
  const px = Math.min(Math.max(x - box.left, 0), Math.max(box.width, 0));
  const py = Math.min(Math.max(y - box.top, 0), Math.max(box.height, 0));
  return { px: Math.round(px), py: Math.round(py) };
}

type MediaLike = { matchMedia(q: string): { matches: boolean } };

/** Motion is allowed unless the visitor asked for less motion. */
export function motionAllowed(win: MediaLike): boolean {
  return !win.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Hover effects only where a hovering, precise pointer exists (not on phones). */
export function finePointer(win: MediaLike): boolean {
  return win.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

let armed = false;

/** Installs the listeners once. Returns a disposer (used by tests and hot reload). */
export function armMotion(win: Window = window): () => void {
  if (armed || typeof win.matchMedia !== "function") return () => {};
  armed = true;
  const doc = win.document;
  const root = doc.documentElement;
  const reduceQuery = win.matchMedia("(prefers-reduced-motion: reduce)");
  const fineQuery = win.matchMedia("(hover: hover) and (pointer: fine)");
  const lean = () => root.classList.contains("pivot-lean");
  const live = () => !reduceQuery.matches && !lean();
  root.classList.add("pivot-fx");

  let frame = 0;
  let queued: (() => void)[] = [];
  const schedule = (job: () => void) => {
    queued.push(job);
    if (!frame) {
      frame = win.requestAnimationFrame(() => {
        frame = 0;
        const jobs = queued;
        queued = [];
        for (const j of jobs) j();
      });
    }
  };

  let hot: HTMLElement | null = null;
  let tiltEl: HTMLElement | null = null;

  const resetTilt = () => {
    if (!tiltEl) return;
    const el = tiltEl;
    tiltEl = null;
    schedule(() => {
      el.style.removeProperty("--fx-rx");
      el.style.removeProperty("--fx-ry");
      el.classList.remove("fx-tilting");
    });
  };

  const onMove = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
    if (!live() || !fineQuery.matches) return;
    const target = event.target instanceof Element ? event.target : null;
    const btn = target?.closest<HTMLElement>(FX_TARGETS) ?? null;
    if (hot && hot !== btn) {
      const prev = hot;
      schedule(() => prev.classList.remove("fx-hot"));
    }
    hot = btn && !(btn as HTMLButtonElement).disabled ? btn : null;
    const { clientX: x, clientY: y } = event;
    if (hot) {
      const el = hot;
      schedule(() => {
        const { px, py } = localPoint(el.getBoundingClientRect(), x, y);
        el.style.setProperty("--fx-mx", `${px}px`);
        el.style.setProperty("--fx-my", `${py}px`);
        el.classList.add("fx-hot");
      });
    }
    const host = target?.closest<HTMLElement>(TILT_HOST) ?? null;
    const mark = host?.querySelector<HTMLElement>(TILT_TARGET) ?? null;
    if (!mark) return resetTilt();
    tiltEl = mark;
    schedule(() => {
      const { nx, ny } = normalisedOffset(host!.getBoundingClientRect(), x, y);
      const { rx, ry } = tiltFor(nx, ny);
      mark.style.setProperty("--fx-rx", `${rx}deg`);
      mark.style.setProperty("--fx-ry", `${ry}deg`);
      mark.classList.add("fx-tilting");
    });
  };

  const onOut = (event: PointerEvent) => {
    // Leaving the window: relatedTarget is null. Moving between elements is handled by onMove.
    if (event.relatedTarget === null) onLeave();
  };

  const onLeave = () => {
    if (hot) {
      const prev = hot;
      hot = null;
      schedule(() => prev.classList.remove("fx-hot"));
    }
    resetTilt();
  };

  const onDown = (event: PointerEvent) => {
    if (!live() || event.button > 0) return;
    const target = event.target instanceof Element ? event.target : null;
    const btn = target?.closest<HTMLElement>(FX_TARGETS);
    if (!btn || (btn as HTMLButtonElement).disabled) return;
    const { clientX: x, clientY: y } = event;
    schedule(() => {
      const { px, py } = localPoint(btn.getBoundingClientRect(), x, y);
      btn.style.setProperty("--fx-px", `${px}px`);
      btn.style.setProperty("--fx-py", `${py}px`);
      // Restart the ripple: drop the class, force one style flush on this element only, add it back.
      btn.classList.remove("fx-press");
      void btn.offsetWidth;
      btn.classList.add("fx-press");
    });
  };

  const onAnimEnd = (event: AnimationEvent) => {
    if (event.animationName === "fxRipple" && event.target instanceof HTMLElement) {
      event.target.classList.remove("fx-press");
    }
  };

  const opts = { passive: true } as const;
  doc.addEventListener("pointermove", onMove, opts);
  doc.addEventListener("pointerdown", onDown, opts);
  doc.addEventListener("pointerout", onOut, opts);
  win.addEventListener("blur", onLeave);
  doc.addEventListener("animationend", onAnimEnd, opts);

  return () => {
    doc.removeEventListener("pointermove", onMove);
    doc.removeEventListener("pointerdown", onDown);
    doc.removeEventListener("pointerout", onOut);
    win.removeEventListener("blur", onLeave);
    doc.removeEventListener("animationend", onAnimEnd);
    if (frame) win.cancelAnimationFrame(frame);
    root.classList.remove("pivot-fx");
    armed = false;
  };
}
