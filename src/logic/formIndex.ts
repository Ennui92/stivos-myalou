// The weekly Form Index: fixed benchmark tasks, normalized to 0-100.
// A trend tracker in the spirit of digital self-checks (not a diagnosis).

function clamp(x: number): number {
  return Math.max(0, Math.min(100, x));
}

export function formIndexFrom(parts: {
  reactionMs: number;
  ufovMs: number;
  recallCorrect: number; // of 5
  trailSec: number;
  trailErrors: number;
}): number {
  const reaction = clamp((900 - parts.reactionMs) / 6.5);
  const ufov = clamp((1000 - parts.ufovMs) / 8.5);
  const recall = clamp((parts.recallCorrect / 5) * 100);
  const trail = clamp(100 - Math.max(0, parts.trailSec - 12) * 2.2 - parts.trailErrors * 5);
  return Math.round(0.3 * reaction + 0.3 * ufov + 0.25 * recall + 0.15 * trail);
}
