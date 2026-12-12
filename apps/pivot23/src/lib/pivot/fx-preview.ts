import type { Fx, PlayerState } from "./types";
import { isolateRng } from "./rng";

/**
 * Reads the Fx a choice would apply, then throws the read away.
 * Some choices draw a name or write the player (coach, national team). The copy and the RNG
 * stream are restored, so the click that follows still sees the same future. Display only.
 */
export function previewChoiceFx(player: PlayerState, read: (s: PlayerState) => Fx): Fx {
  try {
    return isolateRng(() => {
      const copy = structuredClone(player);
      const fx = read(copy);
      if (!fx || typeof fx !== "object") return { flavor: "" };
      return fx;
    });
  } catch {
    return { flavor: "" };
  }
}
