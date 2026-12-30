// Makes src/bodies.bin from the sculpting code, or with the word "detailed" src/bodies-detailed.bin, for the detailed look.
// Run `npm run bake` after a change to src/sculpt.js or src/heroes.js. It makes both.
import { writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { sources } from './sources.mjs';

const detailed = process.argv[2] === 'detailed';
Object.defineProperty(globalThis, 'localStorage', { value: { getItem: () => (detailed ? 'detailed' : null) } }); // see src/look.js, which has to load after this
const { made, pack } = await import('../src/bodies.js');
const { createHero, HEROES, sculpt } = await import('../src/heroes.js');

HEROES.forEach((_, i) => createHero(i));
[0, 1, 2, 3].forEach(sculpt); // the kobolds, owls, goblins and gnomes of the villages
const packed = gzipSync(pack(made, sources()), { level: 9 });
writeFileSync(new URL(`../src/${detailed ? 'bodies-detailed' : 'bodies'}.bin`, import.meta.url), packed);
for (const [name, g] of Object.entries(made)) console.log(name, g.attributes.position.count, 'points', g.index.count / 3, 'triangles');
console.log(Math.round(packed.length / 1024), 'KB');
