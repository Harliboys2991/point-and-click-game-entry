// The Clockwork Conservatory — story geography.
// Scenes, usable hotspots, objectives and progressive hints live here;
// main.js owns the rules that change them, art.js owns how they look.

export const SCENES = {
  conservatory: {
    name: 'The Clockwork Conservatory',
    mood: 'Glass, brass and sleeping flowers under a stopped dawn.',
  },
  archive: {
    name: 'The Flooded Archive',
    mood: 'Every book here remembers a different tide.',
  },
  greenhouse: {
    name: 'The Moonpool Greenhouse',
    mood: 'The plants are listening for rain that fell a hundred years ago.',
  },
  gearroom: {
    name: 'The Gear Room',
    mood: 'Warm iron, patient valves, and a lift that dreams of the roof.',
  },
  rooftop: {
    name: 'The Rooftop Observatory',
    mood: 'The sky is holding its breath between night and morning.',
  },
};

// Each hotspot: a painted rectangle, where Mira stands to use it,
// and the verb the cursor promises when it hovers there.
export const HOTSPOTS = {
  conservatory: [
    { id: 'archiveDoor', label: 'Archive door', verb: 'Walk', x: 18, y: 238, w: 104, h: 292, walkX: 150, walkY: 512 },
    { id: 'bench', label: 'Potting bench', verb: 'Use', x: 148, y: 382, w: 238, h: 104, walkX: 292, walkY: 516 },
    { id: 'orrery', label: 'Dawn orrery', verb: 'Use', x: 512, y: 150, w: 282, h: 306, walkX: 650, walkY: 520 },
    { id: 'mothConservatory', label: 'Brass moth', verb: 'Look', x: 356, y: 286, w: 54, h: 54, walkX: 386, walkY: 500 },
    { id: 'pell', label: 'Pell, brass gardener', verb: 'Talk', x: 872, y: 272, w: 118, h: 238, walkX: 842, walkY: 516 },
    { id: 'seedlings', label: 'Sleeping seedlings', verb: 'Use', x: 1024, y: 398, w: 176, h: 96, walkX: 1086, walkY: 524 },
    { id: 'greenhouseArch', label: 'Greenhouse arch', verb: 'Walk', x: 1162, y: 214, w: 104, h: 316, walkX: 1136, walkY: 512 },
  ],
  archive: [
    { id: 'gearDoor', label: 'Iron gear door', verb: 'Walk', x: 16, y: 226, w: 108, h: 304, walkX: 152, walkY: 512 },
    { id: 'globe', label: 'Celestial globe', verb: 'Use', x: 176, y: 252, w: 190, h: 238, walkX: 286, walkY: 518 },
    { id: 'shelves', label: 'Tide shelves', verb: 'Look', x: 404, y: 104, w: 470, h: 196, walkX: 640, walkY: 500 },
    { id: 'tideTable', label: 'Tide table', verb: 'Use', x: 486, y: 356, w: 308, h: 118, walkX: 640, walkY: 524 },
    { id: 'drawer', label: 'Symbol drawer', verb: 'Use', x: 872, y: 226, w: 252, h: 244, walkX: 996, walkY: 520 },
    { id: 'mothArchive', label: 'Brass moth', verb: 'Look', x: 824, y: 158, w: 52, h: 52, walkX: 850, walkY: 496 },
    { id: 'conservatoryDoor', label: 'Conservatory door', verb: 'Walk', x: 1158, y: 226, w: 108, h: 304, walkX: 1128, walkY: 512 },
  ],
  greenhouse: [
    { id: 'conservatoryArch', label: 'Conservatory arch', verb: 'Walk', x: 16, y: 214, w: 104, h: 316, walkX: 148, walkY: 512 },
    { id: 'vine', label: 'Silver vine', verb: 'Use', x: 196, y: 176, w: 250, h: 268, walkX: 330, walkY: 516 },
    { id: 'moonflower', label: 'Moonflower', verb: 'Use', x: 548, y: 206, w: 220, h: 268, walkX: 650, walkY: 524 },
    { id: 'mirror', label: 'Rain mirror', verb: 'Look', x: 826, y: 190, w: 150, h: 252, walkX: 900, walkY: 518 },
    { id: 'moonpool', label: 'Moonpool', verb: 'Use', x: 986, y: 392, w: 238, h: 104, walkX: 1088, walkY: 526 },
  ],
  gearroom: [
    { id: 'archiveIronDoor', label: 'Archive door', verb: 'Walk', x: 16, y: 226, w: 108, h: 304, walkX: 152, walkY: 512 },
    { id: 'pump', label: 'Mainspring winch', verb: 'Use', x: 176, y: 292, w: 318, h: 198, walkX: 340, walkY: 524 },
    { id: 'locker', label: 'Tool locker', verb: 'Use', x: 540, y: 226, w: 150, h: 264, walkX: 618, walkY: 522 },
    { id: 'valveRed', label: 'Red valve', verb: 'Use', x: 756, y: 252, w: 96, h: 150, walkX: 804, walkY: 520 },
    { id: 'valveGold', label: 'Gold valve', verb: 'Use', x: 872, y: 252, w: 96, h: 150, walkX: 920, walkY: 520 },
    { id: 'valveBlue', label: 'Blue valve', verb: 'Use', x: 988, y: 252, w: 96, h: 150, walkX: 1036, walkY: 520 },
    { id: 'lift', label: 'Roof lift', verb: 'Walk', x: 1120, y: 196, w: 142, h: 334, walkX: 1120, walkY: 520 },
  ],
  rooftop: [
    { id: 'liftDown', label: 'Lift down', verb: 'Walk', x: 54, y: 252, w: 142, h: 278, walkX: 190, walkY: 518 },
    { id: 'telescope', label: 'Dawn telescope', verb: 'Look', x: 330, y: 196, w: 330, h: 274, walkX: 500, walkY: 524 },
    { id: 'lensArray', label: 'Lens array', verb: 'Use', x: 756, y: 226, w: 236, h: 244, walkX: 874, walkY: 524 },
    { id: 'constellation', label: 'Held constellation', verb: 'Look', x: 1018, y: 96, w: 220, h: 170, walkX: 1080, walkY: 512 },
    { id: 'mothRooftop', label: 'Brass moth', verb: 'Look', x: 664, y: 224, w: 54, h: 54, walkX: 690, walkY: 510 },
  ],
};

export function objectiveFor(flags) {
  if (flags.ending) return 'The conservatory has chosen its morning.';
  if (flags.ringsAligned) return 'Choose what the dawn should do.';
  if (flags.lensesInstalled >= 3 && flags.wound) return 'Align the orrery rings: star, moon, shell.';
  if (flags.lensesInstalled >= 3) return 'Wind the mainspring in the gear room.';
  if (flags.lensCount > 0) return `Find the dawn lenses (${flags.lensesInstalled + flags.lensCount} of 3 accounted for).`;
  if (flags.metPell) return 'Recover the three dawn lenses and wake the orrery.';
  return 'Talk to Pell, the brass gardener.';
}

export function hintFor(flags, inventory) {
  const has = (id) => inventory.includes(id);
  if (!flags.metPell) return 'Pell is standing by the seedlings. Brass gardeners remember everything, including hints.';
  if (!has('shears') && !flags.vineCut) return 'Something useful is glinting on the potting bench, left of the orrery.';
  if (!flags.vineCut) return 'The silver vine in the greenhouse is holding something amber. Shears were invented for this.';
  if (!flags.flowerBloomed) {
    return has('moonwater')
      ? 'The moonflower bud is thirsty in a very specific, lunar way.'
      : 'Fill the vial at the moonpool, then water the moonflower bud.';
  }
  if (!flags.drawerOpen) {
    return flags.chartRead
      ? 'The drawer wants the tide symbols in the order the chart circles them.'
      : 'Your tide chart belongs on the archive tide table. Charts love tables.';
  }
  if (!flags.violetPolished && !flags.lensesInstalled) {
    if (has('smudgedLens') && has('lensCloth')) return 'Select the lens cloth, then click the smudged lens in your inventory.';
    if (has('smudgedLens')) return 'A smudged lens needs a proper cloth. Tool lockers keep such things.';
    return 'The celestial globe in the archive is hiding a violet secret.';
  }
  if (!flags.valvesDone) return 'Valves like an order: red for rust, gold for morning, blue for the tide. Pell taught me that.';
  if (!flags.wound) return 'The brass crank fits the mainspring winch in the gear room. Turn it like you mean dawn.';
  if (flags.lensesInstalled < 3) return 'Carry the lenses to the dawn orrery in the conservatory and click it.';
  if (!flags.ringsAligned) return 'Click each orrery ring to turn its symbol. The chart circled star, moon, shell.';
  return 'The choice is yours now. Pell will remember it either way.';
}

export const OPENING_LINES = [
  ['Mira', 'One stopped dawn, one brass gardener, and an orrery missing its eyes.'],
  ['Pell', 'You came back before sunrise, Mira. That is either loyalty or poor scheduling.'],
  ['Mira', 'Then let us fix the schedule.'],
];
