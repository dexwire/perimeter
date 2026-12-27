// The trophies in the castle: one for each hero who made it through the whole adventure, and one for every quest in the valley.
// Kept on this device, for all players together. No drawing: see trophyhall.js.
import { QUESTS } from './quests.js';
import { isUnlocked } from './unlocks.js';

const KEY = 'perimeter-trophies';
export const GRAND = 4; // number of the trophy for all quests. 0 to 3 are the heroes.

function load() {
  try {
    const heroes = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(heroes) ? heroes.filter((hero) => hero >= 0 && hero < GRAND) : [];
  } catch {
    return []; // nothing saved, or not allowed to look
  }
}
const heroes = new Set(load());

/** After the adventure, for whoever it was played with. */
export function award(hero) {
  heroes.add(hero);
  try {
    localStorage.setItem(KEY, JSON.stringify([...heroes]));
  } catch {
    // Not allowed here. It lasts until the page closes.
  }
}

/** How many different quests have been done. Each one unlocks something, so doing them all also unlocks everything. */
export const questsDone = () => QUESTS.filter(({ gives }) => gives.every(isUnlocked)).length;

export const isWon = (trophy) => (trophy === GRAND ? questsDone() === QUESTS.length : heroes.has(trophy));

/** What is written over a trophy, in emoji: what it is for, or how far it still is. heart: of its hero. */
export function wordsFor(trophy, heart) {
  if (trophy === GRAND) return isWon(GRAND) ? '🏆 📜 💯' : `📜 ${questsDone()} / ${QUESTS.length}`;
  return isWon(trophy) ? `🏆 ${heart}` : `🔒 🗺️ ${heart}`;
}
