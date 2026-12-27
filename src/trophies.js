// The trophies in the castle: one for finishing the adventure, one for each hero who then went through all of it as the only
// hero of the first player, and one for every quest in the valley.
// Kept on this device, for all players together. No drawing: see trophyhall.js.
import { QUESTS } from './quests.js';
import { isUnlocked } from './unlocks.js';

const KEY = 'perimeter-trophies';
// Numbers of the trophies for all quests and for the adventure. 0 to 3 are the heroes.
export const GRAND = 4, FINISH = 5;

function load() {
  try {
    const kept = JSON.parse(localStorage.getItem(KEY));
    // At first, whoever finished the adventure with everyone together got the statue of Muddletop for it.
    if (Array.isArray(kept)) return kept.length ? [FINISH, ...kept.filter((i) => i >= 0 && i < 3)] : [];
    return Array.isArray(kept?.won) ? kept.won.filter((i) => (i >= 0 && i < GRAND) || i === FINISH) : [];
  } catch {
    return []; // nothing saved, or not allowed to look
  }
}
const won = new Set(load());

/** After the adventure. trophy: FINISH, or the hero it was played as. */
export function award(trophy) {
  won.add(trophy);
  try {
    localStorage.setItem(KEY, JSON.stringify({ won: [...won] }));
  } catch {
    // Not allowed here. It lasts until the page closes.
  }
}

/** How many different quests have been done. Each one unlocks something, so doing them all also unlocks everything. */
export const questsDone = () => QUESTS.filter(({ gives }) => gives.every(isUnlocked)).length;

export const isWon = (trophy) => (trophy === GRAND ? questsDone() === QUESTS.length : won.has(trophy));

/** What is written over a trophy, in emoji: what it is for, or how far it still is. heart: of its hero. */
export function wordsFor(trophy, heart) {
  if (trophy === GRAND) return isWon(GRAND) ? '🏆 📜 💯' : `📜 ${questsDone()} / ${QUESTS.length}`;
  if (trophy === FINISH) return isWon(FINISH) ? '🏆 🗺️ 🏁' : '🔒 🗺️ 🏁';
  return isWon(trophy) ? `🏆 ${heart}` : `🔒 🗺️ ${heart}`;
}
