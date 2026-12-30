/**
 * Enhanced career card shell.
 * Adds space for unique narrative summary and subtle award/particle hints
 * (CSS classes for future particle / motion-blur / emissive glow).
 *
 * Keeps the current Pivot 23 visual style; only refines.
 */
import type { ReactNode } from "react";
import { CareerCard } from "./CareerCard";
import { JerseyNumber } from "./JerseyNumber";

export function CareerCardEnhanced({
  name,
  role,
  years,
  classification,
  number,
  narrative,
  hasAward,
  children,
}: {
  name: string;
  role?: string;
  years?: string;
  classification?: string;
  number?: number;
  narrative?: string;
  hasAward?: boolean;
  children?: ReactNode;
}) {
  return (
    <div className={`career-card-enhanced ${hasAward ? "has-award" : ""}`}>
      <CareerCard name={name} role={role} years={years} classification={classification}>
        {number != null && <JerseyNumber n={number} />}
        {narrative && <p className="card-narrative">{narrative}</p>}
        {children}
      </CareerCard>
    </div>
  );
}
