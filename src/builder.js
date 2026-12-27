// The panel of the magic mirror in the castle, for one player: pick a creature, a colour, a weapon, a special move and a size.
// The hero changes with every choice.
import { COLORS, PARTS, turned } from './builds.js';
import { rings, stick } from './buttons.js';
import { HEROES } from './heroes.js';

/** What a choice looks like: a sign or a dab of colour, and for a creature how it moves. */
function sign(part, choices, at) {
  if (part === 'color') return COLORS[at] ? `<i class="dab" style="background:${COLORS[at]}"></i>` : '<i>🎨</i>';
  return `<i>${choices[at]}</i>${part === 'creature' ? `<small>${HEROES[at].moves[0]}</small>` : ''}`;
}

/** element: the player's view. change(build): turns the hero into it. */
export function createBuilder(element, change, sound) {
  const panel = document.createElement('div');
  panel.className = 'builder';
  panel.hidden = true;
  panel.innerHTML = `${PARTS.map(({ name }) => `<div class="part" role="img" aria-label="${name}"><b>◀</b><span></span><b>▶</b></div>`).join('')}<p>${stick('all')} ${rings('jump')} ✅ ${rings('block')} ↩️</p>`;
  element.append(panel);
  const rows = [...panel.querySelectorAll('.part')];
  let build = null;
  let done = null; // what to do in the end
  let row = 0;
  let leaning = null; // which way the stick points. null: nobody looked yet
  let held = 0; // seconds until it moves again

  const show = () => rows.forEach((cell, i) => {
    const { part, choices } = PARTS[i];
    cell.classList.toggle('on', i === row);
    cell.children[1].innerHTML = sign(part, choices, build[part]);
  });
  const finish = (result) => {
    panel.hidden = true;
    sound(result ? 'wear' : 'close');
    done(result);
  };

  return {
    get open() { return !panel.hidden; },
    /** start: the build to begin with. then(build): called at the end, with null when the player changed their mind. */
    enter(start, then) {
      build = start;
      done = then;
      row = 0;
      leaning = null;
      panel.hidden = false;
      show();
      sound('open');
    },
    /** Leaves everything as it was before. */
    close() { finish(null); },
    /** input: the player's buttons. back: true on the press of B. */
    update(input, back, dt) {
      const sideways = Math.abs(input.x) >= Math.abs(input.y);
      const push = sideways ? input.x : input.y, by = Math.sign(push);
      const lean = Math.abs(push) < 0.5 ? '' : `${sideways ? 'x' : 'y'}${by}`;
      let moves = false;
      held -= dt;
      if (leaning === null) held = 0.6; // still pushed from walking up to the mirror
      else if (lean && lean !== leaning) [moves, held] = [true, 0.4];
      else if (lean && held <= 0) [moves, held] = [true, 0.2];
      leaning = lean;
      if (moves) {
        if (sideways) {
          build = turned(build, PARTS[row], by);
          change(build);
        } else row = (row + by + PARTS.length) % PARTS.length;
        sound('tick');
        show();
      }
      if (input.jump) finish(build);
      else if (back) finish(null);
    },
  };
}
