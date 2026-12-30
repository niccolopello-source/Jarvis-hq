/**
 * Lightweight stub for award particles on Career Cards.
 * Currently a no-op that can be extended with a small canvas or CSS particle system.
 * Only intended for major awards and respects reduced-motion.
 */
import { prefersReducedMotion } from "./reduced-motion";

export function maybeStartAwardParticles(
  el: HTMLElement | null,
  hasAward: boolean,
) {
  if (!el || !hasAward || prefersReducedMotion()) return () => {};

  // Future: spawn a small number of red particles (Torino red) that fade quickly.
  // For now this is a placeholder so the call site can be wired without cost.
  el.classList.add("award-particles-ready");
  return () => {
    el.classList.remove("award-particles-ready");
  };
}
