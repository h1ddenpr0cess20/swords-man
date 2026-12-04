# Swords, Man.

A one-on-one 3D sword fighter built on the [Madness Engine](https://github.com/h1ddenpr0cess20/madness-engine): its humans and robots, their martial stances and cuts, and the swords from its weapons library.

You start with a plain sword. Win fights to earn steel, then spend it in the Armory on better blades, metal finishes for the blade and hilt, grip leathers, and Final Cuts: the move that ends a match once your opponent is on their knees.

```bash
npm install
npm run dev
```

## Modes

- **Arcade**: pick a fighter and beat seven of the others, then whoever made the swords. Every clear, with anyone, lets someone new into the cast (see below).
- **Quick Fight**: you against one opponent of your choice.
- **Versus**: two players. On each pick screen the keyboard and every controller can steer, and whatever picks a player's fighter is that player's. One person picking for both on one controller gives player two the keyboard (or a second controller); picking for both on the keyboard, with no controller in use, splits the keyboard, a side each (see below). The arena screen says who is on what.
- **Armory**: buy and equip blades, finishes, grips and Final Cuts.
- **Options**: difficulty, rounds, round time, volume, screen shake, blade trails, graphics (drawing resolution) and model detail.

## The cast

| Fighter | Title | Style | Blade |
| --- | --- | --- | --- |
| Kaito Mura | The Last Ronin | Kendo | Katana |
| Valka Strand | The Red Viper | Fencing | Krystal Sword |
| Brick Malone | The Wrecking Ball | Hasso | Banana Broadsword |
| Ulrik Stormvald | The Berserker | Jodan | Plain Greatsword |
| Master Gorō | The Old Storm | Waki | Granite Sword |
| Roland Cross | The Crusader | Fencing | Marc's Sword |
| Dante Vale | The Undertaker | Waki | Magic Egg Sword |
| SPECTER | (robot) | Gedan | Madness Sword |

Met by clearing the Arcade, one more each time:

| Clears | Fighter | Title | Style | Weapon |
| --- | --- | --- | --- | --- |
| 1 | The Smith | Who Made the Swords (boss) | Hasso | Magic Egg Greatsword |
| 1 | Deacon Booker | The Morning Star | Hasso | Morningstar |
| 2 | Josie Cartwright | The Dust Devil | Gedan | Banana Broadsword |
| 3 | Kenta Oshiro | The Open Hand | Boxing | Bare Hands |
| 4 | Zeke Novak | The Kid | Kendo | Madness Greatsword |
| 5 | Lord Ashcombe | The Gentleman | Waki | Marc's Sword |
| 6 | Auntie Lin | The Teahouse Widow | Gedan | Granite Sword |
| 7 | Rosa Navarro | The Switchblade | Fencing | Twin Knives |
| 8 | Tommy Dugan | The Cleanup Hitter | Batter | Baseball Bat |
| 9 | Akane Shirai | The Drawn Blade | Iai | Katana |
| 10 | Hiroshi Tanaka | The Salaryman | Jodan | Katana |
| 11 | Walter Pruitt | The Club Champion | Gedan | Putter |

The Twin Knives, the Morningstar, the Baseball Bat, the Putter and Kenta's bare hands are signature weapons: theirs whoever plays them, and not sold in the Armory. (The Katana is a sword: it is sold there, and Kaito, Akane and Tanaka carry one.) With a knife in each hand every cut comes as a one-two, right then left, and a short blade darts further in to land. The Morningstar strikes with its head. Tommy swings the bat with both hands through the ball, bunts it out level, and turns toward you as he swings, as a kick or a fist does; Walter swings the putter by its head. Kenta fights with jabs, crosses, hooks and a spinning back kick, guards with his forearms, and finishes with a knife-hand chop.

## Fighting

Cuts, heavies, kicks and guards trade blows; a guard raised just as a cut arrives parries it and leaves the attacker open. A kick goes through any guard (punches and kicks are turned into as they are thrown, so the foot or fist lands on whoever is in front). Landing, taking and guarding cuts fill your **Edge**; when it is full, the **Edge Art** lets go a run of cuts that no guard can stop. The blow that wins the match puts the loser on their knees: press **Heavy** for your Final Cut, or bow and let them up.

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
| Pick in the menus | F or Enter | Enter |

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
- `node tools/probe.mjs` traces each move's blade path (`node tools/probe.mjs fists jab,cross boxing`: the fists', with `PAD=0.08` for a fist's width).
- `node tools/reach.mjs oshiro kaito` throws each of a fighter's moves at a foe standing still at each distance, and says when it lands.
- `?renderer=webgl` forces WebGL 2; `?lowres` draws at one pixel per CSS pixel.

The game takes the engine from its `main` branch on GitHub (see `package.json`). Progress is kept in one browser save slot.
