// The Clockwork Conservatory — shared stage constants and item catalogue.
// Every module reads sizes and item names from here so the painted
// scenes, the inventory strip and the journal never disagree.

export const STAGE = {
  width: 1280,
  height: 720,
  sceneBottom: 548,
  dialogueTop: 548,
  dialogueBottom: 634,
  toolbarTop: 634,
};

export const WALK = {
  minX: 56,
  maxX: 1224,
  minY: 408,
  maxY: 536,
  speed: 355,
};

export const SAVE_KEY = 'clockwork-conservatory-save-v1';

export const ITEMS = {
  tideChart: {
    name: 'Tide chart',
    short: 'Chart',
    look: 'Ink shells, stars and moons spiral around a drowned observatory. Someone has circled three symbols twice.',
  },
  emptyVial: {
    name: 'Empty vial',
    short: 'Vial',
    look: 'A thumb-sized glass vial. It smells faintly of rain and peppermint.',
  },
  moonwater: {
    name: 'Vial of moonwater',
    short: 'Moonwater',
    look: 'The water holds a crescent of light even when you turn it away from the moon.',
  },
  shears: {
    name: 'Pruning shears',
    short: 'Shears',
    look: 'Brass shears, sharp enough for vines and stubborn enough for small talk.',
  },
  amberLens: {
    name: 'Amber lens',
    short: 'Amber lens',
    look: 'A warm orange lens. Held up, it turns the whole room into late afternoon.',
  },
  tealLens: {
    name: 'Teal lens',
    short: 'Teal lens',
    look: 'A cool green-blue lens, still damp from the moonflower that guarded it.',
  },
  smudgedLens: {
    name: 'Smudged violet lens',
    short: 'Smudged lens',
    look: 'A violet lens under a century of fingerprints. It needs a proper cloth, not a sleeve.',
  },
  lensCloth: {
    name: 'Lens cloth',
    short: 'Lens cloth',
    look: 'Soft grey cloth stitched with a tiny telescope. Pell would approve of the corners.',
  },
  violetLens: {
    name: 'Violet lens',
    short: 'Violet lens',
    look: 'Polished violet glass. Stars through it wear small purple halos.',
  },
  brassCrank: {
    name: 'Brass crank',
    short: 'Crank',
    look: 'A heavy crank with a square socket and the word DAWN worn into the handle.',
  },
};

export const VERBS = [
  { id: 'walk', label: 'Walk' },
  { id: 'look', label: 'Look' },
  { id: 'talk', label: 'Talk' },
  { id: 'use', label: 'Use' },
];

export const RING_SYMBOLS = ['shell', 'star', 'moon', 'sun'];
export const RING_TARGET = ['star', 'moon', 'shell'];
export const DRAWER_CODE = ['shell', 'star', 'moon'];
export const VALVE_ORDER = ['red', 'gold', 'blue'];

export function clamp(value, low, high) {
  return Math.max(low, Math.min(high, value));
}

export function seeded(index, salt = 0) {
  const wave = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453;
  return wave - Math.floor(wave);
}

export function formatClock(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.floor(totalSeconds % 60);
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}
