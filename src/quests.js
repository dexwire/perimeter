// Quests: some villagers ask for a few monsters in one biome, or for things to be gathered there, and pay in gold.
// Rules only, no drawing.
// Everyone works on the same quests, and everyone gets the full pay.

import { KINDS } from './caves.js';
import { ISLE, WHIRL, reachOf } from './island.js';
import { biomes } from './land.js';
import { trailsOf } from './trail.js';

export const BIOME_SIGNS = { forest: '🌳', snow: '❄️', desert: '🏜️', volcano: '🌋', crystal: '💎', shrooms: '🍄', icecave: '🧊', magma: '♨️', meadow: '🌼' };
const BELOW = new Set(KINDS); // biomes under the ground
const COUNT_SIGNS = ['0️⃣', '1️⃣', '2️⃣', '3️⃣', '4️⃣'];
const PAY = { forest: 10, shrooms: 13, snow: 15, desert: 17, icecave: 19, crystal: 20, volcano: 25, magma: 27 }; // gold per monster
export const THINGS = { mushroom: '🍄', herb: '🌿', ember: '🔥', ring: '💍', sunflower: '🌻', star: '⭐', book: '📘', blossom: '🌺', snail: '🐌', fish: '🐟', jar: '🏺', egg: '🥚', butterfly: '🦋', key: '🔑', lizard: '🦎', apple: '🍎', honey: '🍯' };
const THING_PAY = { mushroom: 5, herb: 7, ember: 11, ring: 9, sunflower: 5, star: 9, book: 10, blossom: 8, snail: 8, fish: 10, jar: 9, egg: 11, butterfly: 7, key: 13, lizard: 12, apple: 5, honey: 6 }; // gold each
const GRAB = 1.6; // metres from which a hero picks something up
const REST = 12; // seconds until someone has a new quest

// [number of the villager in land.js, biome, what to gather there or null for a monster hunt, what it unlocks, 'edge' if one of the things lies far out].
// Everything in the shops and at the mirror is unlocked by one of these: an item by its id, see cosmetics.js, and a part of a character by its name, see builds.js.
export const QUESTS = [
  // Hills
  [4, 'meadow', 'apple', ['cowboy']], [7, 'meadow', 'honey', ['flowers', 'color:3']], [17, 'meadow', 'sunflower', ['creature:1', 'daisies']], [30, 'meadow', 'apple', ['bow', 'bunny']],
  // Forest, and below it
  [0, 'forest', null, ['color:4', 'leaves']], [14, 'forest', 'mushroom', ['size:0'], 'edge'], [16, 'forest', null, ['weapon:3', 'glasses']], [8, 'forest', 'butterfly', ['party', 'color:8'], 'edge'],
  [14, 'shrooms', null, ['special:3', 'wizard']], [15, 'shrooms', 'snail', ['creature:3']], [26, 'shrooms', 'mushroom', ['chef']], [34, 'shrooms', 'butterfly', ['hearts', 'heartglasses']],
  // Snow, and below it
  [2, 'snow', null, ['viking']], [25, 'snow', 'herb', ['size:1', 'scarf'], 'edge'], [23, 'snow', null, ['size:3', 'santa']], [18, 'snow', 'star', ['stars', 'starglasses'], 'edge'],
  [23, 'icecave', null, ['size:4', 'medal']], [25, 'icecave', 'fish', ['color:6', 'tie']], [32, 'icecave', 'egg', ['color:9', 'snow']], [27, 'icecave', null, ['color:5', 'bell']],
  // Desert, and below it
  [22, 'desert', null, ['crown']], [24, 'desert', 'jar', ['pirate', 'shades'], 'edge'], [10, 'desert', null, ['creature:0', 'color:2']], [24, 'desert', 'blossom', ['lei'], 'edge'],
  [10, 'crystal', null, ['weapon:0']], [12, 'crystal', 'ring', ['color:7']], [13, 'crystal', 'lizard', ['pumpkin']], [11, 'crystal', 'key', ['monocle']],
  // Volcano, and below it
  [5, 'volcano', null, ['special:0', 'flames']], [28, 'volcano', 'ember', ['color:1'], 'edge'], [19, 'volcano', 'book', ['special:1', 'bolts'], 'edge'], [11, 'volcano', null, ['weapon:1']],
  [22, 'magma', null, ['color:10', 'tophat']], [31, 'magma', 'key', ['patch']], [33, 'magma', 'lizard', ['rainbow']], [28, 'magma', null, ['notes']],
].map(([giver, biome, thing, gives, edge]) => ({ giver, biome, thing, gives, edge: edge === 'edge' }));

/**
 * One for each villager who has any. Those with several take turns, a new one each time.
 * state: open (ask for it), active, ready (go back for the gold), and then resting, or done in the adventure. giver: number of the villager.
 * thing: what to gather, or null for monsters. items: where the things still lie, [{ x, y, z }]. gives: what it unlocks.
 */
export function createQuests(random = Math.random) {
  return [...new Set(QUESTS.map((q) => q.giver))].map((giver) => {
    const turns = QUESTS.filter((q) => q.giver === giver);
    return renew({ turns, turn: -1, rest: 0 }, random);
  });
}

/** A quest of the adventure: it is asked for only once, and the arrow leads to whoever has it. */
export function createTask(giver, biome, thing, need) {
  const quest = QUESTS.find((q) => q.giver === giver && q.biome === biome && q.thing === thing);
  return { ...quest, rest: 0, state: 'open', need, done: 0, items: null, once: true };
}

function renew(quest, random) {
  const turn = (quest.turn + 1) % quest.turns.length, now = quest.turns[turn];
  return Object.assign(quest, now, { turn, state: 'open', need: (now.thing ? 2 : 1) + Math.floor(random() * 3), done: 0, items: null });
}

/** Counts the monsters that fell in this step. Returns the quests that became ready. */
export function stepQuests(quests, events, dt, random = Math.random) {
  const ready = [];
  for (const quest of quests) {
    if (quest.state === 'resting') {
      quest.rest -= dt;
      if (quest.rest <= 0) renew(quest, random);
    }
    for (const event of events) {
      if (quest.state !== 'active' || quest.thing || event.type !== 'down' || event.fighter.biome !== quest.biome) continue;
      quest.done++;
      if (quest.done === quest.need) {
        quest.state = 'ready';
        ready.push(quest);
      }
    }
  }
  return ready;
}

const OUT = 145; // metres from the middle of the map: from here on it is the edge
// Every spot of a biome that a hero can walk to from the campfire there, found once for each land. edge: far out, and maybe far from the camp.
const known = new WeakMap();
function spotsOf(biome, land) {
  if (!known.has(land)) known.set(land, {});
  const spots = known.get(land);
  if (spots[biome]) return spots[biome];
  const under = BELOW.has(biome);
  const start = campOf(biome, land);
  const height = (x, z) => land.height(x, z, under);
  const wide = biome === 'meadow' ? 38 : 60;
  const free = (x, z) => {
    const y = height(x, z);
    if (Math.hypot(x, z) > land.radius - 4 || (Math.hypot(x - start.x, z - start.z) > wide && (under || biome === 'meadow' || biomes(x, z)[biome] < 0.5))
      || land.caves?.mouths.some((m) => Math.hypot(x - m.x, z - m.z) < 7) // not on the rocks over a cave opening
      || Math.hypot(x - WHIRL.x, z - WHIRL.z) < 8 || // nobody should be blown away while picking a flower
      land.under(x, y, z) !== under || land.lava(x, y, z)) return false;
    return [0.7, 1.4].every((up) => !land.solid(x, y + up, z, 0.6));
  };
  const queue = [];
  // The campfire itself is in the way, so set off from around it.
  for (const [dx, dz] of [[3, 0], [-3, 0], [0, 3], [0, -3]]) queue.push([Math.round(start.x) + dx, Math.round(start.z) + dz]);
  const seen = new Set(queue.map(String));
  const found = [];
  for (const [x, z] of queue) { // grows while it runs
    if (!free(x, z)) continue;
    const share = under ? land.caves.shares(x, z)[biome] : biomes(x, z)[biome];
    const y = height(x, z);
    const cool = [[2.5, 0], [-2.5, 0], [0, 2.5], [0, -2.5]].every(([dx, dz]) => !land.lava(x + dx, height(x + dx, z + dz), z + dz));
    const crater = !under && land.pools?.length && Math.hypot(land.pools[0].x - x, land.pools[0].z - z) < land.pools[0].r + 9; // easy to get into, hard to get out of
    if (share > 0.7 && cool && !crater && (under || trailsOf(land).far({ x, z }, start) < Infinity) && !land.safe(x, y, z, 2) && land.monsters.every((m) => Math.hypot(m.x - x, m.z - z) > 4)) found.push({ x, y, z, edge: !under && Math.hypot(x, z) > OUT, near: Math.hypot(x - start.x, z - start.z) <= wide });
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const next = [x + dx, z + dz];
      if (seen.has(String(next)) || Math.abs(height(...next) - y) > 0.7) continue; // too steep
      seen.add(String(next));
      queue.push(next);
    }
  }
  return (spots[biome] = found);
}

/** Lays out what has to be gathered, and lets the heroes pick it up. Returns what they took: [{ x, y, z, quest }]. */
export function gather(quests, heroes, land, random = Math.random) {
  const taken = [];
  for (const quest of quests) {
    if (!quest.thing || quest.state !== 'active') continue;
    if (!quest.items) {
      quest.items = [];
      const { gates } = land;
      const spots = spotsOf(quest.biome, land).filter((s) => !gates || gates.isOpen(s.x, s.y, s.z));
      const near = spots.filter((s) => s.near), edge = spots.filter((s) => s.edge);
      for (let apart = 14; quest.items.length < quest.need; apart *= 0.93) {
        const from = quest.edge && !quest.items.length && edge.length ? edge : near;
        const { x, y, z } = from[Math.floor(random() * from.length)], spot = { x, y, z };
        if (quest.items.every((i) => Math.hypot(i.x - spot.x, i.z - spot.z) > apart)) quest.items.push(spot);
      }
    }
    quest.items = quest.items.filter((item) => {
      const finder = heroes.find((f) => f.down === 0 && Math.abs(f.y - item.y) < 2 && Math.hypot(f.x - item.x, f.z - item.z) < GRAB);
      if (!finder) return true;
      finder.quest = quest;
      taken.push({ ...item, quest });
      return false;
    });
    quest.done = quest.need - quest.items.length;
    if (quest.done === quest.need) quest.state = 'ready';
  }
  return taken;
}

/** The campfire closest to the first monster of a biome. The meadow has none, and its things lie in the open field. */
function campOf(biome, land) {
  const home = land.monsters.find((m) => m.biome === biome) ?? land.ways.whirl[0];
  const far = (c) => Math.hypot(c.x - home.x, c.z - home.z);
  return land.camps.slice(1).filter((c) => Boolean(c.under) === Boolean(home.under)).reduce((a, b) => (far(a) < far(b) ? a : b));
}

export const signOf = (quest) => (quest.thing ? THINGS[quest.thing] : '🗿');
export const payOf = (quest) => (quest.thing ? THING_PAY[quest.thing] : PAY[quest.biome]) * quest.need;

/** What happens when a hero talks to the giver: 'accept', 'pay' or null. */
export function talkTo(quest) {
  if (quest.state === 'open') {
    quest.state = 'active';
    return 'accept';
  }
  if (quest.state === 'ready') {
    quest.state = quest.once ? 'done' : 'resting';
    quest.rest = REST;
    return 'pay';
  }
  return null;
}

/** What the giver says, in emoji. prize: there is something to unlock. Null for the usual words. */
export function wordsOf(quest, prize = false) {
  const { state, biome, need, done } = quest;
  const what = signOf(quest);
  const place = BIOME_SIGNS[biome];
  if (state === 'open') return `${place} ${what} ${COUNT_SIGNS[need]} ${prize ? '🔓' : '💰'}`;
  if (state === 'active') return `👉 ${place} ${what} ${COUNT_SIGNS[need - done]}`;
  if (state === 'ready') return `${place} 🎉 😍 💰`;
  return null;
}

// Someone up in the gnomes' oak: first to the foot of the stairs, then from step to step.
function upstairs(hero, goal, land) {
  if (goal.y < land.height(goal.x, goal.z) + 2) return null;
  const { stairs } = land;
  const tree = land.havens.at(-1);
  const out = Math.hypot(hero.x - tree.x, hero.z - tree.z);
  const last = stairs.findIndex((s) => s.floor && s.y > goal.y - 0.6);
  if (Math.abs(stairs[last].y - hero.y) < 0.5 && out < stairs[last].floor - 0.7) return null; // there already
  const far = (s) => Math.hypot(s.x - hero.x, s.z - hero.z);
  let at = far(stairs[0]) < 1.4 ? 0 : -1, best = 1;
  for (let i = 1; i <= last; i++) {
    // The last step is as high as the floor, which is wide.
    if (far(stairs[i]) < (stairs[i].floor ? 2 : best) && Math.abs(stairs[i].y - hero.y) < 0.2) { best = far(stairs[i]); at = i; }
  }
  const floor = stairs.findIndex((s) => s.floor && Math.abs(s.y - hero.y) < 0.15 && out < s.floor - 0.7);
  if (at >= 0 && (floor < 0 || at > floor + 3)) {
    do at++; while (at < last && far(stairs[at]) < 0.9);
    return stairs[Math.min(at, last)];
  }

  // Round the trunk to where the next stairs begin
  const angleOf = (p) => Math.atan2(p.z - tree.z, p.x - tree.x);
  const on = (r, a) => ({ x: tree.x + Math.cos(a) * r, z: tree.z + Math.sin(a) * r });
  const foot = floor < 0 ? stairs[0] : stairs[floor + 3];
  const here = angleOf(hero);
  const left = Math.atan2(Math.sin(angleOf(foot) - here), Math.cos(angleOf(foot) - here)); // the short way
  const near = Math.abs(left) < 0.5;
  if (floor >= 0) return near ? (far(foot) < 0.8 ? stairs[floor + 4] : foot) : on(3.3, here + Math.sign(left) * 0.45);
  if (left > 0 && left < 1) return foot; // no steps on this side
  if (out > 8.6) return left > -0.25 && left <= 0 ? foot : on(10.5, here + Math.sign(left) * 0.45);
  // On the ground beneath: the lowest steps are in the way, so go out beside them.
  return left > -1.1 && left <= 0 ? on(5.5, here - 0.5) : on(11, here);
}

// Up in the oak with nothing left to do there: round the trunk to where the stairs arrive, and off the floor.
function downstairs(hero, land) {
  const { stairs } = land, tree = land.havens.at(-1);
  const out = Math.hypot(hero.x - tree.x, hero.z - tree.z);
  const floor = stairs.findIndex((s) => s.floor && Math.abs(s.y - hero.y) < 0.3 && out < s.floor + 0.3);
  if (floor < 0) return null;
  const angle = Math.atan2(stairs[floor - 1].z - tree.z, stairs[floor - 1].x - tree.x), here = Math.atan2(hero.z - tree.z, hero.x - tree.x);
  const left = Math.atan2(Math.sin(angle - here), Math.cos(angle - here));
  const [r, a] = Math.abs(left) < 0.3 ? [stairs[floor].floor + 3, angle] : [3.3, here + Math.sign(left) * 0.45];
  return { x: tree.x + Math.cos(a) * r, z: tree.z + Math.sin(a) * r };
}

// From the island to something on the ground: straight on, or if that lies right below, over the closest edge.
function overEdge(hero, goal) {
  const outside = (p, more) => Math.hypot(p.x - ISLE.x, p.z - ISLE.z) > reachOf(Math.atan2(p.z - ISLE.z, p.x - ISLE.x)) + more;
  if (hero.y < ISLE.top - 1 || outside(hero, 1) || outside(goal, 3)) return goal;
  const a = Math.atan2(hero.z - ISLE.z, hero.x - ISLE.x), r = reachOf(a) + 4;
  return { x: ISLE.x + Math.cos(a) * r, z: ISLE.z + Math.sin(a) * r };
}

// The way to a goal. via: where to walk now. beam: where the light stands, at the goal or at the cave opening before it.
function wayTo(hero, goal, land) {
  // Looked up only for the goal that is chosen in the end.
  const trail = (to) => () => trailsOf(land).next(hero, to);
  const { caves } = land, deep = land.under(goal.x, goal.y, goal.z);
  let below = land.under(hero.x, hero.y, hero.z);
  const joined = below && deep && caves.far(hero, goal) < Infinity;
  // In the open cutting in front of a cave it is only a walk to everywhere else.
  if (below && !joined && !caves.sample(hero.x, hero.z).roofed) below = false;
  const straight = Math.hypot(goal.x - hero.x, goal.z - hero.z);
  const up = land.aloft(hero.x, hero.y, hero.z), high = land.aloft(goal.x, goal.y, goal.z);
  if (high && !up) {
    // To the owls: out of the caves first, then to the whirlwind or the balloon, whichever is closer.
    const ends = [land.ways.whirl[0], land.ways.balloon[0]];
    const [ride] = ends.sort((a, b) => Math.hypot(a.x - hero.x, a.z - hero.z) - Math.hypot(b.x - hero.x, b.z - hero.z));
    return wayTo(hero, ride, land);
  }
  // From the island, straight on and over the edge
  if (up && !deep) return { via: high ? goal : overEdge(hero, goal), beam: goal, dist: straight };
  // From one cave to another that it is not joined to, the way leads outside.
  if (joined) return { via: caves.next(hero, goal), beam: goal, dist: straight };
  // Up in the oak, or on the way there
  if (!below && !deep && goal.y > hero.y - 1 && goal.y > land.height(goal.x, goal.z) + 2) {
    const [foot] = land.stairs;
    if (Math.hypot(goal.x - hero.x, goal.z - hero.z) > 16) return { via: trail(foot), beam: goal, dist: straight };
    const via = upstairs(hero, goal, land);
    if (via) return { via, beam: goal, dist: straight };
  }
  const off = below || goal.y > hero.y - 2 ? null : downstairs(hero, land);
  if (off) return { via: off, beam: goal, dist: straight };
  if (!below && !deep) return { via: trail(goal), beam: goal, dist: straight };
  const outer = below ? goal : hero, inner = below ? hero : goal;
  // From the hills, first to the front of the opening and not to its roof.
  const doors = caves.mouths.filter((m) => !land.gates || land.gates.isOpenOutside(m.x - m.dx * 4, m.z - m.dz * 4)).map((m) => ({ x: m.x - m.dx * 4.5, y: m.y, z: m.z - m.dz * 4.5 }));
  const total = (d) => Math.hypot(d.x - outer.x, d.z - outer.z) + caves.far(d, inner);
  const door = doors.reduce((a, b) => (total(b) < total(a) ? b : a));
  const close = Math.hypot(outer.x - door.x, outer.z - door.z) < 3;
  return { via: below ? caves.next(hero, door) : trail(door), beam: close && below ? goal : door, dist: total(door) };
}

/**
 * Where a hero should go now: the closest wanted monster or thing, or a villager who owes gold. Null without a quest.
 * In the adventure also the villager who has the next one.
 * hero.quest: the one they took up or gathered for last. It comes first until it is paid, so that the arrow doesn't
 * lead off to another quest halfway through.
 */
export function goalOf(quests, hero, fighters, land) {
  const villagers = fighters.filter((f) => f.kind === 'villager');
  let goal = null;
  let best = Infinity;
  const offer = (at, quest) => {
    const way = wayTo(hero, at, land);
    if (way.dist < best) {
      best = way.dist;
      goal = { x: at.x, y: at.y, z: at.z, ...way, quest };
    }
  };
  const going = quests.filter((q) => q.state === 'active' || q.state === 'ready' || (q.once && q.state === 'open'));
  for (const quest of going.includes(hero.quest) ? [hero.quest] : going) {
    if (quest.state === 'ready' || quest.state === 'open') offer(villagers[quest.giver], quest);
    if (quest.state !== 'active') continue;
    if (quest.thing) {
      quest.items?.forEach((item) => offer(item, quest));
      continue;
    }
    const wanted = fighters.filter((f) => f.kind === 'rock' && f.biome === quest.biome && f.down === 0);
    wanted.forEach((f) => offer(f, quest));
    // All of them are heaps right now. They only get up with nobody close, so wait at the campfire.
    if (!wanted.length) {
      const camp = campOf(quest.biome, land);
      offer({ x: camp.x, y: land.height(camp.x, camp.z, camp.under), z: camp.z }, quest);
    }
  }
  if (typeof goal?.via === 'function') goal.via = goal.via();
  return goal;
}

/** The same for a place: { x, y, z }. */
export function goalAt(hero, place, land) {
  const way = wayTo(hero, place, land);
  return { ...place, ...way, via: typeof way.via === 'function' ? way.via() : way.via };
}
