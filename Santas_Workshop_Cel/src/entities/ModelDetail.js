/** The crewed towers are the regular ones. Add ?towers=old to the address for the v1.3 originals. */
const query = new URLSearchParams(typeof window === 'undefined' ? '' : window.location.search);
export const NEW_TOWERS = query.get('towers') !== 'old';

/** Fast mode (Chromebooks) swaps the heaviest models for versions with fewer sides and fewer moving parts. */
let fast = false;
export const usingFastModels = () => fast;

/** Returns true when the setting actually changed. */
export function setFastModels(on) {
  const changed = fast !== on;
  fast = on;
  return changed;
}
