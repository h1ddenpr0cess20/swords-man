/**
 * Where they fight: a round stone ring under one of the engine's moods (its light, sky, film and
 * weather), floored in one of its painted floors, with pillars and lanterns round it. The ring is
 * RING meters across the middle; the fighters are kept on it.
 */
import { FLOORS, tiled } from 'madness-engine/textures/painters';
import alps from 'madness-classics/moods/alps';
import egypt from 'madness-classics/moods/egypt';
import tokyo from 'madness-classics/moods/tokyo';
import horror from 'madness-classics/moods/horror';
import { WEATHER } from 'madness-engine/effects';

/** How far from the middle the fighters may go. */
export const RING = 5.6;

export const ARENAS = Object.freeze([
  {
    id: 'court', name: 'Lantern Court', blurb: 'A temple yard in Tokyo, under the last of the blossom.',
    mood: tokyo, weather: { ...WEATHER.petals, size: 0.035 }, floor: 'tatami', floorColor: '#a89070', ground: 'asphalt', groundColor: '#4a4650', stone: '#3a3440', pillar: '#a8282a',
    lantern: '#ffb46a',
    light: { hemi: 1.6, key: 1.9 },
  },
  {
    id: 'pass', name: 'High Pass', blurb: 'A shelf of rock above the cloud. Cold enough to keep the blades honest.',
    mood: alps, weather: { ...WEATHER.snow, size: 0.016, flakes: 700 }, floor: 'cobble', floorColor: '#c8ccd4', ground: 'snow', groundColor: '#e8eef6', stone: '#6a6e78', pillar: '#4a4e58',
    lantern: '#ffd8a0',
    light: { hemi: 1.5, key: 2.0 },
  },
  {
    id: 'temple', name: 'Sunken Temple', blurb: 'The sand has had most of it. Not the floor.',
    mood: egypt, floor: 'marble', floorColor: '#d8c8a0', ground: 'sand', groundColor: '#c8a870', stone: '#8a7250', pillar: '#c8b080',
    lantern: '#ffc070',
    light: { hemi: 1.5, key: 2.1 },
  },
  {
    id: 'yard', name: 'Graveyard', blurb: 'Where the swordsmen who lost are kept.',
    mood: horror, floor: 'cobble', floorColor: '#8a8a80', ground: 'mud', groundColor: '#4a4038', stone: '#3a3a3a', pillar: '#2e2e30',
    lantern: '#a8ffb0',
    light: { hemi: 1.9, key: 1.7 },
  },
]);

export const arenaById = (id) => ARENAS.find((a) => a.id === id) ?? ARENAS[0];

const painted = new Map();
/** A floor painter's maps, made once. */
function floorMaps(GFX, name) {
  if (!painted.has(name)) painted.set(name, (FLOORS[name] ?? FLOORS.concrete)(GFX));
  return painted.get(name);
}

/**
 * Builds arena `a` for `stage`: the ring and what stands round it. Returns `{ group, enter(),
 * leave(), update(time, focus) }`: `enter` puts it on the stage in its mood (light, sky, film).
 * Its music is its own (music.js, by its id); its weather is the mood's, at the size of the
 * fighters (the engine's weather is made for a camera much further off).
 */
export function buildArena(GFX, stage, a) {
  const group = new GFX.Group();
  group.name = `arena ${a.id}`;

  // The ring: a disc of floor on a stone plinth.
  const floor = floorMaps(GFX, a.floor);
  const disc = new GFX.Mesh(new GFX.CircleGeometry(RING + 0.6, 72), new GFX.MeshStandardMaterial({
    name: 'ring floor', color: new GFX.Color(a.floorColor), roughness: 0.75,
    map: tiled(GFX, floor.map, 7, 7), bumpMap: tiled(GFX, floor.bump, 7, 7), bumpScale: 0.5,
  }));
  disc.rotation.x = -Math.PI / 2;
  disc.receiveShadow = true;
  group.add(disc);
  const stoneMat = new GFX.MeshStandardMaterial({ name: 'ring stone', color: new GFX.Color(a.stone), roughness: 0.9 });
  const rim = new GFX.Mesh(new GFX.CylinderGeometry(RING + 0.9, RING + 1.25, 0.5, 72, 1, true), stoneMat);
  rim.position.y = -0.24;
  rim.receiveShadow = true;
  group.add(rim);
  const lip = new GFX.Mesh(new GFX.CylinderGeometry(RING + 0.9, RING + 0.9, 0.06, 72, 1, true), stoneMat);
  lip.position.y = 0.0;
  group.add(lip);
  const edge = new GFX.Mesh(new GFX.CircleGeometry(RING + 0.9, 72), stoneMat);
  edge.rotation.x = -Math.PI / 2;
  edge.position.y = -0.005;
  edge.receiveShadow = true;
  group.add(edge);

  // The ground round it, a step down.
  const ground = floorMaps(GFX, a.ground);
  const field = new GFX.Mesh(new GFX.CircleGeometry(80, 64), new GFX.MeshStandardMaterial({
    name: 'ground', color: new GFX.Color(a.groundColor), roughness: 0.95,
    map: tiled(GFX, ground.map, 50, 50), bumpMap: tiled(GFX, ground.bump, 50, 50), bumpScale: 0.6,
  }));
  field.rotation.x = -Math.PI / 2;
  field.position.y = -0.48;
  field.receiveShadow = true;
  group.add(field);

  // Pillars round it, each with a lantern.
  const pillarMat = new GFX.MeshStandardMaterial({ name: 'pillar', color: new GFX.Color(a.pillar), roughness: 0.7 });
  const capMat = new GFX.MeshStandardMaterial({ name: 'pillar cap', color: new GFX.Color(a.stone), roughness: 0.85 });
  const glowMat = new GFX.MeshStandardMaterial({ name: 'lantern', color: new GFX.Color('#000000'), emissive: new GFX.Color(a.lantern), emissiveIntensity: 2.2 });
  const pillarGeo = new GFX.CylinderGeometry(0.28, 0.34, 3.6, 16);
  const capGeo = new GFX.CylinderGeometry(0.46, 0.46, 0.22, 16);
  const lampGeo = new GFX.SphereGeometry(0.2, 16, 12);
  const lamps = [];
  const count = 8;
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2 + Math.PI / count;
    const r = RING + 2.6;
    const x = Math.sin(ang) * r, z = Math.cos(ang) * r;
    const pillar = new GFX.Mesh(pillarGeo, pillarMat);
    pillar.position.set(x, 1.32, z);
    pillar.castShadow = true;
    pillar.receiveShadow = true;
    group.add(pillar);
    for (const y of [-0.42, 3.15]) {
      const cap = new GFX.Mesh(capGeo, capMat);
      cap.position.set(x, y, z);
      group.add(cap);
    }
    const lamp = new GFX.Mesh(lampGeo, glowMat);
    lamp.position.set(x * 0.94, 2.6, z * 0.94);
    group.add(lamp);
    lamps.push({ x: x * 0.94, y: 2.6, z: z * 0.94, phase: i * 1.7 });
  }

  // The fixtures: the nearest lanterns lit for real.
  const slots = stage.fixtureLights;
  return {
    group,
    def: a,
    update(time, focus) {
      const near = lamps.map((l) => [(l.x - focus.x) ** 2 + (l.z - focus.z) ** 2, l]).sort((p, q) => p[0] - q[0]);
      slots.forEach((L, i) => {
        const l = near[i]?.[1];
        if (!l) { L.intensity = 0; return; }
        L.position.set(l.x, l.y, l.z);
        L.color.set(a.lantern);
        L.distance = 12;
        L.decay = 1.2;
        L.intensity = 3.2 * (0.9 + 0.1 * Math.sin(time * 7 + l.phase) * Math.sin(time * 4.3 + l.phase));
      });
    },
    /** Puts it on the stage, in its mood. */
    enter() {
      stage.setMood(a.mood);
      stage.hemi.intensity = a.light.hemi;
      stage.key.intensity = a.light.key;
      stage.scene.add(group);
    },
    leave() { stage.scene.remove(group); slots.forEach((L) => { L.intensity = 0; }); },
  };
}
