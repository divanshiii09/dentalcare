/**
 * The banned-words lists (CLAUDE.md → Content & compliance; report §1, §6). Shared by
 * scripts/check-banned-words.mjs and the Playwright tests.
 */

/** Exactly the pre-commit grep in CLAUDE.md (case-insensitive, word boundaries). */
export const CLAUDE_GREP =
  /\b(best|no\.? ?1|top-rated|leading|painless|pain-free|guarantee[ds]?|100 ?%|world-class|state-of-the-art|gold standard|makeover|free (consultation|check-?up)|% off|discount|offer)\b/i;

/** Other claims from the banned list that have no innocent use on this site. */
export const ALSO_BANNED = /\b(unmatched|most trusted|success rates?|assured results?|smile transformations?|celebrity dentists?|no\.? ?one clinic)\b/i;

/**
 * Words that are fine in some sentences and banned in others ("first visit" vs "first clinic in the city",
 * "hospital" only under DCI 8.10, "specialist"/"consultant" only with a matching MDS).
 * Reported as warnings on the built pages for a human to read; never fail the check.
 */
export const REVIEW = /\b(advanced|top|first|hospital|specialists?|consultants?|free)\b/i;

export function findBanned(text) {
  const m = text.match(CLAUDE_GREP) ?? text.match(ALSO_BANNED);
  return m ? m[0] : null;
}
