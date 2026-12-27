// The little films of the adventure: what everyone does in them, second by second. Rules only, no drawing: see theater.js.
// The actors are real heroes in the real valley. The script holds their controllers, so they walk and fight like in the game.
import { createFighter, step, strikeStorm } from './sim.js';
import { PLACES } from './atlas.js';
import { ISLE, WHIRL } from './island.js';

const [BLINX, SLEDGE, RANG, MUDDLETOP] = [0, 1, 2, 3];
const SOUTH = Math.PI, NORTH = 0, WEST = Math.PI / 2, EAST = -Math.PI / 2;

// Scenes are written down around one spot: [x, z, ...] or [x, metres up, z] from there.
const { colony: COLONY, crystal: HALL, volcano: CONE, treehouse: OAK } = PLACES;
const from = (place) => ({ at: ([x, z, ...rest]) => [place.x + x, place.z + z, ...rest], see: ([x, up, z]) => [place.x + x, up, place.z + z] });
const home = from(COLONY), hall = from(HALL), isle = from(ISLE);
const oak = from(OAK), glow = from(PLACES.shrooms), ice = from(PLACES.icecave), sands = from(PLACES.desert), deep = from(PLACES.magma), whirl = from(WHIRL);
// Cave openings, see caves.js
const frost = from({ x: 22, z: -76 }), burrow = from({ x: 84, z: 8 }), vent = from({ x: 24, z: 70 });
/** On the side of the volcano that faces the town: metres down from the crater, metres to the left. */
const slope = (down, left) => [CONE.x - 0.484 * down - 0.875 * left, CONE.z - 0.875 * down + 0.484 * left];
const above = (down, up, left) => { const [x, z] = slope(down, left); return [x, up, z]; };

/**
 * where: what the heights in a scene are measured from: the 'hills', the floor of a 'cave' or the owls' 'isle'.
 * cast: name -> { hero, or rock: its biome, at: [x, z, yaw, metres up], hidden: until their first cue }
 * shots: [second it starts, { eye, to: where the camera moves, look: a name or a place, lookTo, fov, where }], places are [x, metres up, z].
 * cues: [second, name, what to do, ...]. See ACTS. Without a name: 'open' the new part of the map, 'shake', a 'sound', 'gold', or a 'boom'.
 * unlocked: everything is open until the cue 'open'.
 */
export const SCENES = {
  // A happy day in the town, until a stone giant drops in. The friends are blown away, and walls of light go up.
  opening: {
    length: 10, where: 'hills', unlocked: true,
    cast: {
      blinx: { hero: BLINX, at: [-2.9, 9.6, SOUTH - 0.4] }, sledge: { hero: SLEDGE, at: [-1.05, 8.6, SOUTH - 0.1] },
      rang: { hero: RANG, at: [0.95, 8.6, SOUTH + 0.1] }, muddletop: { hero: MUDDLETOP, at: [2.7, 9.6, SOUTH + 0.4] },
      giant: { rock: 'volcano', at: [0, 3.9, SOUTH, 16], hidden: true },
    },
    shots: [
      [0, { eye: [3.4, 1.1, 14.6], to: [0.6, 1.9, 17], look: [0, 1.1, 8.6], lookTo: [0, 1.5, 8], fov: 38 }],
      [4.1, { eye: [-6.6, 1.2, 11.6], to: [-5.6, 1, 12.6], look: [0, 1.9, 5.6], fov: 48 }],
      [5.7, { eye: [-2.4, 1.6, 27], to: [-2.6, 5.6, 33.5], look: [-0.5, 11, 12], lookTo: [0, 5.4, 14], fov: 58 }],
    ],
    cues: [
      [0.3, 'blinx', 'jump'], [0.5, 'muddletop', 'say', '🎉', 1.7], [0.8, 'rang', 'jump'], [1, 'sledge', 'jump'], [1.15, 'blinx', 'attack'], [1.4, 'muddletop', 'jump'], [1.45, 'blinx', 'attack'], [1.6, 'rang', 'say', '🎶', 1.1],
      [2, null, 'shake', 0.5], [2, null, 'sound', 'growl'], [2.4, 'sledge', 'say', '❓', 1.2],
      [2.35, 'giant', 'drop'], [3.35, null, 'shake', 1], [3.35, 'giant', 'slam'], [3.4, 'muddletop', 'say', '❗', 1],
      [3.5, 'blinx', 'face', 'giant'], [3.55, 'sledge', 'face', 'giant'], [3.6, 'rang', 'face', 'giant'], [3.65, 'muddletop', 'face', 'giant'],
      [4.2, 'giant', 'swing'], [4.4, 'muddletop', 'block', 0.55], [5, null, 'shake', 1],
      [5.02, 'blinx', 'fly', [52, 1, -16], 4.6, 17], [5.04, 'sledge', 'fly', [34, 3, 58], 4.6, 17], [5.06, 'rang', 'fly', [-9, 1, 6], 4.8, 19], [5.08, 'muddletop', 'fly', [-38, 0, 50], 3.9, 12],
      [6.9, null, 'open'], [6.9, null, 'sound', 'whirl'], [6.9, null, 'shake', 0.4],
    ],
  },
  // Muddletop comes down in the hills, all alone, and sets out to find the others.
  muddletop: {
    length: 8.5, where: 'hills',
    cast: { muddletop: { hero: MUDDLETOP, at: isle.at([-2, -32, SOUTH, 15]) } },
    shots: [
      [0, { eye: isle.see([-8.8, 0.8, -11.8]), to: isle.see([-8, 0.9, -12.8]), look: 'muddletop', fov: 50 }],
      [2.5, { eye: isle.see([-3.9, 1.3, -13.4]), to: isle.see([-4.5, 1.4, -13.8]), look: isle.see([-6, 1.15, -16.6]), fov: 46 }],
      [5.6, { eye: isle.see([-4.5, 2, -11.5]), to: isle.see([-4.7, 3.4, -11.5]), look: isle.see([-6.4, 0.9, -19]), lookTo: isle.see([-2, 3, -38]), fov: 55 }],
    ],
    cues: [
      [0, 'muddletop', 'fly', isle.see([-6, 0, -16.6]), 1.3, 3], [1.3, 'muddletop', 'fall'], [1.3, null, 'shake', 0.7], [1.3, null, 'sound', 'heroDown'],
      [2.8, 'muddletop', 'rise'], [2.9, 'muddletop', 'face', isle.at([-4, -14])], [3.2, 'muddletop', 'say', '🧡 💜 💛 ❓', 2.1],
      [5.5, 'muddletop', 'face', isle.at([-3, -42])], [5.8, 'muddletop', 'say', '🌳 ❗', 1.5], [6.7, 'muddletop', 'go', isle.at([-3.5, -29])], [7.3, 'muddletop', 'jump'],
    ],
  },
  // The wall around the town melts away, and there is Rang. The way to the snow is open.
  rang: {
    length: 9, where: 'hills',
    cast: { rang: { hero: RANG, at: [0.4, 11, NORTH + 0.6] }, muddletop: { hero: MUDDLETOP, at: [2, 50, NORTH] } },
    shots: [
      [0, { eye: [3.6, 1.7, 56.6], to: [2.8, 1.8, 51.5], look: [1, 1.6, 43], fov: 52 }],
      [2.7, { eye: [-3.4, 1.2, 14.2], to: [-3, 1.2, 15], look: [0.9, 1.45, 12.9], fov: 52 }],
      [5.7, { eye: [1.9, 2.1, 17], to: [2.4, 3.2, 18.6], look: [0.4, 1.5, 9], lookTo: [-0.6, 3.6, -8], fov: 52 }],
    ],
    cues: [
      [0.2, 'muddletop', 'say', '💛 ❓', 1], [0.8, null, 'open'], [0.8, null, 'sound', 'ready'], [1.2, 'muddletop', 'go', [1.2, 30]], [2.65, 'muddletop', 'put', [1.4, 22, NORTH]], [2.67, 'muddletop', 'go', [1.2, 14]],
      [2.9, 'rang', 'face', 'muddletop'], [3, 'rang', 'say', '❗', 0.8], [3.7, 'rang', 'go', [0.7, 12.4]], [4.3, 'muddletop', 'face', 'rang'],
      [4.2, 'rang', 'say', '💙', 1.3], [4.2, 'rang', 'face', 'muddletop'], [4.6, 'muddletop', 'jump'], [4.7, 'muddletop', 'say', '💛', 0.9], [4.8, 'rang', 'jump'],
      [5.6, 'rang', 'face', [-1, -40]], [5.8, 'muddletop', 'face', [-1, -40]], [6, 'rang', 'say', '❄️ ❗', 1.7], [6.8, 'rang', 'attack'], [7.2, 'rang', 'attack'], [7.6, 'rang', 'attack'],
    ],
  },
  // Below the ground, Blinx holds a monster off from the colony. The others come just in time to cheer. The crystal hall is open.
  blinx: {
    length: 9.5, where: 'cave',
    cast: {
      blinx: { hero: BLINX, at: home.at([-3.4, 3.3, EAST]) }, giant: { rock: 'crystal', at: home.at([2.2, 3.1, WEST]), hearts: 9 },
      rang: { hero: RANG, at: home.at([-9, 9.5, EAST]), hidden: true }, muddletop: { hero: MUDDLETOP, at: home.at([-10.2, 10.6, EAST]), hidden: true },
    },
    shots: [
      [0, { eye: home.see([0.2, 1.3, 8.8]), to: home.see([0.7, 1.2, 8.5]), look: home.see([0.4, 1.2, 3]), lookTo: home.see([3.8, 1.2, 3.2]), fov: 64 }],
      [4.4, { eye: home.see([-4.6, 1.3, -1]), to: home.see([-4.2, 1.4, -0.4]), look: home.see([-2.4, 1.15, 4.4]), fov: 50 }],
      [7.2, { eye: hall.see([-11.5, 2.2, 7]), to: hall.see([-9, 3.4, 4.5]), look: hall.see([0, 2.8, -2]), fov: 58 }],
    ],
    cues: [
      [0.1, null, 'open'], [0.1, 'giant', 'swing'], [0.2, 'blinx', 'say', '❗', 0.8], [0.9, null, 'shake', 0.7], [1.35, 'blinx', 'special'],
      [1.75, 'blinx', 'face', 'giant'], [2, 'blinx', 'attack'], [2.4, 'blinx', 'attack'], [2.8, 'blinx', 'attack'], [3.4, 'blinx', 'attack'], [3.8, 'blinx', 'attack'],
      [3.3, 'rang', 'go', home.at([-3.1, 5.1])], [3.4, 'muddletop', 'go', home.at([-1, 4.7])], [4.4, 'blinx', 'put', home.at([-2.6, 2.8, SOUTH])], [4.5, 'blinx', 'face', home.at([-2, 6])],
      [4.9, 'rang', 'face', 'blinx'], [4.9, 'muddletop', 'face', 'blinx'], [5, 'rang', 'say', '👏', 1.2], [5.2, 'muddletop', 'jump'], [5.6, 'rang', 'jump'], [5.6, 'blinx', 'jump'], [5.7, 'muddletop', 'jump'],
      [5.9, 'blinx', 'face', home.at([-4.2, -1])], [6.1, 'blinx', 'say', '💎 ❗', 1.1], [7.2, null, 'sound', 'ready'],
    ],
  },
  // The volcano wakes up. Sledge sails off, strikes the giant below with lightning, and lands among friends with a thunderclap.
  sledge: {
    length: 9.5, where: 'hills',
    cast: {
      sledge: { hero: SLEDGE, at: [...slope(-3, -1), -0.5, 14] }, giant: { rock: 'volcano', at: [...slope(20, 1), 0.4], hearts: 3 },
      blinx: { hero: BLINX, at: [4, 7.6, EAST] }, rang: { hero: RANG, at: [5.4, 12.6, EAST] }, muddletop: { hero: MUDDLETOP, at: [3.2, 10, EAST] },
    },
    shots: [
      [0, { eye: above(33, 7, -7), to: above(35, 7, -7), look: 'sledge', fov: 60 }],
      [3.5, { eye: [0.4, 1.7, 13.6], to: [1, 1.6, 13], look: [6.6, 2.4, 8.4], lookTo: [6, 1.2, 9], fov: 52 }],
      [7.3, { eye: [3.4, 3, 2.6], to: [2.4, 9.5, 0.6], look: [5.6, 1.5, 10], lookTo: [11, 9, 50], fov: 52 }],
    ],
    cues: [
      [0, 'sledge', 'glide', above(42, 6, -2), 3.6, 8], [0.3, null, 'boom', above(9, 5, -1)], [0.3, null, 'shake', 0.8], [0.9, null, 'boom', above(7, 8, 4)], [0.8, 'sledge', 'say', '😱', 0.9], [1.4, null, 'boom', above(11, 6, -5)], [1.4, null, 'shake', 0.6],
      [1.2, 'giant', 'swing'], [1.85, 'sledge', 'storm'], [1.85, null, 'shake', 1], [2.7, null, 'boom', above(7, 9, 0)],
      [3.45, 'sledge', 'put', [22, 4, 1.05]], [3.5, 'sledge', 'glide', [7.6, 0, 9.4], 1.5, 5], [3.7, 'blinx', 'say', '🦉 ❗', 1.1], [3.9, 'muddletop', 'jump'],
      [5.05, 'sledge', 'special'], [5.36, null, 'shake', 0.9], [5.9, 'sledge', 'face', 'rang'], [6, 'sledge', 'say', '💜', 1.1], [6, 'rang', 'jump'], [6.1, 'blinx', 'jump'], [6.2, 'muddletop', 'jump'],
      [7.2, null, 'open'], [7.2, null, 'sound', 'ready'], [7.2, 'sledge', 'face', [CONE.x, CONE.z]], [7.3, 'blinx', 'face', [CONE.x, CONE.z]], [7.4, 'rang', 'face', [CONE.x, CONE.z]], [7.5, 'muddletop', 'face', [CONE.x, CONE.z]], [7.5, 'sledge', 'say', '🌋 ❗', 1.6],
    ],
  },
  // In the middle of a chapter, the way below opens. First the gnomes' hollow oak.
  trunk: {
    length: 9, where: 'hills',
    cast: { muddletop: { hero: MUDDLETOP, at: oak.at([10.5, 3.4, SOUTH]) } },
    shots: [
      [0, { eye: oak.see([13.4, 1.4, 6.4]), to: oak.see([12.8, 1.3, 6]), look: 'muddletop', fov: 46 }],
      [2.5, { eye: oak.see([14.6, 2.9, 6]), to: oak.see([11.6, 2.4, 4.8]), look: oak.see([2, 1.8, 0.4]), fov: 56 }],
      [5.9, { eye: glow.see([13, 2.4, 12]), to: glow.see([9.5, 4, 10]), look: glow.see([-2, 4, -3]), fov: 62, where: 'cave' }],
    ],
    cues: [
      [0.2, 'muddletop', 'say', '🧡 💜 💛 ❓', 1.2], [1.5, null, 'shake', 0.5], [1.5, null, 'sound', 'growl'], [1.6, 'muddletop', 'say', '❗', 0.8], [1.7, 'muddletop', 'face', oak.at([2, 0.5])],
      [2.9, null, 'open'], [2.9, null, 'sound', 'ready'], [3.1, 'muddletop', 'say', '🌳 🕳️ 🍄 😮', 1.6], [4, 'muddletop', 'go', oak.at([5.4, 1.2])], [4.7, 'muddletop', 'jump'], [6, null, 'sound', 'whirl'],
    ],
  },
  // The ice below Frostpeak cracks open.
  halls: {
    length: 9, where: 'hills',
    cast: { rang: { hero: RANG, at: frost.at([-0.9, 9.5, NORTH]) }, muddletop: { hero: MUDDLETOP, at: frost.at([1, 10.2, NORTH]) } },
    shots: [
      [0, { eye: frost.see([-1.6, 2.4, 15.5]), to: frost.see([-1.2, 2, 14.4]), look: frost.see([0, 2.2, 0]), fov: 56 }],
      [3.2, { eye: frost.see([1.4, 1.2, 4]), to: frost.see([0.8, 1.2, 4.6]), look: frost.see([0, 1.1, 9.4]), fov: 50 }],
      [5.8, { eye: ice.see([10, 2, 9]), to: ice.see([7, 3.4, 6]), look: ice.see([-3, 3.5, -4]), fov: 62, where: 'cave' }],
    ],
    cues: [
      [0.3, 'rang', 'say', '🥶', 1], [1.4, null, 'shake', 0.8], [1.4, null, 'sound', 'growl'], [1.7, null, 'open'], [1.7, null, 'sound', 'ready'], [1.9, 'muddletop', 'say', '❗', 1],
      [3.3, 'rang', 'say', '🧊 🗿 ❗', 1.5], [3.8, 'muddletop', 'face', 'rang'], [4.2, 'muddletop', 'say', '💪', 1.2], [4.3, 'rang', 'jump'], [4.8, 'muddletop', 'jump'], [5.1, 'rang', 'face', frost.at([0, 0])],
    ],
  },
  // Out of the burrow and into the sun.
  dunes: {
    length: 9, where: 'hills',
    cast: { blinx: { hero: BLINX, at: burrow.at([0, 6, SOUTH]) }, rang: { hero: RANG, at: burrow.at([-1.5, 5, SOUTH]) }, muddletop: { hero: MUDDLETOP, at: burrow.at([1.4, 4.6, SOUTH]) } },
    shots: [
      [0, { eye: burrow.see([3.6, 1.5, 16]), to: burrow.see([2.6, 1.5, 15]), look: burrow.see([0, 1.4, 7]), fov: 50 }],
      [3.1, { eye: burrow.see([-4, 1.4, 12.4]), to: burrow.see([-3.4, 1.3, 13]), look: burrow.see([0, 1.1, 10]), fov: 54 }],
      [5.6, { eye: sands.see([-24, 5, 16]), to: sands.see([-19, 9, 12]), look: sands.see([0, 3, -4]), fov: 60 }],
    ],
    cues: [
      [0.2, null, 'open'], [0.2, null, 'sound', 'ready'], [0.3, 'blinx', 'go', burrow.at([0.2, 10.4])], [0.6, 'rang', 'go', burrow.at([-1.8, 9.4])], [0.7, 'muddletop', 'go', burrow.at([2, 9.2])],
      [2.1, 'blinx', 'say', '☀️ 🏜️ 😍', 1.8], [2.6, 'rang', 'say', '🥵', 1.2], [3.4, 'muddletop', 'jump'], [4, 'blinx', 'face', burrow.at([20, 14])], [4.2, 'blinx', 'say', '🗿 🏺 ❗', 1.3], [4.6, 'rang', 'jump'], [4.8, 'blinx', 'attack'],
    ],
  },
  // Below the crater it glows.
  depths: {
    length: 9, where: 'hills',
    cast: {
      sledge: { hero: SLEDGE, at: vent.at([-0.6, -9, SOUTH]) }, blinx: { hero: BLINX, at: vent.at([-2.4, -10, SOUTH]) }, rang: { hero: RANG, at: vent.at([1.2, -10, SOUTH]) }, muddletop: { hero: MUDDLETOP, at: vent.at([2.6, -9.2, SOUTH]) },
    },
    shots: [
      [0, { eye: vent.see([1.4, 2.6, -16]), to: vent.see([1, 2.2, -14.8]), look: vent.see([0, 2, 0]), fov: 56 }],
      [3.3, { eye: vent.see([-1.6, 1.4, -4]), to: vent.see([-1, 1.4, -4.4]), look: vent.see([0, 1.3, -9.6]), fov: 54 }],
      [5.8, { eye: deep.see([-13, 2.4, -10]), to: deep.see([-9.5, 4, -7.5]), look: deep.see([2, 3, 2]), fov: 62, where: 'cave' }],
    ],
    cues: [
      [0.4, null, 'shake', 0.7], [0.4, null, 'sound', 'growl'], [0.6, 'rang', 'say', '😱', 1], [1.5, null, 'shake', 1], [1.6, null, 'boom', vent.see([0, 2.5, -2])], [1.7, null, 'open'], [1.7, null, 'sound', 'ready'],
      [3.4, 'sledge', 'say', '♨️ 🔥 🗿', 1.4], [3.7, 'blinx', 'face', 'sledge'], [4.2, 'blinx', 'say', '😎', 1.2], [4.4, 'muddletop', 'jump'], [4.7, 'sledge', 'attack'], [4.8, 'rang', 'jump'],
    ],
  },
  // The whirlwind rises below the island of the owls.
  sky: {
    length: 9, where: 'hills',
    cast: {
      sledge: { hero: SLEDGE, at: whirl.at([-0.7, -9, SOUTH]) }, blinx: { hero: BLINX, at: whirl.at([-2.4, -9.8, SOUTH]) }, rang: { hero: RANG, at: whirl.at([1, -9.8, SOUTH]) }, muddletop: { hero: MUDDLETOP, at: whirl.at([2.5, -9.1, SOUTH]) },
    },
    shots: [
      [0, { eye: whirl.see([-1.4, 2.6, -15]), to: whirl.see([-1, 2.9, -16]), look: whirl.see([0, 1, 0]), lookTo: whirl.see([0, 3, 0]), fov: 58 }],
      [3.4, { eye: whirl.see([-1.4, 1.2, -4.6]), to: whirl.see([-0.8, 1.2, -4.9]), look: whirl.see([0, 1.4, -9.6]), fov: 52 }],
      [5.9, { eye: whirl.see([-14, 14, -24]), to: whirl.see([-20, 26, -26]), look: isle.see([0, 28, 0]), lookTo: isle.see([0, 34, 0]), fov: 58 }],
    ],
    cues: [
      [0.3, 'muddletop', 'say', '🧡 💜 💛 ❤️', 1.3], [1.7, null, 'shake', 0.5], [1.7, null, 'open'], [1.7, null, 'sound', 'whirl'], [2, 'rang', 'say', '🌪️ ❗', 1.2],
      [3.5, 'sledge', 'say', '⬆️ 🦉 🏝️', 1.7], [4, 'blinx', 'face', 'sledge'], [4.2, 'rang', 'jump'], [4.5, 'muddletop', 'jump'], [4.9, 'blinx', 'jump'], [5, 'blinx', 'say', '😍', 0.8],
    ],
  },
  // All together again, up where the owls live. A party!
  ending: {
    length: 10, where: 'isle',
    cast: {
      blinx: { hero: BLINX, at: isle.at([-8, -22, SOUTH, -6]) }, sledge: { hero: SLEDGE, at: isle.at([8, -24, SOUTH, 6]) }, rang: { hero: RANG, at: isle.at([-4, -24, SOUTH, -6]) }, muddletop: { hero: MUDDLETOP, at: isle.at([4, -22, SOUTH, -6]) },
    },
    shots: [
      [0, { eye: isle.see([-4.4, 1.5, -16]), to: isle.see([-3.2, 1.5, -16.4]), look: isle.see([0, 1.5, -9.6]), fov: 54 }],
      [3.6, { eye: isle.see([0, 1.1, -16.4]), to: isle.see([0, 1.4, -17.2]), look: isle.see([0, 1.5, -10]), fov: 46 }],
      [6.7, { eye: isle.see([-2, 5, -24]), to: isle.see([-26, 17, -44]), look: isle.see([0, 1, -8]), lookTo: isle.see([0, 2, -4]), fov: 54 }],
    ],
    cues: [
      [0, null, 'open'], [0.1, 'muddletop', 'fly', isle.see([2.4, 0, -10]), 1.1, 9], [0.4, 'rang', 'fly', isle.see([-1, 0, -9.6]), 1.2, 9], [0.8, 'blinx', 'fly', isle.see([-2.6, 0, -10.2]), 1.2, 9], [0.9, 'sledge', 'glide', isle.see([0.7, 0, -9.5]), 1.9, 2],
      [2.9, 'blinx', 'face', isle.at([0, -18])], [2.95, 'sledge', 'face', isle.at([0, -18])], [3, 'rang', 'face', isle.at([0, -18])], [3.05, 'muddletop', 'face', isle.at([0, -18])],
      [3.7, null, 'sound', 'pay'], [3.7, null, 'gold', isle.see([-2.4, 2, -9.4])], [3.9, 'blinx', 'jump'], [4, 'rang', 'say', '🎉', 1.6], [4.1, null, 'gold', isle.see([2.4, 2, -9.4])], [4.2, 'sledge', 'jump'], [6, 'muddletop', 'block', 1.2], [4.5, 'sledge', 'say', '❤️', 1.7], [4.6, 'rang', 'jump'], [4.7, null, 'gold', isle.see([0, 2.6, -9])], [4.8, null, 'sound', 'pay'],
      [5.1, 'blinx', 'attack'], [5.4, 'blinx', 'attack'], [5.7, 'blinx', 'attack'], [5.7, 'rang', 'jump'], [5.6, 'sledge', 'special'],
      [6.9, null, 'gold', isle.see([-4, 4, -10])], [6.9, null, 'sound', 'ready'], [7.2, 'blinx', 'jump'], [7.4, null, 'gold', isle.see([4, 4, -10])], [7.7, 'muddletop', 'jump'], [7.8, 'rang', 'jump'], [7.9, null, 'gold', isle.see([0, 5, -11])], [7.9, null, 'sound', 'pay'], [8.1, 'sledge', 'jump'], [8.4, 'blinx', 'jump'], [8.6, 'muddletop', 'jump'],
    ],
  },
};
/** The scene that begins each chapter. */
export const CHAPTER_SCENES = ['muddletop', 'rang', 'blinx', 'sledge', 'sky'];

const turnTo = (f, [x, z]) => Math.atan2(f.x - x, f.z - z);
const smooth = (t) => t * t * (3 - 2 * t);

/**
 * Plays a script. actors: hero number -> the fighter to use for it, so that whoever draws them can keep their views.
 * act: { open(), cue(what, value) } for everything that is not done by an actor.
 */
export function createScene(name, land, { actors = [], act = {} } = {}) {
  const script = SCENES[name];
  const floor = (x, z, where = script.where) => (where === 'isle' ? ISLE.top : land.height(x, z, where === 'cave'));
  const at = ([x, up, z], where) => ({ x, y: floor(x, z, where) + up, z });
  const cast = {};
  for (const [who, { hero, rock, at: [x, z, yaw, up = 0], hearts, hidden = false }] of Object.entries(script.cast)) {
    const spawn = { x, y: floor(x, z) + up, z, yaw, ...(rock && { biome: rock, calm: true, anywhere: true }) };
    const fighter = Object.assign(actors[hero] ?? {}, createFighter(rock ? 'rock' : 'player', spawn, hero));
    if (hearts) fighter.hearts = hearts;
    cast[who] = { fighter, hidden, to: null, look: null, flight: null, guard: 0, lying: false, words: null, until: 0 };
  }
  const world = { land, balloon: null, shots: [], events: [], fighters: [] };
  const cues = script.cues.map((cue, i) => [cue, i]).sort(([a, i], [b, j]) => a[0] - b[0] || i - j).map(([cue]) => cue);
  let next = 0, time = 0;

  /** What an actor can do. Buttons only count for the one step that comes. */
  const ACTS = {
    /** A hop for joy, also for those who roll in the game. */
    jump: ({ fighter: f }) => {
      if (!f.grounded || f.ride) return;
      Object.assign(f, { vy: 6.6, grounded: false });
      emit('jump', f);
    },
    attack: (a) => { a.press = { ...a.press, attack: true }; },
    /** The right button. */
    special: (a) => { a.press = { ...a.press, block: true }; },
    /** Lightning straight away, also in mid-flight. */
    storm: ({ fighter: f }) => strikeStorm(f, world),
    block: (a, seconds) => { a.guard = seconds; },
    go: (a, to) => Object.assign(a, { to, look: null }),
    face: (a, look) => Object.assign(a, { look, to: null }),
    put: (a, [x, z, yaw]) => Object.assign(a.fighter, { x, z, yaw, y: floor(x, z), pushX: 0, pushZ: 0, speed: 0 }),
    say: (a, words, seconds) => Object.assign(a, { words, until: time + seconds }),
    /** From where it hangs in the air. */
    drop: ({ fighter: f }) => { f.vy = -5; },
    /** Through the air to a place, in so many seconds, over an arc of so many metres. */
    fly: (a, to, seconds, arc) => begin(a, to, seconds, arc, 'whirl'),
    glide: (a, to, seconds, arc) => begin(a, to, seconds, arc, 'glide'),
    fall: (a) => { a.lying = true; a.fighter.down = a.fighter.stats.downTime; },
    rise: (a) => { a.lying = false; a.fighter.down = 0; },
    swing: ({ fighter: f }) => { f.attackTime = 0; f.hitThisSwing.clear(); emit('windup', f); },
    slam: ({ fighter: f }) => emit('slam', f),
  };
  const emit = (type, f) => world.events.push({ type, kind: f.kind, fighter: f, x: f.x, y: f.y, z: f.z });

  function begin(a, to, seconds, arc, kind) {
    const f = a.fighter, end = at(to);
    const { x, y, z } = f;
    Object.assign(f, { attackTime: -1, blocking: false, gliding: kind === 'glide', grounded: false, yaw: kind === 'glide' ? turnTo(f, [end.x, end.z]) : f.yaw });
    a.flight = { from: { x, y, z }, end, seconds, arc, t: 0 };
    a.to = a.look = null;
    f.ride = { kind, t: 0 };
  }

  function fly(a, dt) {
    const { fighter: f, flight } = a;
    const t = flight.t = Math.min(1, flight.t + dt / flight.seconds);
    for (const k of ['x', 'y', 'z']) f[k] = flight.from[k] + (flight.end[k] - flight.from[k]) * t;
    f.y += Math.sin(Math.PI * t) * flight.arc;
    f.ride.t = t;
    if (t < 1) return;
    a.flight = null;
    Object.assign(f, { ride: null, vy: -4, gliding: false });
  }

  function control(a, dt) {
    const { fighter: f } = a;
    const input = { x: 0, y: 0, jump: false, attack: false, block: a.guard > 0, ...a.press };
    a.press = null;
    a.guard -= dt;
    // Down on the ground until the script says otherwise
    if (a.lying) f.down = Math.max(f.down, 1);
    if (a.to && Math.hypot(a.to[0] - f.x, a.to[1] - f.z) < 0.35) a.to = null;
    const look = a.to ?? (a.look && cast[a.look] ? [cast[a.look].fighter.x, cast[a.look].fighter.z] : a.look);
    if (look && !f.ride) {
      const off = turnTo(f, look) - f.yaw;
      f.yaw += Math.atan2(Math.sin(off), Math.cos(off)) * (1 - Math.exp(-(a.to ? 14 : 9) * dt));
    }
    if (a.to) input.y = -Math.min(1, 0.35 + Math.hypot(a.to[0] - f.x, a.to[1] - f.z));
    return input;
  }

  return {
    name, script, cast, world, floor,
    get time() { return time; },
    get over() { return time >= script.length; },
    /** extras: others who are around, like the villagers. */
    step(dt, extras = []) {
      time += dt;
      for (; next < cues.length && cues[next][0] <= time; next++) {
        const [, who, what, ...rest] = cues[next];
        if (who) {
          cast[who].hidden = false;
          ACTS[what](cast[who], ...rest);
        } else act[what]?.(what === 'boom' || what === 'gold' ? at(rest[0]) : rest[0]);
      }
      const inputs = new Map();
      const seen = Object.values(cast).filter((a) => !a.hidden);
      for (const a of seen) {
        inputs.set(a.fighter, control(a, dt));
        if (a.words && time > a.until) a.words = null;
      }
      world.fighters = [...seen.map((a) => a.fighter), ...extras];
      step(world, inputs, dt);
      for (const a of seen) if (a.flight) fly(a, dt);
    },
    /** The camera now: { eye, look, fov, cut: number of the shot }. */
    camera() {
      const cut = script.shots.findLastIndex(([from]) => from <= time);
      const [from, { eye, to = eye, look, lookTo = look, fov, where }] = script.shots[Math.max(0, cut)];
      const end = script.shots[cut + 1]?.[0] ?? script.length;
      const t = smooth(Math.min(1, Math.max(0, (time - from) / (end - from))));
      const between = (a, b) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t });
      const eyeNow = between(at(eye, where), at(to, where));
      if (typeof look !== 'string') return { eye: eyeNow, look: between(at(look, where), at(lookTo, where)), fov, cut };
      const { x, y, z } = cast[look].fighter;
      return { eye: eyeNow, look: { x, y: y + 0.8, z }, fov, cut };
    },
  };
}
