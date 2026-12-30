// The two looks of the game: the plain one, and the detailed one of the Dungeon game with worked-out surfaces, leaves and glow. Players choose on the menu.
// Everything is built for one of them while the page loads, so a new choice needs a new start. No drawing.
const KEY = 'perimeter-graphics';

function load() {
  try {
    return localStorage.getItem(KEY) === 'detailed';
  } catch {
    return false; // nothing saved, or not allowed to look
  }
}
export const DETAILED = load();

/** Keeps the choice on this device. Returns false where that is not allowed. */
export function chooseLook(detailed) {
  try {
    localStorage.setItem(KEY, detailed ? 'detailed' : 'plain');
    return true;
  } catch {
    return false;
  }
}
