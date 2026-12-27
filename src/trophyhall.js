// Draws the trophies in the hall of the castle: a golden statue for each hero, a golden castle, the head of a boss, and a big golden cup.
// Those that are not won yet stand there in plain dark stone.
import * as THREE from '../vendor/three.module.js';
import { HEROES, createHero } from './heroes.js';
import { Kit, ball, boulder, limb, ring, rod } from './kit.js';
import { createFighter } from './sim.js';
import { PLINTH } from './town.js';
import { createBubble } from './villagers.js';
import { BOSS, FINISH, GRAND, isWon, wordsFor } from './trophies.js';

const GOLD = new THREE.MeshStandardMaterial({ color: '#f2b632', metalness: 0.75, roughness: 0.32, emissive: '#6b3d00', emissiveIntensity: 0.55 });
const PLAIN = new THREE.MeshStandardMaterial({ color: '#565664', roughness: 0.95 });
const TALL = 1.15; // metres, for every statue
const SEEN = 45, NEAR = 2.4; // metres

function statue(hero) {
  const model = createHero(hero);
  model.pose(createFighter('player', { x: 0, y: 0, z: 0, yaw: 0 }, hero), 1 / 60, 1);
  model.root.scale.multiplyScalar(TALL / [1.5, 1.85, 1.35, 1.2][hero]);
  return model.root;
}

function cup() {
  const kit = new Kit(), gold = { finish: 'metal' };
  kit.add(rod(0.3, 0.36, 0.14, 24), '#fff', { at: [0, 0.07, 0], ...gold }).add(rod(0.07, 0.16, 0.4, 16), '#fff', { at: [0, 0.32, 0], ...gold }).add(ball(16, 12), '#fff', { at: [0, 0.44, 0], scale: [0.13, 0.09, 0.13], ...gold });
  kit.add(ball(28, 18), '#fff', { at: [0, 0.86, 0], scale: [0.4, 0.42, 0.4], ...gold }).add(rod(0.46, 0.38, 0.4, 28), '#fff', { at: [0, 1.08, 0], ...gold }).add(ring(0.46, 0.04), '#fff', { at: [0, 1.28, 0], rot: [Math.PI / 2, 0, 0], ...gold });
  kit.add(limb([[0.4, 1.2, 0], [0.72, 1.18, 0], [0.7, 0.86, 0], [0.32, 0.7, 0]], [0.045, 0.05, 0.05, 0.04], 10), '#fff', { mirror: true, ...gold });
  // A star on top
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    kit.add(new THREE.ConeGeometry(0.1, 0.24, 4), '#fff', { at: [Math.sin(a) * 0.14, 1.66 + Math.cos(a) * 0.14, 0], rot: [0, 0, -a], scale: [1, 1, 0.6], ...gold });
  }
  kit.add(ball(12, 8), '#fff', { at: [0, 1.66, 0], scale: [0.12, 0.12, 0.07], ...gold }).add(rod(0.03, 0.03, 0.3, 8), '#fff', { at: [0, 1.4, 0], ...gold });
  return kit.build();
}

/** For the adventure: the castle itself, small and golden. */
function castle() {
  const kit = new Kit(), gold = { finish: 'metal' };
  const tower = (x, z, r, tall, roof) => {
    kit.add(rod(r, r * 1.12, tall, 16), '#fff', { at: [x, tall / 2, z], ...gold }).add(rod(r * 1.25, r * 1.1, 0.07, 16), '#fff', { at: [x, tall, z], ...gold });
    kit.add(new THREE.ConeGeometry(r * 1.25, roof, 16), '#fff', { at: [x, tall + 0.03 + roof / 2, z], ...gold });
  };
  kit.add(rod(0.44, 0.46, 0.08, 28), '#fff', { at: [0, 0.04, 0], ...gold });
  kit.add(new THREE.BoxGeometry(0.56, 0.42, 0.42), '#fff', { at: [0, 0.27, 0], ...gold });
  for (const x of [-0.18, 0, 0.18]) for (const s of [-1, 1]) kit.add(new THREE.BoxGeometry(0.1, 0.09, 0.06), '#fff', { at: [x, 0.52, s * 0.18], ...gold });
  for (const x of [-0.28, 0.28]) for (const z of [-0.21, 0.21]) tower(x, z, 0.09, 0.62, 0.26);
  tower(0, 0, 0.15, 0.92, 0.42);
  for (const s of [-1, 1]) kit.add(ring(0.1, 0.025), '#fff', { at: [0, 0.2, s * 0.215], scale: [1, 1.4, 1], ...gold });
  kit.add(rod(0.014, 0.014, 0.26, 6), '#fff', { at: [0, 1.46, 0], ...gold }).add(new THREE.BoxGeometry(0.2, 0.11, 0.02), '#fff', { at: [0.1, 1.53, 0], ...gold });
  return kit.build();
}

/** For the bosses: a head of rock with horns and a crown, on two crossed swords. */
function skull() {
  const kit = new Kit(), gold = { finish: 'metal' };
  kit.add(rod(0.4, 0.46, 0.1, 24), '#fff', { at: [0, 0.05, 0], ...gold });
  for (const s of [-1, 1]) {
    kit.add(new THREE.BoxGeometry(0.07, 1.25, 0.03), '#fff', { at: [s * 0.02, 0.72, 0.16], rot: [0, 0, s * 0.72], ...gold }).add(new THREE.BoxGeometry(0.3, 0.05, 0.06), '#fff', { at: [s * 0.36, 0.33, 0.16], rot: [0, 0, s * 0.72], ...gold });
    kit.add(limb([[s * 0.27, 0.86, 0], [s * 0.55, 0.95, -0.02], [s * 0.6, 1.25, -0.06]], [0.1, 0.075, 0.01], 9), '#fff', gold);
  }
  kit.add(boulder(5, 2, 0.35), '#fff', { at: [0, 0.68, 0], scale: [0.4, 0.38, 0.34], ...gold }).add(boulder(8, 2, 0.3), '#fff', { at: [0, 0.4, -0.05], scale: [0.29, 0.17, 0.27], ...gold }).add(boulder(9, 2, 0.3), '#fff', { at: [0, 0.76, -0.25], scale: [0.36, 0.1, 0.14], ...gold });
  for (const x of [-0.14, 0.14]) kit.add(ball(12, 8), '#fff', { at: [x, 0.62, -0.31], scale: [0.07, 0.06, 0.05], ...gold });
  for (let i = 0; i < 5; i++) { const t = i / 2 - 1; kit.add(new THREE.ConeGeometry(0.07, 0.3 - Math.abs(t) * 0.08, 5), '#fff', { at: [t * 0.24, 1.1 - Math.abs(t) * 0.06, 0], rot: [0, 0, -t * 0.4], ...gold }); }
  return kit.build();
}

/** spots: land.trophies. hearts: the sign of each hero. */
export function createTrophyHall(scene, spots, hearts) {
  const hall = new THREE.Group();
  const things = spots.map(({ x, y, z, yaw }, i) => {
    const holder = new THREE.Group();
    holder.position.set(x, y + PLINTH.up, z);
    holder.rotation.y = yaw;
    holder.add(i === GRAND ? cup() : i === FINISH ? castle() : i === BOSS ? skull() : statue(i));
    hall.add(holder);
    return holder;
  });
  scene.add(hall);
  const bubble = createBubble();
  bubble.sprite.scale.set(1.7, 0.68, 1);
  bubble.sprite.visible = false;
  scene.add(bubble.sprite);
  let golden = [];

  return {
    /** Gilds whatever has been won by now. */
    polish() {
      things.forEach((thing, i) => {
        const won = isWon(i);
        if (won === golden[i]) return;
        golden[i] = won;
        thing.traverse((o) => { if (o.isMesh) o.material = won ? GOLD : PLAIN; });
      });
    },
    /** fighters: the players. Whoever comes close reads what a trophy is for. */
    update(fighters) {
      hall.visible = fighters.some((f) => Math.hypot(f.x - spots[0].x, f.z - spots[0].z) < SEEN);
      let best = NEAR, which = -1;
      if (hall.visible) for (const f of fighters) spots.forEach(({ x, y, z }, i) => {
        const d = Math.hypot(f.x - x, f.z - z) + Math.abs(f.y - y);
        if (d < best) [best, which] = [d, i];
      });
      bubble.sprite.visible = which >= 0;
      if (which < 0) return;
      const { x, y, z } = spots[which];
      bubble.say(wordsFor(which, hearts[which]));
      bubble.sprite.position.set(x, y + PLINTH.up + (which === GRAND ? 1.95 : which === FINISH ? 1.85 : which === BOSS ? 1.6 : TALL + 0.2), z);
    },
  };
}

/** The trophies as a row of badges, in HTML. */
export const trophyRow = () => `<p class="badges trophies">${[FINISH, ...HEROES.keys(), GRAND, BOSS].map((i) => `<b class="${isWon(i) ? 'won' : ''}"${i < GRAND ? ` style="--of:${HEROES[i].color}"` : ''}>${i === GRAND ? '👑' : i === FINISH ? '🏰' : i === BOSS ? '💀' : '🏆'}</b>`).join('')}</p>`;
