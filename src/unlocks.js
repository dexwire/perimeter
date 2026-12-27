// What the quests have unlocked on this device, for all players together. Unlocked things still have to be bought. No drawing.
import { COLORS, PARTS } from './builds.js';
import { ITEMS } from './cosmetics.js';
import { BIOME_SIGNS, QUESTS, signOf } from './quests.js';

const KEY = 'perimeter-unlocked';
const FOLK = { kobold: '🐉', owl: '🦉', goblin: '👺', gnome: '🧙', dark: '🧔' };

function load() {
  try {
    const ids = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(ids) ? ids : [];
  } catch {
    return []; // nothing saved, or not allowed to look
  }
}
const open = new Set(load());

export const isUnlocked = (id) => open.has(id);

/** Unlocks what a quest gives. Returns what is new. */
export function unlock({ gives }) {
  const fresh = gives.filter((id) => !open.has(id));
  fresh.forEach((id) => open.add(id));
  try {
    localStorage.setItem(KEY, JSON.stringify([...open]));
  } catch {
    // Not allowed here. It lasts until the page closes.
  }
  return fresh;
}

/** A thing as a picture, in HTML: its emoji, or a dab of colour. */
export function pictureOf(id) {
  const [part, at] = id.split(':');
  if (at === undefined) return ITEMS.find((i) => i.id === id).icon;
  if (part === 'color') return `<i class="dab" style="background:${COLORS[at]}"></i>`;
  return PARTS.find((p) => p.part === part).choices[at];
}

/** Which quest unlocks something, in emoji: who has it, where it leads, and what is wanted there. villagers: see land.js. */
export function hintOf(id, villagers) {
  const quest = QUESTS.find((q) => q.gives.includes(id));
  return `${FOLK[villagers[quest.giver].clan ?? villagers[quest.giver].folk]} ${BIOME_SIGNS[quest.biome]} ${signOf(quest)}`;
}
