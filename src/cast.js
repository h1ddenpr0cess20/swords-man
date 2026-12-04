/**
 * The cast. Every fighter is one of the engine's two people: the human (people/human.js: a man
 * or a woman, shaped, dressed and groomed by the character creator's settings) or the robot
 * (people/robot.js: a standard or heavy build, in resin, metal or wood), so all of them move to
 * the same clips and hold the same swords.
 *
 * Each has a `stance` to fight from (one of the engine's sword stances), a chain of light cuts,
 * a heavy, a kick and an Edge Art (a run of moves that no guard stops), their own blade when the
 * computer plays them (a signature weapon, blades.js, is theirs whoever plays them), and how they fight: `health`, `speed` (on their feet), `power`, and the
 * computer's habits (`ai`: how often it presses, guards, sidesteps).
 *
 * Some are met only by clearing the Arcade: `unlock` is how many clears (by anyone) it takes.
 */
import { createHuman, createRobot } from 'madness-engine/people';

export const CAST = Object.freeze([
  {
    id: 'kaito', name: 'Kaito Mura', title: 'The Last Ronin', blurb: 'His master fell with the dojo. He has been cutting his way back to the man who burned it.',
    kind: 'human', sex: 'male', features: { build: 'athletic', muscle: 0.6, face: 'square', jaw: 0.6, chin: 0.3, cheekbones: 0.5, eyeShape: 'monolid', eyeTilt: 0.2, noseBridge: -0.4, scars: 'brow', stubble: 0.7 }, hair: 'ponytail', beard: 'stubble',
    outfit: ['briefs', 'giPants', 'giTop', 'belt'], look: { skin: '#eccaa8', iris: '#1c140e', hair: '#0e0b09', gi: '#16181e', belt: '#7a1418' },
    stance: 'kendo', chain: ['slash', 'thrust', 'men'], heavy: 'chop', kick: 'front-kick', art: ['men', 'whirl'],
    blade: 'katana', finish: { blade: 'steel', hilt: 'iron', grip: '#222a3a' },
    health: 100, speed: 1, power: 1, ai: { press: 0.5, guard: 0.6, side: 0.4 }, hue: '#4a7ad8',
  },
  {
    id: 'valka', name: 'Valka Strand', title: 'The Red Viper', blurb: 'Banned from every fencing hall in Europe for leaving the tips off. Has not missed them.',
    kind: 'human', sex: 'female', features: { build: 'athletic', cheekbones: 0.6, scars: 'cheek' }, hair: 'ponytail',
    outfit: ['briefs', 'bra', 'dressShirt', 'trousers', 'dressBelt', 'boots'], look: { skin: '#f1d3bf', iris: '#3a6a5a', hair: '#7a1a10', poplin: '#16161a', wool: '#1d1d22', beltLeather: '#3a0e10', boot: '#121012' },
    stance: 'fencing', chain: ['thrust', 'slash', 'thrust'], heavy: 'lunge', kick: 'side-kick', art: ['riposte', 'lunge'],
    blade: 'krystal', finish: { blade: 'platinum', hilt: 'silver', grip: '#4a0e14' },
    health: 92, speed: 1.12, power: 0.95, ai: { press: 0.65, guard: 0.45, side: 0.6 }, hue: '#d83a3a',
  },
  {
    id: 'brick', name: 'Brick Malone', title: 'The Wrecking Ball', blurb: 'Bare-knuckle champion of six prisons. Picked up a sword because fists stopped being enough.',
    kind: 'human', sex: 'male', features: { build: 'stocky', muscle: 1, shoulders: 0.8, neck: 0.8, face: 'square', jaw: 0.9, chin: 0.5, scars: 'lip' }, hair: 'buzz', beard: 'full',
    outfit: ['briefs', 'tshirt', 'jeans', 'dressBelt', 'boots'], look: { skin: '#edc2a2', iris: '#4a6a7a', hair: '#7a3a1a', shirt: '#141416', denim: '#3a4252', beltLeather: '#1a1210', boot: '#2a2018' },
    stance: 'hasso', chain: ['slash', 'sweep', 'smite'], heavy: 'smite', kick: 'back-kick', art: ['whirl', 'smite'],
    blade: 'banana', finish: { blade: 'iron', hilt: 'brass', grip: '#2b1b12' },
    health: 108, speed: 0.96, power: 1.1, ai: { press: 0.75, guard: 0.35, side: 0.3 }, hue: '#e8862a',
  },
  {
    id: 'ulrik', name: 'Ulrik Stormvald', title: 'The Berserker', blurb: 'Came down from the fjords with a claymore and no shirt. The cold never bothered him. Neither does pain.',
    kind: 'human', sex: 'male', features: { build: 'athletic', muscle: 1, shoulders: 0.9, chest: 0.6, neck: 0.6, height: 0.6, face: 'square', jaw: 0.8, chin: 0.4, scars: 'eye', tattoo: 'runes' }, hair: 'long', beard: 'long',
    outfit: ['briefs', 'trousers', 'dressBelt', 'boots'], look: { skin: '#f0cdb4', iris: '#5a8ab0', hair: '#c8a060', wool: '#2a241e', beltLeather: '#3a2414', boot: '#2a1e14' },
    stance: 'jodan', chain: ['men', 'slash', 'thrust'], heavy: 'chop', kick: 'side-kick', art: ['smite', 'chop'],
    blade: 'plain-great', finish: { blade: 'iron', hilt: 'steel', grip: '#2b1b12' },
    health: 125, speed: 0.86, power: 1.15, ai: { press: 0.6, guard: 0.4, side: 0.2 }, hue: '#5a8ab0',
  },

  {
    id: 'goro', name: 'Master Gor\u014d', title: 'The Old Storm', blurb: 'Sixty years on the mountain, teaching the sword to those who could find him. Now the sword has come looking for him.',
    kind: 'human', sex: 'male', features: { build: 'athletic', muscle: 0.3, weight: -0.2, age: 1, face: 'long', jaw: 0.1, cheekbones: 0.6, eyeShape: 'monolid', eyeTilt: 0.35, noseBridge: -0.6, noseShape: 'broad', mouthShape: 'thin', brows: 'natural' }, hair: 'balding', beard: 'long',
    outfit: ['briefs', 'giPants', 'giTop', 'belt'], look: { skin: '#e8c49c', iris: '#2a1e16', hair: '#eeeae2', gi: '#2a2622', belt: '#141416' },
    stance: 'waki', chain: ['sweep', 'slash', 'thrust'], heavy: 'chop', kick: 'front-kick', art: ['sweep', 'whirl'],
    blade: 'granite', finish: { blade: 'steel', hilt: 'pewter', grip: '#101010' },
    health: 112, speed: 0.94, power: 1.08, ai: { press: 0.4, guard: 0.75, side: 0.35 }, hue: '#c8b48a'
  },
  {
    id: 'roland', name: 'Roland Cross', title: 'The Crusader', blurb: 'Last of an order of knights sworn to guard the Smith\'s forge. He failed once. He will not fail again.',
    kind: 'human', sex: 'male', features: { build: 'athletic', muscle: 0.5, height: 0.4, face: 'long', jaw: 0.7, chin: 0.6, cheekbones: 0.5, scars: 'brow' }, hair: 'longSide', beard: 'chevron',
    outfit: ['briefs', 'dressShirt', 'trousers', 'dressBelt', 'boots'], look: { skin: '#f2d2bc', iris: '#4a6a8a', hair: '#5a3a22', poplin: '#ece6d8', wool: '#262a34', beltLeather: '#2b1b12', boot: '#1e1610' },
    stance: 'fencing', chain: ['slash', 'thrust', 'smite'], heavy: 'riposte', kick: 'side-kick', art: ['riposte', 'whirl'],
    blade: 'marcs', finish: { blade: 'silver', hilt: 'gold', grip: '#4a0e14' },
    health: 100, speed: 1.06, power: 1.02, ai: { press: 0.6, guard: 0.55, side: 0.55 }, hue: '#e8c050',
  },

  {
    id: 'dante', name: 'Dante Vale', title: 'The Undertaker', blurb: 'A hired blade who dresses for the funeral before the job. Saves time.',
    kind: 'human', sex: 'male', features: { build: 'athletic', muscle: 0.3, jaw: 0.6, cheekbones: 0.7, scars: 'cheek', stubble: 0.5 }, hair: 'slickBack', beard: 'vanDyke',
    outfit: ['briefs', 'dressShirt', 'trousers', 'dressBelt', 'boots'], look: { skin: '#f0d0b8', iris: '#2a3a4a', hair: '#0f0d0c', poplin: '#1a1a1e', wool: '#121216', beltLeather: '#141012', boot: '#0e0c0c' },
    stance: 'waki', chain: ['sweep', 'rising', 'slash'], heavy: 'lunge', kick: 'front-kick', art: ['sweep', 'lunge'],
    blade: 'egg', finish: { blade: 'silver', hilt: 'gold', grip: '#141414' },
    health: 96, speed: 1.12, power: 0.98, ai: { press: 0.7, guard: 0.4, side: 0.7 }, hue: '#9a6ae8',
  },
  {
    id: 'rosa', name: 'Rosa Navarro', title: 'The Switchblade', blurb: 'Raised in the back streets of Seville by a family that settles things up close. Two knives, no wasted motion.',
    kind: 'human', sex: 'female', features: { build: 'slim', muscle: 0.4, height: -0.2, face: 'heart', cheekbones: 0.7, eyeShape: 'almond', scars: 'lip', freckles: 0.2 }, hair: 'undercut',
    outfit: ['briefs', 'bra', 'tank', 'jeans', 'dressBelt', 'boots'], look: { skin: '#e2b48e', iris: '#3a2416', hair: '#1a0e0a', tank: '#5a1030', denim: '#1e2230', beltLeather: '#141012', boot: '#141012' },
    stance: 'fencing', chain: ['slash', 'thrust', 'slash'], heavy: 'smite', kick: 'side-kick', art: ['thrust', 'whirl', 'slash'],
    blade: 'twin-knives', finish: { blade: 'chrome', hilt: 'titanium', grip: '#141414' },
    health: 100, speed: 1.08, power: 1.1, ai: { press: 0.8, guard: 0.35, side: 0.75 }, hue: '#e83a8a', unlock: 7,
  },
  {
    id: 'deacon', name: 'Deacon Booker', title: 'The Morning Star', blurb: 'Thirty years preaching hellfire from the pulpit. Then he found something that makes the point quicker.',
    kind: 'human', sex: 'male', features: { build: 'heavy', muscle: 1, height: 0.9, shoulders: 1, chest: 0.7, neck: 0.8, belly: 0.3, face: 'square', jaw: 0.8, chin: 0.4, noseShape: 'broad', mouthShape: 'full', age: 0.5, brows: 'natural' }, hair: 'caesar', beard: 'full',
    outfit: ['briefs', 'dressShirt', 'tie', 'trousers', 'dressBelt', 'dressShoes'], look: { skin: '#5a3726', iris: '#1c110a', hair: '#1a1410', poplin: '#e8e4da', tie: '#5a1418', wool: '#16161a', beltLeather: '#120e0c', dressShoe: '#0e0c0c' },
    stance: 'hasso', chain: ['slash', 'smite', 'sweep'], heavy: 'chop', kick: 'front-kick', art: ['smite', 'whirl', 'chop'],
    blade: 'morningstar', finish: { blade: 'iron', hilt: 'iron', grip: '#2b1b12' },
    health: 132, speed: 0.86, power: 1.12, ai: { press: 0.6, guard: 0.6, side: 0.25 }, hue: '#b8902a', unlock: 1,
  },
  {
    id: 'josie', name: 'Josie Cartwright', title: 'The Dust Devil', blurb: 'Left her six-gun at the border. A sword never runs out of bullets.',
    kind: 'human', sex: 'female', features: { build: 'athletic', muscle: 0.4, face: 'oval', cheekbones: 0.5, eyeShape: 'upturned', freckles: 0.6, scars: 'brow' }, hair: 'longBangs',
    outfit: ['briefs', 'bra', 'dressShirt', 'jeans', 'dressBelt', 'boots', 'cowboy'], look: { skin: '#f0c8a6', iris: '#5a7a4a', hair: '#b06a2a', poplin: '#8a4a2a', denim: '#3e4a62', beltLeather: '#5a3a1e', boot: '#5a3a22', cowboyFelt: '#6a4a2e', hatBand: '#2a1a10' },
    stance: 'gedan', chain: ['rising', 'slash', 'thrust'], heavy: 'lunge', kick: 'front-kick', art: ['rising', 'lunge'],
    blade: 'banana', finish: { blade: 'bronze', hilt: 'brass', grip: '#633b2c' },
    health: 98, speed: 1.1, power: 1, ai: { press: 0.55, guard: 0.5, side: 0.65 }, hue: '#d8783a', unlock: 2,
  },
  {
    id: 'zeke', name: 'Zeke Novak', title: 'The Kid', blurb: 'Seventeen, broke, and carrying a greatsword he found in a skip. Swings it like he has nothing to lose.',
    kind: 'human', sex: 'male', features: { build: 'slim', muscle: 0.2, height: 0.1, weight: -0.3, face: 'long', jaw: 0.2, cheekbones: 0.4, eyeShape: 'hooded', scars: 'cheek' }, hair: 'mohawk',
    outfit: ['briefs', 'tshirt', 'hoodie', 'jeans', 'sneakers'], look: { skin: '#f2d6c4', iris: '#4a7a9a', hair: '#2ad84a', shirt: '#141414', hoodie: '#2a2a32', denim: '#2a2e3a', shoe: '#e8e8e8', sole: '#e8e8e8' },
    stance: 'kendo', chain: ['slash', 'rising', 'smite'], heavy: 'chop', kick: 'back-kick', art: ['whirl', 'smite', 'chop'],
    blade: 'madness-great', finish: { blade: 'rose gold', hilt: 'rose gold', grip: '#ffffff' },
    health: 94, speed: 1.06, power: 1.05, ai: { press: 0.85, guard: 0.3, side: 0.4 }, hue: '#3ae85a', unlock: 4,
  },
  {
    id: 'ashcombe', name: 'Lord Ashcombe', title: 'The Gentleman', blurb: 'Eleventh Earl of somewhere damp. Has never lost a duel, or his temper, or his hat.',
    kind: 'human', sex: 'male', features: { build: 'average', height: 0.5, face: 'long', jaw: 0.4, chin: 0.6, cheekbones: 0.6, noseShape: 'aquiline', mouthShape: 'thin', age: 0.6, brows: 'natural' }, hair: 'sidePart', beard: 'handlebar',
    outfit: ['briefs', 'dressShirt', 'tie', 'trousers', 'dressBelt', 'blazerButtoned', 'dressShoes', 'topHat'], look: { skin: '#f2d8c8', iris: '#5a6a7a', hair: '#8a8278', poplin: '#f2eee4', tie: '#1a2a4a', wool: '#1c1c22', beltLeather: '#141012', dressShoe: '#0e0c0c', topHatFelt: '#121214', hatBand: '#3a0e12' },
    stance: 'waki', chain: ['thrust', 'sweep', 'thrust'], heavy: 'riposte', kick: 'side-kick', art: ['riposte', 'lunge'],
    blade: 'marcs', finish: { blade: 'silver', hilt: 'silver', grip: '#141414' },
    health: 96, speed: 1.08, power: 1.02, ai: { press: 0.45, guard: 0.7, side: 0.55 }, hue: '#8a9ab8', unlock: 5,
  },
  {
    id: 'lin', name: 'Auntie Lin', title: 'The Teahouse Widow', blurb: 'Pours tea for anyone. Pours it over the ones who come looking for trouble, and then the sword comes out.',
    kind: 'human', sex: 'female', features: { build: 'slim', muscle: 0.2, height: -0.5, age: 1, face: 'round', cheekbones: 0.5, eyeShape: 'monolid', eyeTilt: 0.2, noseBridge: -0.4, mouthShape: 'thin' }, hair: 'bob',
    outfit: ['briefs', 'bra', 'giPants', 'giTop', 'belt', 'sneakers'], look: { skin: '#ecd0b4', iris: '#2a1e16', hair: '#d8d4cc', gi: '#2a3a5a', belt: '#c8a040', shoe: '#141414', sole: '#2a2a2a' },
    stance: 'gedan', chain: ['sweep', 'rising', 'thrust'], heavy: 'whirl', kick: 'side-kick', art: ['sweep', 'whirl', 'rising'],
    blade: 'granite', finish: { blade: 'steel', hilt: 'pewter', grip: '#101010' },
    health: 90, speed: 1.14, power: 0.98, ai: { press: 0.5, guard: 0.7, side: 0.7 }, hue: '#5a8ad8', unlock: 6,
  },
  {
    id: 'oshiro', name: 'Kenta Oshiro', title: 'The Open Hand', blurb: 'Karate means the empty hand. Men keep bringing swords to his dojo anyway. He keeps sending them home without.',
    kind: 'human', sex: 'male', features: { build: 'athletic', muscle: 1, shoulders: 0.8, chest: 0.6, neck: 0.7, waist: -0.3, face: 'square', jaw: 0.7, chin: 0.3, cheekbones: 0.6, eyeShape: 'monolid', noseShape: 'broad', scars: 'eye', age: 0.5, brows: 'natural' }, hair: 'buzz', beard: 'stubble',
    outfit: ['briefs', 'giPants', 'giTop', 'belt'], look: { skin: '#dcae86', iris: '#1c140e', hair: '#141210', gi: '#e8701a', belt: '#121212' },
    stance: 'boxing', chain: ['jab', 'cross', 'hook'], heavy: 'spin-kick', kick: 'front-kick', art: ['jab', 'cross', 'hook', 'spin-kick'],
    blade: 'fists', finish: { blade: 'steel', hilt: 'steel' },
    health: 130, speed: 1.1, power: 1.3, ai: { press: 0.75, guard: 0.6, side: 0.5 }, hue: '#ff7a1a', unlock: 3,
  },
  {
    id: 'dugan', name: 'Tommy Dugan', title: 'The Cleanup Hitter', blurb: 'Eighteen seasons in the minors and one grudge against a curveball. Came to swing for the fences. The fences keep getting in the way.',
    kind: 'human', sex: 'male', features: { build: 'athletic', muscle: 0.8, shoulders: 0.7, chest: 0.4, neck: 0.6, face: 'square', jaw: 0.7, chin: 0.5, scars: 'brow', stubble: 0.5 }, hair: 'crew', beard: 'stubble',
    outfit: ['briefs', 'dressShirt', 'giPants', 'dressBelt', 'sneakers', 'cap'], look: { skin: '#eac4a4', iris: '#4a6a3a', hair: '#3a2616', poplin: '#efe9dc', gi: '#e6e1d3', beltLeather: '#1c1c22', shoe: '#141414', sole: '#e8e8e8', cap: '#1a2a5a' },
    stance: 'batter', chain: ['bunt', 'swing', 'swing'], heavy: 'homer', kick: 'front-kick', art: ['swing', 'bunt', 'homer'],
    blade: 'bat', finish: { blade: 'steel', hilt: 'steel', grip: '#141414', species: 'ash', stain: '#5b3a1e' },
    health: 118, speed: 0.94, power: 1.12, ai: { press: 0.65, guard: 0.4, side: 0.3 }, hue: '#2f8f5b', unlock: 8,
  },
  {
    id: 'akane', name: 'Akane Shirai', title: 'The Drawn Blade', blurb: 'Her family has drawn the sword for four hundred years. Nobody has seen it drawn twice.',
    kind: 'human', sex: 'female', features: { build: 'slim', muscle: 0.35, height: 0.1, face: 'oval', cheekbones: 0.5, eyeShape: 'almond', eyeTilt: 0.2, noseBridge: -0.3 }, hair: 'shoulder',
    outfit: ['briefs', 'dressShirt', 'giPants', 'belt'], look: { skin: '#f2d6c0', iris: '#241812', hair: '#14100e', poplin: '#f4f1ea', gi: '#1b2230', belt: '#141416' },
    stance: 'iai', chain: ['sweep', 'slash', 'rising'], heavy: 'chop', kick: 'front-kick', art: ['slash', 'rising', 'men'],
    blade: 'katana', finish: { blade: 'steel', hilt: 'brass', grip: '#141414' },
    health: 94, speed: 1.12, power: 1.02, ai: { press: 0.55, guard: 0.6, side: 0.65 }, hue: '#d8d0c0', unlock: 9,
  },
  {
    id: 'tanaka', name: 'Hiroshi Tanaka', title: 'The Salaryman', blurb: 'Twenty-six years in accounts payable. Yesterday they gave him a clock. Today he is borrowing the katana from the lobby.',
    kind: 'human', sex: 'male', features: { build: 'average', weight: -0.2, age: 0.7, face: 'long', jaw: 0.3, cheekbones: 0.5, eyeShape: 'monolid', eyeTilt: 0.15, noseBridge: -0.4, mouthShape: 'thin', brows: 'natural' }, hair: 'sidePart',
    outfit: ['briefs', 'dressShirt', 'tie', 'trousers', 'dressBelt', 'dressShoes'], look: { skin: '#e6c4a0', iris: '#1c140e', hair: '#2a2826', poplin: '#e8eef2', tie: '#3a5a8a', wool: '#26282e', beltLeather: '#141012', dressShoe: '#0e0c0c' },
    stance: 'jodan', chain: ['men', 'slash', 'men'], heavy: 'smite', kick: 'front-kick', art: ['men', 'smite', 'whirl'],
    blade: 'katana', finish: { blade: 'iron', hilt: 'iron', grip: '#7a1f24' },
    health: 100, speed: 1, power: 1.04, ai: { press: 0.5, guard: 0.65, side: 0.4 }, hue: '#5a7aa8', unlock: 10,
  },
  {
    id: 'pruitt', name: 'Walter Pruitt', title: 'The Club Champion', blurb: 'Seventy-three, three times senior club champion, and tired of being told the putter is not a weapon. Nobody has proved him wrong yet.',
    kind: 'human', sex: 'male', features: { build: 'average', weight: 0.4, age: 1, face: 'long', jaw: 0.2, chin: 0.3, noseShape: 'broad', mouthShape: 'thin', brows: 'natural' }, hair: 'balding', beard: 'walrus',
    outfit: ['briefs', 'socks', 'dressShirt', 'sweater', 'trousers', 'dressShoes', 'cap'], look: { skin: '#f0cdb4', iris: '#6a8aa0', hair: '#eeeae2', poplin: '#f4f0e4', knit: '#e6c75a', knitRib: '#e6c75a', knitRibTrim: '#e6c75a', wool: '#5a8a4a', beltLeather: '#f0ece0', dressShoe: '#f2f0ea', cap: '#f4f0e4' },
    stance: 'gedan', chain: ['sweep', 'rising', 'slash'], heavy: 'whirl', kick: 'front-kick', art: ['sweep', 'rising', 'whirl'],
    blade: 'putter', finish: { blade: 'chrome', hilt: 'steel', grip: '#1f1f24', head: 'blade' },
    health: 104, speed: 0.9, power: 1.1, ai: { press: 0.45, guard: 0.7, side: 0.3 }, hue: '#7ab84a', unlock: 11,
  },
  {
    id: 'specter', name: 'SPECTER', title: 'Black Ops Frame', blurb: 'A prototype that killed its handlers on day one. Nobody has seen it coming since.',
    kind: 'robot', build: 'standard', shell: 'resin', resin: 'black', trim: 'black', frame: 'titanium', accent: '#ff2a3a',
    stance: 'gedan', chain: ['rising', 'slash', 'thrust'], heavy: 'smite', kick: 'front-kick', art: ['whirl', 'rising'],
    blade: 'madness', finish: { blade: 'chrome', hilt: 'titanium', grip: '#141414' },
    health: 100, speed: 1.04, power: 1, ai: { press: 0.55, guard: 0.55, side: 0.5 }, hue: '#ff2a3a',
  },
  {
    id: 'smith', name: 'The Smith', title: 'Who Made the Swords', blurb: 'Every blade in the armory came off its anvil. It wants them back.',
    kind: 'robot', build: 'heavy', shell: 'metal', metal: 'chrome', trim: 'black', frame: 'gold', accent: '#ffb02a',
    stance: 'hasso', chain: ['slash', 'men', 'sweep'], heavy: 'smite', kick: 'side-kick', art: ['whirl', 'smite', 'chop'],
    blade: 'egg-great', finish: { blade: 'silver', hilt: 'gold', grip: '#c0c0c0' },
    health: 140, speed: 0.95, power: 1.2, ai: { press: 0.65, guard: 0.7, side: 0.5 }, hue: '#ffb02a', boss: true, unlock: 1,
  },
]);

export const castById = (id) => CAST.find((c) => c.id === id) ?? CAST[0];

/** Whether fighter `c` can be played (and met in the Arcade) after `clears` Arcade clears. */
export const isUnlocked = (c, clears) => (c.unlock ?? 0) <= clears;

/** Builds character `c`'s body: the engine's human or robot, dressed and finished as they are. */
export function buildBody(GFX, c, { detail = 1 } = {}) {
  if (c.kind === 'robot') {
    return createRobot(GFX, { build: c.build, shell: c.shell, color: c.resin, metal: c.metal, trim: c.trim, frame: c.frame, accent: c.accent, detail });
  }
  return createHuman(GFX, {
    sex: c.sex, detail, features: c.features, outfit: c.outfit, look: c.look,
    hair: c.hair ?? null, beard: c.sex === 'male' ? c.beard ?? null : undefined, glasses: c.glasses ?? null,
  });
}
