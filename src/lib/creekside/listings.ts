import type { StayKey } from "./booking-rules";

// Full House has two seasonal booking records and one shared editorial page.
export const listingIds: Record<StayKey, readonly [string, ...string[]]> = {
  "full-house": ["632958", "634226"],
  "suite-a": ["630972"],
  "suite-b": ["629965"],
};
