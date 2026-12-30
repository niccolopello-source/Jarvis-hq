/**
 * Practical wiring examples for the new components.
 * Copy the relevant parts into PivotApp.tsx or the career end / setup screens.
 */
import { CareerEndRating } from "@/components/pivot/ui/CareerEndRating";
import { CareerCardEnhanced } from "@/components/pivot/ui/CareerCardEnhanced";
import { JerseyNumber } from "@/components/pivot/ui/JerseyNumber";
import { uniqueCardNarrative } from "./card-narrative";
import { prepareCardReveal } from "./card-reveal";

// Example: at career end
export function ExampleCareerEnd({
  careerId,
  difficulty,
  nationality,
  role,
}: {
  careerId: string;
  difficulty: string;
  nationality: string;
  role: string;
}) {
  return (
    <CareerEndRating
      careerId={careerId}
      difficulty={difficulty}
      nationality={nationality}
      role={role}
    />
  );
}

// Example: final card
export function ExampleFinalCard(card: any) {
  const { narrative, hasAward } = prepareCardReveal(card);
  return (
    <CareerCardEnhanced
      name={card.playerName}
      role={card.role}
      years={`${card.ageStart}–${card.ageEnd}`}
      classification={card.legacyTier}
      number={card.number}
      narrative={narrative}
      hasAward={hasAward}
    />
  );
}

// Example: setup number
export function ExampleSetupNumber({ n }: { n: number }) {
  return <JerseyNumber n={n} />;
}
