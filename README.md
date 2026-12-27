# Adventure Valley

A simple third-person splitscreen game for kids, for 1 to 4 players on one screen. This is still a test setup: one big map to explore and rock monsters to fight together.

| Hero | Bottom button | Left button | Right button |
| --- | --- | --- | --- |
| Blinx the kobold | Jump, double jump | Longsword, ends in a spin | Dash attack that cuts everything on the way and ends in a whirl of fire. Monsters around him go on burning for a moment |
| Sledge the owlin | Jump. Again in the air: fly up high and glide down. A third press folds the wings | Warhammer, ends in lightning | Purple lightning that strikes everything around him. In the air, it strikes the ground below him |
| Rang the goblin | Dash roll | Slingshot that aims itself, ends with three stones | Lobbed bomb |
| Muddletop the gnome | A quick, low hop, as far as a roll and a little slower | Magic balls that find their target, ends with four | Magic dome that blocks all sides (hold). Held for a second, it bursts and hits everything around him, and loads again |

Tapping the left button runs through three attacks, and the third is the strongest. The slingshot, magic and bomb go for the monster the hero is facing. Rolls and hops go where the stick points, and nothing can hurt a hero during a roll, a hop, a dash or the whirl after it.

The top button switches hero, and after the four comes the player's own character, if they have made one. Several players can play the same one: each player keeps their own colour, shown as a ring on the ground, on the name tag and on the map. Players can't hurt each other.

## Make your own character

In the hall of the castle, to the right of the king, stands a magic mirror (🎭). Press the left button there. Up and down pick a line, left and right change it, and the hero changes along. Everyone starts with a goblin with a slingshot and bombs, in its natural colour and middle size. Everything else has to be unlocked by a quest (🔒, with a hint which one) and then bought once (💰). It can be tried on before that. The bottom button buys what is chosen in this line, and keeps the character once nothing is missing. The right button goes back to who was there before.

| Line | Choices |
| --- | --- |
| Creature | Kobold, owl, goblin or gnome. This decides what the bottom button does: double jump, flight, roll or hop |
| Colour | As they are, or one of ten |
| Weapon | Longsword, warhammer, slingshot or magic staff, each with its three attacks |
| Special | Fire dash, lightning, bomb or magic dome |
| Size | Five, from a mouse to an elephant. It only changes the looks |

Each player number has one character, saved on that device, and starts free play as it. Clothes from the shop fit. In the adventure, the mirror and the character wait until a player has done the lessons of the chapter. After that, the top button switches between the hero of the chapter and their own character.

## Adventure and free play

The menu offers both. **Adventure** is chosen at first, until someone has finished it. Everyone plays the hero of the chapter, learns their moves with pictures, and then does four or five quests: things to gather and monsters to beat in each new place. Halfway through, a film shows how one more place opens. In every chapter, some of the things lie far out at the edge of the map.

| Chapter | Hero | Opens first | Opens halfway |
| --- | --- | --- | --- |
| 1 | Muddletop | The hills with the goblin village, where a calm rock monster is there to practise on, and the forest | The mushroom caverns, through the hollow oak |
| 2 | Rang | The castle town and the snow | The ice caverns |
| 3 | Blinx | The kobold colony and the crystals | The desert |
| 4 | Sledge | The volcano | The fire caverns |
| 5 | Any | The way up to the owls' island. Three quests of the owls lead around the whole valley once more, and end the adventure | |

Eleven short films tell the story: the opening, one at the start of each chapter, one in the middle of each hero's chapter, and the ending. The heroes in them are the real ones, in the real valley, and they speak in emoji. To skip a film, **hold** the bottom button (or the skip button on the screen) for about a second until the bar is full. A tap does nothing. The scripts are in `src/scenes.js`.

Walls of light stand around the closed sections, and the round map shows them dark. The adventure is saved on the device after every quest. **Free play** has every hero, place and quest from the start.

## The map

The valley is a round of 400 metres. The town lies in the middle, and five biomes around it. A gate of the town and a path lead to each.

- **Kingshearth**, the castle town in the middle: a round wall with five gates and a walk on top, a market, houses, and a castle whose hall is open to everyone. Goblins, kobolds, gnomes and owls live here together. The king sits on the throne. They all stop and talk to heroes who come close, in emoji only. Rock monsters can't get in.
- **The Old Oakwood**, to the west: big oaks to walk under, and old ruins to climb. The gnomes live in **Acorn Keep**, a giant oak with two floors around it. The stairs start on the path side. It is safe there too.
- **The Glowcap Caverns**, below the forest: mushrooms as big as trees, all aglow, with monsters between them. The flat caps throw heroes into the air. Two openings lead down, and so does the hollow trunk of Acorn Keep: walk in between the glowing roots.
- **Frostpeak**, to the north: a snowy mountain with a frozen lake.
- **The Frozen Halls**, below Frostpeak: two caverns with pillars of ice from the floor to the ceiling. There are two openings, and a long tunnel to the Crystal Hollow.
- **The Sunscorch Desert**, to the east: dunes, tables of red rock, an oasis, and a pyramid to climb step by step.
- **The Crystal Hollow**, below the desert: a cavern full of glowing crystals, with monsters of its own.
- **Emberden**, the kobold colony in the cavern next door, a safe place with a campfire. It has two small tunnels of its own to the desert, a passage to the crystals, and one to the diggings, where the kobolds keep their treasure.
- **Cinder Mountain**, to the south, between the desert and the hills: a volcano. Lava throws heroes back out and costs a heart.
- **The Molten Deep**, below the crater: a big cavern with lakes of lava, some with more pouring down from the ceiling, and a small one next door. Three openings lead in, from the town side, the far side and the desert side.
- **The Tumbledown Hills**, to the southwest: round green hills, with **Grubble Green**, the goblin village, between them. Rock monsters can't get in there either.
- **Moonfeather Isle**, a floating island high over the hills, where the owls live. There are two ways up: walk into the **whirlwind** in the open field below it, or climb into the **balloon** in the goblin village with the left button. The balloon waits a moment so that others can climb in, holds all four, and comes back when someone waits at its landing place. To get down, jump off the edge (falling does not hurt) or take the balloon.

Heroes can stand on the roofs of the goblin huts, the kobold burrows and the owl houses. A double jump is enough for a goblin roof. The big **drums** beside the huts and owl houses throw anyone up there, also those who roll or hop instead of jumping. The one beside the castle reaches its roof. The one beside the **windmill** throws them higher, onto its roof. Steps lead up to the rim of the **well**, and heroes can stand in its water. There the bottom button is a jump for everyone.

The round map shows the whirlwind, the balloon, and the tunnels and caverns through the hills.

A hero who runs out of hearts wakes up at the closest campfire.

## Quests, gold and the shop

Twenty-eight villagers have a ❗ over their head. Some of them have two quests, one after the other, which makes 36, four for each part of the valley. Walk up and press the left button to take their quest. There are two kinds: beat 1 to 3 rock monsters in one place, or gather 2 to 4 things that lie around there, by walking into them.

| Where | Who asks | Quest | Gold for each | Unlocks |
| --- | --- | --- | --- | --- |
| Hills | Goblin | Apples 🍎 | 5 | 🤠 |
|  | Goblin | Honey 🍯 | 6 | 🌸, yellow |
|  | Owl | Sunflowers 🌻 | 5 | owl, 🌼 |
|  | Gnome in the town | Apples 🍎 | 5 | 🎀, 🐰 |
| Forest | Goblin | Monsters | 10 | green, 🍂 |
|  | Gnome | Mushrooms 🍄, one far out | 5 | smallest size |
|  | Gnome | Monsters | 10 | magic staff, 👓 |
|  | Goblin | Butterflies 🦋, one far out | 7 | 🎉, pink |
| Mushroom caverns | Gnome | Monsters | 13 | magic dome, 🧙 |
|  | Gnome | Snails 🐌 | 8 | gnome |
|  | Gnome in the town | Mushrooms 🍄 | 5 | 🍳 |
|  | Kobold in the town | Butterflies 🦋 | 7 | 💕, 😍 |
| Snow | Goblin | Monsters | 15 | 🪓 |
|  | Owl in the town | Herbs 🌿, one far out | 7 | small size, 🧣 |
|  | Goblin in the town | Monsters | 15 | big size, 🎅 |
|  | Owl | Fallen stars ⭐, one far out | 9 | ✨, 🤩 |
| Ice caverns | Goblin in the town | Monsters | 19 | biggest size, 🏅 |
|  | Owl in the town | Fish 🐟 | 10 | blue, 👔 |
|  | Owl in the town | Frozen eggs 🥚 | 11 | white, ❄️ |
|  | Goblin in the town | Monsters | 19 | teal, 🔔 |
| Desert | The king | Monsters | 17 | 👑 |
|  | Kobold in the town | Old jars 🏺, one far out | 9 | 🏴‍☠️, 🕶️ |
|  | Kobold | Monsters | 17 | kobold, orange |
|  | Kobold in the town | Flowers 🌺, one far out | 8 | 🌺 |
| Crystal cavern | Kobold | Monsters | 20 | sword |
|  | Kobold | Lost rings 💍 | 9 | purple |
|  | Kobold | Fire lizards 🦎 | 12 | 🎃 |
|  | Kobold | Lost keys 🔑 | 13 | 🧐 |
| Volcano | Goblin | Monsters | 25 | fire dash, 🔥 |
|  | Kobold in the town | Fire stones 🔥, one far out | 11 | red |
|  | Owl | Lost books 📘, one far out | 10 | lightning, ⚡ |
|  | Kobold | Monsters | 25 | hammer |
| Fire caverns | The king | Monsters | 27 | black, 🎩 |
|  | Kobold in the town | Lost keys 🔑 | 13 | 🦜 |
|  | Owl in the town | Fire lizards 🦎 | 12 | 🌈 |
|  | Kobold in the town | Monsters | 27 | 🎵 |

Everyone works on the same quests. A golden arrow by each hero and a beam of light show the way to the closest goal, around cliffs and lava, through the caves, up the stairs of the oak, or to the whirlwind or balloon if need be, and the map shows the monsters and things. The arrow stays with the quest a hero took up or gathered for last, until it is paid. One talk is enough to find everything. When it is done, the arrow leads back to the villager. Press the left button there, and every player gets the full pay.

Three sellers in the town have a stall each. The goblin with the top hat (🎩) sells hats, the gnome (👓) glasses and things for the neck, and the owl (✨) trails that heroes leave behind when they walk. Nothing is for sale at first: each item has a 🔒 until the quest that belongs to it is done, and the panel shows which one that is: who asks, where, and for what. The list of quests on the screen shows what each one unlocks. Unlocking counts for all players on the device, but everyone pays for themselves. Press the left button, choose with left and right, and press the bottom button to buy, put on or take off. The right button leaves. The others can play on meanwhile. Gold and clothes belong to the player number, fit every hero, and stay saved in the browser on that device.

## Rock monsters

Rock monsters are bigger and slower than the heroes. They chase anyone close by, raise both fists (the glow flares) and slam. Muddletop's dome blocks the slam, which dazes them. So do Sledge's lightning and the blast of the dome, for a second. Raising the dome also makes the closest monster go for Muddletop, for as long as the dome is held and 4 seconds more. A mark over its head shows who drew it. A monster hit from far away also comes after whoever did it. Those in the forest have 6 hearts, in the mushroom caverns 7, in the snow 8, in the desert 9, in the ice and crystal caverns 10, at the volcano 12, and in the fire caverns 13. Then they fall into a heap for a minute, and longer if a hero is standing close by.

## Controls

The game shows buttons as four rings, with the one to press lit up, because their place is the same on every controller and their letters are not.

| Control | Controller | Keyboard 1 | Keyboard 2 |
| --- | --- | --- | --- |
| Join | Bottom button | Space | Enter |
| Move and turn | Left stick or D-pad | WASD | Arrows |
| Jump, roll or hop | Bottom button | Space | Enter |
| Attack, talk, shop | Left button | F | . |
| Special move, back | Right button | G | / |
| Next hero | Top button | E | , |
| Menu | Start | Escape | Backspace |
| Sound on or off | | M | M |

Start pauses the game for everyone. Whoever pressed it can keep playing, leave the game (the others play on), or go to the menu. The menu has the controls in pictures, and quits after asking. A browser tab can't close itself, so there it says goodbye. The installed app closes if the browser allows it.

Pushing the stick sideways turns the character and the camera. Pulling it down walks backwards without turning around. Blocking only works against hits from the front, except for Muddletop's dome.

Some browsers keep the sound off until someone clicks or presses a key once. The 🔇 button in the corner turns yellow when that is needed.

## Install it

The game is an app for the home screen or desktop, and plays offline after the first visit. Chrome and Edge show an Install button on the menu. On an iPad or iPhone, use Share and then Add to Home Screen.

## Run it

There is no build step. `npm start`, then open http://localhost:8080. Add `?debug` to the address to see each player's stick, position and state. `npm test` runs the rule tests.

The game lowers its sharpness by itself when a device can't keep up.

## Where things are

- `src/sim.js`: the rules. Speeds are in `TUNING`; each hero's A and B moves in `MOVES`; hearts, reach and timing are in `STATS`, and the swings in `COMBOS`.
- `src/atlas.js`: how big the map is, and where each place lies on it. No drawing.
- `src/land.js`: the shape of the map, and where everything stands. `src/town.js`: the castle town. No drawing.
- `src/caves.js`: the tunnels and caverns below: where they run, how high they are, and the way through them. No drawing.
- `src/island.js`: the owls' island: its shape, what stands on it, and the paths of the whirlwind and the balloon. `src/rides.js`: who rides them and when they leave. No drawing.
- `src/input.js`: controllers and keyboard.
- `src/heroes.js`: the four heroes. `src/sculpt.js` melts simple shapes into one smooth body with bones; `src/gear.js` has what they carry and the glow around it.
- `src/poses.js`, `src/rig.js`: how the heroes stand, run and fight, and what moves them there.
- `src/bodies.bin`: the finished bodies, so the game starts fast. After a change to `heroes.js` or `sculpt.js`, run `npm run bake`. A test fails if you forget. `src/bodies.js` reads the file.
- `src/rockmonster.js`, `src/villagers.js`: monsters and villagers. The goblins, kobolds, gnomes and owls are simpler, dyed versions of the heroes' bodies.
- `src/environment.js`, `src/props.js`, `src/effects.js`: the ground, trees, houses, light, weather, dust and sparks.
- `src/underground.js`: draws the caves and the light in them. `src/dwellings.js`: goblin huts, kobold burrows, the gnomes' oak, crystals and cave openings. `src/masonry.js`: the castle, its wall and the town houses. `src/wilds.js`: cactuses, palms, the pyramid, ice and giant mushrooms. `src/owlery.js`: the floating rock and the owl houses. `src/skyride.js`: the whirlwind, the balloon and the clouds.
- `src/minimap.js`: the small round map.
- `src/pickups.js`: the things to gather.
- `src/shots.js`: stones, magic balls and bombs in flight.
- `src/quests.js`: what the villagers ask for, the pay, and where to go next. No drawing.
- `src/campaign.js`: the chapters of the adventure, the lessons and the saved progress. `src/zones.js`: the sections of the map and the walls around closed ones. Neither draws anything. `src/veil.js` draws the walls.
- `src/trail.js`: finds the way on foot for the arrow. No drawing.
- `src/guide.js`: the arrow, the beam and the signs over villagers.
- `src/builds.js`: what a player's own character can be made of, and the saved ones. No drawing. `src/builder.js`: the panel at the mirror. `src/own.js` puts the character together from the parts of the four heroes, and fits the poses of a weapon to another body.
- `src/unlocks.js`: what the quests have unlocked, and the hints. Which quest unlocks what is in the list in `src/quests.js`.
- `src/shop.js`, `src/cosmetics.js`, `src/wallet.js`: the shop panel, the things in it with their prices, and the saved gold.
- `src/sounds.js`: how every sound is made. There are no sound files. `src/audio.js` plays them, and makes up the music.
- `src/kit.js`, `src/noise.js`: the shapes and patterns that all models are built from. The only image files are the app icons and `pictures/`, which are shots from the game. `bodies.bin` is made by the code.
- `src/menu.js`: the title, the pause menu and the controls. `src/buttons.js`: the pictures of the buttons.
- `src/scene.js`: puts the drawn world together, plus the cameras.
- `src/main.js`: joining, splitscreen and the game loop.
- `sw.js`: offline play. Add new files to its list.
- `vendor/`: three.js 0.188.0, unmodified.
