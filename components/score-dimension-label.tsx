import { SCORE_EMOJI, SCORE_LABELS } from "@/lib/constants";
import type { ScoreDimension } from "@/lib/types";

export function ScoreDimensionLabel({ dimension }: { dimension: ScoreDimension }) {
  return (
    <>
      {SCORE_EMOJI[dimension]} {SCORE_LABELS[dimension]}
    </>
  );
}
