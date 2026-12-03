# Swords, Man.

A one-on-one 3D sword fighter built on the [Madness Engine](https://github.com/h1ddenpr0cess20/madness-engine): its humans and robots, their martial stances and cuts, and the swords from its weapons library.

You start with a plain sword. Win fights to earn steel, then spend it in the Armory on better blades, metal finishes for the blade and hilt, grip leathers, and Final Cuts: the move that ends a match once your opponent is on their knees.

```bash
npm install
npm run dev
```

## Modes

- **Arcade**: pick a fighter and beat the rest of the cast, then whoever made the swords. Clearing it unlocks the boss.
- **Quick Fight**: you against one opponent of your choice.
- **Versus**: two players. With no controller, both share the keyboard (see below); with one, player one has the keyboard and player two the controller; with two, one each.
- **Armory**: buy and equip blades, finishes, grips and Final Cuts.
- **Options**: difficulty, rounds, round time, volume, screen shake, blade trails, graphics (drawing resolution) and model detail.

## The cast

| Fighter | Title | Style | Blade |
| --- | --- | --- | --- |
| Kaito Mura | The Last Ronin | Kendo | Plain Sword |
| Valka Strand | The Red Viper | Fencing | Krystal Sword |
| Brick Malone | The Wrecking Ball | Hasso | Banana Broadsword |
| Ulrik Stormvald | The Berserker | Jodan | Plain Greatsword |
| Master Gorō | The Old Storm | Waki | Granite Sword |
| Roland Cross | The Crusader | Fencing | Marc's Sword |
| Dante Vale | The Undertaker | Waki | Magic Egg Sword |
| SPECTER | (robot) | Gedan | Madness Sword |
| The Smith | Who Made the Swords (boss) | | Magic Egg Greatsword |

## Fighting

Cuts, heavies, kicks and guards trade blows; a guard raised just as a cut arrives parries it and leaves the attacker open. A kick goes through any guard. Landing, taking and guarding cuts fill your **Edge**; when it is full, the **Edge Art** lets go a run of cuts that no guard can stop. The blow that wins the match puts the loser on their knees: press **Heavy** for your Final Cut, or bow and let them up.

| Action | Keyboard | Controller (by position) |
| --- | --- | --- |
| Move | WASD or arrows | Left stick |
| Cut | J (or Z) | West |
| Heavy | K (or X) | North |
| Kick | L (or V) | East |
| Dodge | Space | South |
| Guard (hold) | Shift | Right bumper or trigger |
| Edge Art | U | Left trigger |
| Taunt | T | Left bumper |
| Camera | Q / E turn, right-drag turn and tilt, wheel or + / − zoom, C reset | Right stick turn and tilt, click to reset, d-pad up / down zoom |
| Pause | Esc or P | Start |
| Move list | Tab | Back / Select |
| Mute | M | |

Versus on one keyboard:

| Action | Player one | Player two |
| --- | --- | --- |
| Move | WASD | Arrows |
| Cut | F | , (or numpad 1) |
| Heavy | G | . (or numpad 2) |
| Kick | H | / (or numpad 3) |
| Dodge | Space | Right Ctrl (or numpad 0) |
| Guard (hold) | Left Shift | Right Shift (or numpad 5) |
| Edge Art | R | ' (or numpad 4) |
| Taunt | T | ; |
| Pick in the menus | F | Enter |

Controller buttons go by position, so the layout is the same on any make. The bindings come from the engine's default controller rules (`madness-engine/input` and `madness-engine/gamepad`).

## Development

```bash
npm test
```

```bash
npm run build
```

- `npm test` runs the unit tests: save checking, game data, hit geometry, and a full headless match.
- `node tools/sim.mjs kaito specter 3` fights computer-controlled matches headless and reports how they went.
- `node tools/cast-check.mjs` builds every fighter and blade.
- `node tools/probe.mjs` traces each move's blade path.
- `?renderer=webgl` forces WebGL 2; `?lowres` draws at one pixel per CSS pixel.

The game takes the engine from its `main` branch on GitHub (see `package.json`). Progress is kept in one browser save slot.
