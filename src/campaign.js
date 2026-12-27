// The adventure: chapter by chapter, everyone plays one hero, learns their moves, and opens the next part of the valley
// with quests: things to gather and monsters to beat in each new place. Rules only, no drawing.
import { PLACES } from './atlas.js';
import { ISLE } from './island.js';
import { createTask } from './quests.js';
import { NOVA } from './sim.js';

const KEY = 'perimeter-campaign';

const [BLINX, SLEDGE, RANG, MUDDLETOP] = [0, 1, 2, 3];

/**
 * hero: whom everyone plays, or null for a free choice. opens: the sections that are new. start: where it begins.
 * signs: what is new, for the chapter card. picture: from pictures/. lessons: see LESSONS.
 * tasks: [number of the villager, biome, what to gather or null for monsters, how many], one after the other. All of them are in quests.js too, which says what they unlock.
 * turn: before the task with the number `at`, a film from scenes.js, and more of the map opens.
 */
export const CHAPTERS = [
  {
    hero: MUDDLETOP, opens: ['hills', 'forest'], signs: '🌼 🌳', picture: 'nova',
    start: { x: ISLE.x - 6, z: ISLE.z - 15, yaw: -0.2 }, lessons: ['walk', 'hop', 'nova', 'magic'], practice: { x: ISLE.x - 4, z: ISLE.z - 27, yaw: Math.PI, calm: true },
    tasks: [[4, 'meadow', 'apple', 3], [14, 'forest', 'mushroom', 3], [16, 'forest', null, 2], [15, 'shrooms', 'snail', 3], [14, 'shrooms', null, 2]],
    turn: { at: 3, film: 'trunk', opens: ['shrooms'] },
  },
  {
    hero: RANG, opens: ['town', 'snow'], signs: '🏰 ❄️', picture: 'walk',
    start: { x: 0, z: 10, yaw: 0 }, lessons: ['roll', 'sling', 'bomb'],
    tasks: [[25, 'snow', 'herb', 3], [23, 'snow', null, 2], [32, 'icecave', 'egg', 3], [23, 'icecave', null, 2]],
    turn: { at: 2, film: 'halls', opens: ['icecave'] },
  },
  {
    hero: BLINX, opens: ['crystal'], signs: '💎', picture: 'blaze',
    start: { x: PLACES.colony.x, z: PLACES.colony.z + 4.4, yaw: 0, under: true }, lessons: ['jump', 'sword', 'dash'],
    tasks: [[12, 'crystal', 'ring', 3], [10, 'crystal', null, 2], [10, 'desert', null, 2], [24, 'desert', 'jar', 3]],
    turn: { at: 2, film: 'dunes', opens: ['desert'] },
  },
  {
    hero: SLEDGE, opens: ['volcano'], signs: '🌋', picture: 'storm',
    start: { x: 7, z: 6, yaw: -1.2 }, lessons: ['hammer', 'storm', 'fly', 'skystorm'],
    tasks: [[28, 'volcano', 'ember', 3], [5, 'volcano', null, 2], [31, 'magma', 'key', 3], [22, 'magma', null, 3]],
    turn: { at: 2, film: 'depths', opens: ['magma'] },
  },
  {
    // The owls send everyone around the whole valley once more.
    hero: null, opens: ['sky'], signs: '🌪️ 🎈 🏝️', picture: 'swap', start: null, lessons: [],
    tasks: [[17, 'meadow', 'sunflower', 3], [18, 'snow', 'star', 3], [19, 'volcano', 'book', 3]],
  },
];
export const BADGES = ['🌳', '🏰', '🏜️', '🌋', '🏝️'];

/** button: which one to press, or the stick. sign: what it does. flying: only counts in the air. charge: how far the dome is loaded, until it goes off. need: how often, or for how many metres or seconds. */
export const LESSONS = {
  walk: { button: 'stick', sign: '🚶', need: 9, dots: 3 },
  roll: { button: 'jump', sign: '🌀', need: 2, on: 'roll' },
  hop: { button: 'jump', sign: '🐇', need: 2, on: 'hop' },
  jump: { button: 'jump', twice: true, sign: '⬆️', need: 2, on: 'airjump' },
  fly: { button: 'jump', twice: true, sign: '🦉', need: 1, on: 'airjump' },
  magic: { button: 'attack', sign: '✨', need: 3, on: 'hit' },
  sling: { button: 'attack', sign: '🎯', need: 3, on: 'shoot' },
  sword: { button: 'attack', sign: '⚔️', need: 3, on: 'swing' },
  hammer: { button: 'attack', sign: '🔨', need: 3, on: 'swing' },
  nova: { button: 'block', hold: true, charge: true, sign: '🛡️ 💥', need: NOVA.hold, dots: 3, on: 'nova' },
  storm: { button: 'block', sign: '⚡', need: 2, on: 'storm' },
  skystorm: { button: 'block', flying: true, sign: '🦉 ⚡', need: 1, on: 'storm' },
  bomb: { button: 'block', sign: '💣', need: 2, on: 'throw' },
  dash: { button: 'block', sign: '💨 🔥', need: 2, on: 'blaze' },
};

/** The lessons of one player: { names, at: which one, done: how much of it }. */
export const createLessons = (names) => ({ names, at: 0, done: 0 });
export const lessonOf = (lessons) => LESSONS[lessons.names[lessons.at]] ?? null;

/** Counts what a hero did in this step. Returns true when a lesson is finished. */
export function learn(lessons, f, events, dt) {
  const lesson = lessonOf(lessons);
  if (!lesson) return false;
  if (lesson.charge) lessons.done = events.some((e) => e.type === lesson.on && e.fighter === f) ? lesson.need : Math.min(f.charge, lesson.need * 0.99);
  else if (lesson.on) lessons.done += events.filter((e) => e.type === lesson.on && (lesson.on === 'hit' ? e.by : e.fighter) === f && (!lesson.flying || e.high)).length;
  else lessons.done += f.grounded ? Math.abs(f.speed) * dt : 0;
  if (lessons.done < lesson.need) return false;
  lessons.at++;
  lessons.done = 0;
  return true;
}

/** Everything that is open at one point of the adventure. Without a step: at the end of the chapter. Null when that is all there is. */
export const openIn = (chapter, step = Infinity) => (chapter === CHAPTERS.length - 1 ? null
  : CHAPTERS.slice(0, chapter + 1).flatMap(({ opens, turn }, i) => (i < chapter || step >= turn.at ? [...opens, ...turn.opens] : opens)));

/** The film that comes before this task, or undefined. */
export const filmBefore = ({ chapter, step }) => (CHAPTERS[chapter].turn?.at === step ? CHAPTERS[chapter].turn.film : undefined);

/** The quest of a chapter that comes now. */
export const taskOf = ({ chapter, step }) => createTask(...CHAPTERS[chapter].tasks[step]);

/** After a quest was paid: the next quest, or the next chapter. Returns 'task', 'chapter', or 'end' when that was the last one of all. */
export function advance(progress) {
  const last = progress.step === CHAPTERS[progress.chapter].tasks.length - 1;
  if (last && progress.chapter === CHAPTERS.length - 1) return 'end';
  if (last) Object.assign(progress, { chapter: progress.chapter + 1, step: 0 });
  else progress.step++;
  return last ? 'chapter' : 'task';
}

/** { chapter, step, done: finished at least once }, as saved on this device. */
export function loadProgress() {
  try {
    const { chapter, step, done } = JSON.parse(localStorage.getItem(KEY));
    if (CHAPTERS[chapter] && step >= 0 && step < CHAPTERS[chapter].tasks.length) return { chapter, step, done: done === true };
  } catch {
    // Nothing saved, or not allowed to look: start at the beginning.
  }
  return { chapter: 0, step: 0, done: false };
}

export function saveProgress(progress) {
  try {
    localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    // Not allowed here. The adventure starts over next time.
  }
}
