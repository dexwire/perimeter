import test from 'node:test';
import assert from 'node:assert/strict';
import { createLand } from '../src/land.js';
import { CHAPTERS, openIn } from '../src/campaign.js';
import { CHAPTER_SCENES, SCENES, createScene } from '../src/scenes.js';
import { createGates } from '../src/zones.js';

const land = createLand();
land.gates ??= createGates(land);

/** Plays a scene to its end. before, after: chapters whose sections are open until and from the cue 'open'. */
function watch(name, before, after, each = () => {}, rate = 60) {
  land.gates.set(before === null ? null : openIn(...before));
  let opened = 0;
  const scene = createScene(name, land, { act: { open: () => { opened++; land.gates.set(openIn(...after)); } } });
  const events = [];
  while (!scene.over) {
    scene.step(1 / rate);
    events.push(...scene.world.events.splice(0));
    each(scene);
  }
  land.gates.set(null);
  return { scene, events, opened };
}
// Name, and what is open before and after: [chapter, step].
const RUNS = [['opening', null, [0, 0]], ['muddletop', [0, 0], [0, 0]], ['rang', [0], [1, 0]], ['blinx', [1], [2, 0]], ['sledge', [2], [3, 0]], ['trunk', [0, 0], [0]], ['halls', [1, 0], [1]], ['dunes', [2, 0], [2]], ['depths', [3, 0], [3]], ['sky', [3], [4]], ['ending', [4], [4]]];

test('there is an opening, an ending, and a scene for each chapter that shows its hero, all 5 to 10 seconds long', () => {
  assert.deepEqual(RUNS.map(([name]) => name).sort(), Object.keys(SCENES).sort());
  for (const { length } of Object.values(SCENES)) assert.ok(length >= 5 && length <= 10);
  CHAPTERS.forEach(({ hero }, i) => { if (hero !== null) assert.equal(SCENES[CHAPTER_SCENES[i]].cast[CHAPTER_SCENES[i]].hero, hero); });
  assert.equal(CHAPTERS.length, CHAPTER_SCENES.length);
  for (const { turn } of CHAPTERS) if (turn) assert.ok(SCENES[turn.film]);
});

test('everyone in a scene speaks in emoji, at most four at a time, and every cue is for someone who is there', () => {
  for (const { cues, cast, length } of Object.values(SCENES)) {
    for (const [at, who, what, words, seconds] of cues) {
      assert.ok(at < length);
      assert.ok(who === null || cast[who], who);
      if (what !== 'say') continue;
      assert.doesNotMatch(words, /[\p{L}\p{N}]/u);
      assert.ok(words.split(' ').length <= 4 && seconds >= 0.7);
    }
  }
});

for (const [name, before, after] of RUNS) {
  test(`the scene "${name}" plays the same on slow and fast screens, and nobody gets lost`, () => {
    for (const rate of [60, 25]) {
      const { scene, opened } = watch(name, before, after, ({ camera, time }) => {
        const { eye, look } = camera();
        assert.ok(Object.values({ ...eye, ...look }).every(Number.isFinite));
        assert.ok(!land.solid(eye.x, eye.y, eye.z, 0.15, true), `camera in the way at ${time.toFixed(1)}`);
      }, rate);
      if (name !== 'muddletop') assert.equal(opened, 1);
      for (const [who, { fighter: f, flight }] of Object.entries(scene.cast)) {
        assert.ok(!flight, `${who} is still in the air`);
        const floor = scene.floor(f.x, f.z);
        assert.ok(f.y > floor - 0.3 && f.y < floor + 7, `${who} ends at ${f.y.toFixed(1)}, floor ${floor.toFixed(1)}`);
      }
    }
  });
}

test('Sledge strikes the giant with lightning from the air, and lands with a thunderclap', () => {
  const { events } = watch('sledge', [2], [3, 0]);
  assert.deepEqual(events.filter((e) => e.type === 'storm').map((e) => e.high), [true, false]);
  assert.ok(events.some((e) => e.type === 'down' && e.kind === 'rock'));
});

test('the party ends with a thunderclap and a blast of magic', () => {
  const { events } = watch('ending', [4], [4]);
  assert.deepEqual(events.filter((e) => ['storm', 'nova'].includes(e.type)).map((e) => e.type), ['storm', 'nova']);
});

test('Blinx beats the monster before the friends come, and Muddletop reaches Rang', () => {
  const { events } = watch('blinx', [1], [2, 0]);
  assert.ok(events.some((e) => e.type === 'down' && e.kind === 'rock') && events.some((e) => e.type === 'blaze'));
  assert.ok(!events.some((e) => e.type === 'down' && e.kind === 'player'));
  const { scene } = watch('rang', [0], [1, 0]);
  const { rang, muddletop } = scene.cast;
  assert.ok(Math.hypot(rang.fighter.x - muddletop.fighter.x, rang.fighter.z - muddletop.fighter.z) < 3);
});
