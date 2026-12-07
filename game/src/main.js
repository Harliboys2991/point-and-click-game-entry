// The Clockwork Conservatory — game engine and puzzle rules.
// A complete point-and-click adventure: walk Mira between five painted
// scenes, talk to Pell the brass gardener (who remembers what you do),
// combine inventory objects, solve symbol and valve puzzles, recover
// three dawn lenses, align the orrery rings, and choose the ending.

import { ITEMS, RING_SYMBOLS, RING_TARGET, DRAWER_CODE, SAVE_KEY, STAGE, VALVE_ORDER, VERBS, WALK, clamp, formatClock } from './config.js';
import { HOTSPOTS, OPENING_LINES, SCENES, hintFor, objectiveFor } from './story.js';
import { drawHotspotGlow, drawItemIcon, drawMira, drawPell, drawSymbol, paintScene, roundedPath } from './art.js';
import { ConservatoryAudio } from './audio.js';
import { applyShotPreset, shotFromLocation } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');
const audio = new ConservatoryAudio();

function freshFlags() {
  return {
    metPell: false,
    vineCut: false,
    flowerBloomed: false,
    tealTaken: false,
    chartRead: false,
    drawerOpen: false,
    globeOpened: false,
    lockerOpen: false,
    violetPolished: false,
    seedlingsWatered: false,
    valvesDone: false,
    valveProgress: 0,
    wound: false,
    lensesInstalled: 0,
    lensCount: 0,
    ringsAligned: false,
    ending: '',
    mothConservatory: false,
    mothArchive: false,
    mothRooftop: false,
    moths: 0,
    shelfReads: 0,
    pellTalks: 0,
  };
}

function freshState() {
  return {
    mode: 'title',
    shot: '',
    scene: 'conservatory',
    mira: { x: 430, y: 522, facing: 1, target: null, pending: null },
    inventory: ['tideChart', 'emptyVial'],
    selectedItem: '',
    verb: 'use',
    flags: freshFlags(),
    dialogue: { speaker: 'Mira', text: OPENING_LINES[0][1], choices: [] },
    hover: null,
    focusIndex: -1,
    mouse: { x: 640, y: 360 },
    regions: [],
    transition: null,
    drawerProgress: [],
    rings: ['shell', 'shell', 'moon'],
    hintsUsed: 0,
    elapsed: 0,
    startedAt: 0,
    lastInventoryClick: { id: '', at: 0 },
    walkPhase: 0,
    stepAt: 0,
  };
}

let state = freshState();
const shot = shotFromLocation(window.location);
if (shot) applyShotPreset(state, shot);

function say(speaker, text, choices = []) {
  state.dialogue = { speaker, text, choices };
  statusLine.textContent = `${speaker}: ${text}`;
}

function syncLensCount() {
  if (state.shot) return;
  state.flags.lensCount = state.inventory.filter((id) => ['amberLens', 'tealLens', 'violetLens'].includes(id)).length;
}

function hasItem(id) {
  return state.inventory.includes(id);
}

function addItem(id) {
  if (!hasItem(id)) state.inventory.push(id);
  syncLensCount();
}

function removeItem(id) {
  state.inventory = state.inventory.filter((item) => item !== id);
  if (state.selectedItem === id) state.selectedItem = '';
  syncLensCount();
}

function replaceItem(from, to) {
  const index = state.inventory.indexOf(from);
  if (index >= 0) state.inventory[index] = to;
  if (state.selectedItem === from) state.selectedItem = to;
  syncLensCount();
}

function objective() {
  syncLensCount();
  return objectiveFor(state.flags);
}

function beginGame() {
  audio.ensureStarted();
  audio.click();
  const keepShot = state.shot;
  state = freshState();
  state.shot = keepShot;
  state.mode = 'play';
  state.startedAt = performance.now();
  say(OPENING_LINES[1][0], OPENING_LINES[1][1]);
}

function saveGame() {
  if (state.shot) return false;
  const data = {
    scene: state.scene,
    mira: { x: state.mira.x, y: state.mira.y, facing: state.mira.facing },
    inventory: state.inventory,
    flags: state.flags,
    dialogue: { speaker: state.dialogue.speaker, text: state.dialogue.text, choices: [] },
    rings: state.rings,
    hintsUsed: state.hintsUsed,
    elapsed: state.elapsed,
  };
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

function hasSave() {
  try {
    return Boolean(window.localStorage.getItem(SAVE_KEY));
  } catch {
    return false;
  }
}

function loadGame() {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    const keepShot = state.shot;
    state = freshState();
    state.shot = keepShot;
    state.mode = 'play';
    state.scene = data.scene || 'conservatory';
    state.mira = { ...state.mira, ...data.mira, target: null, pending: null };
    state.inventory = Array.isArray(data.inventory) ? data.inventory : state.inventory;
    state.flags = { ...freshFlags(), ...data.flags };
    state.dialogue = data.dialogue || state.dialogue;
    state.rings = Array.isArray(data.rings) ? data.rings : state.rings;
    state.hintsUsed = data.hintsUsed || 0;
    state.elapsed = data.elapsed || 0;
    state.startedAt = performance.now();
    syncLensCount();
    return true;
  } catch {
    return false;
  }
}

function goToScene(scene, x, y) {
  state.transition = { scene, x, y, started: performance.now() };
  audio.click();
}

function collectMoth(flag, place) {
  if (state.flags[flag]) {
    say('Mira', 'Only a brass shadow where the moth was. It is in my satchel, being smug.');
    return;
  }
  state.flags[flag] = true;
  state.flags.moths += 1;
  audio.chime();
  say('Mira', `A brass moth from ${place}. Pell winds these when he is worried. (${state.flags.moths} of 3)`);
}

function pellDialogue() {
  state.flags.metPell = true;
  state.flags.pellTalks += 1;
  const lensTotal = state.flags.lensesInstalled + state.flags.lensCount;
  const greeting = state.flags.seedlingsWatered
    ? 'The seedlings are humming, Mira. I have written your name in the watering ledger, in gold.'
    : lensTotal > 0
      ? `That is ${lensTotal} lens${lensTotal === 1 ? '' : 'es'} accounted for. The orrery is trying not to look hopeful.`
      : 'Amber in the vine, teal in the moonflower, violet in the archive. I remember where everything sleeps.';
  say('Pell', greeting, [
    {
      label: 'Ask about the lenses',
      action: () => say('Pell', 'Cut the silver vine. Wake the moonflower with moonwater. Polish the violet lens like you mean it. Then wind, install, align: star, moon, shell.'),
    },
    {
      label: 'Ask about Pell',
      action: () => say('Pell', state.flags.seedlingsWatered
        ? 'I was built to tend a dawn that stopped. You watered my seedlings, so perhaps I tend people now too.'
        : 'I was built to tend a dawn that stopped. The seedlings help. So, occasionally, do astronomers.'),
    },
    {
      label: 'Ask for a hint',
      action: () => askHint(),
    },
    {
      label: 'Leave',
      action: () => say('Pell', 'Mind the puddles. The archive files complaints by depth.'),
    },
  ]);
}

function askHint() {
  state.hintsUsed += 1;
  syncLensCount();
  say('Pell', hintFor(state.flags, state.inventory));
  audio.chime();
}

const EXAMINE = {
  archiveDoor: 'A door with tide marks at three heights. The archive floods politely, on schedule.',
  bench: 'Seed packets, twine, and tools laid out by someone who alphabetises rain.',
  orrery: 'A brass solar system with three empty lens sockets and rings that turn by hand.',
  mothConservatory: 'A clockwork moth, wings folded like a secret.',
  pell: 'Pell: brass gardener, leaf hat, excellent memory, terrible poker face.',
  seedlings: 'Sleeping seedlings in labelled pots. One label just says: TRY MOONWATER.',
  greenhouseArch: 'Warm air and green light spill through the arch.',
  gearDoor: 'An iron door that smells of oil and thunderstorms.',
  globe: 'A celestial globe. Something violet glints inside the southern stars.',
  shelves: 'Books sorted by tide, then by how loudly they drip.',
  tideTable: 'A table carved with shells, stars and moons in a slow spiral.',
  drawer: 'A cabinet drawer with three symbol wheels and no keyhole. It wants a remembered order.',
  mothArchive: 'A brass moth asleep on a book about moths. Recursion, but cute.',
  conservatoryDoor: 'Back to glass, plants and Pell.',
  conservatoryArch: 'Back to the conservatory and its stopped dawn.',
  vine: 'A silver vine with an amber lens caught in its curls.',
  moonflower: 'A closed moonflower, big as a parasol and twice as dramatic.',
  mirror: 'The rain mirror shows Mira, slightly braver and with better posture.',
  moonpool: 'A still pool holding a perfect crescent of moonlight.',
  archiveIronDoor: 'Back to the flooded archive.',
  pump: 'The mainspring winch. A square socket waits for a brass crank.',
  locker: 'A tool locker. Someone has stitched a telescope onto the cloth inside.',
  valveRed: 'The red valve. Its gauge needle trembles near RUST.',
  valveGold: 'The gold valve. Its gauge is painted with a small sunrise.',
  valveBlue: 'The blue valve. Its gauge smells faintly of the sea.',
  lift: 'A brass lift cage. It will rise when the valves agree to power it.',
  liftDown: 'The lift back down to the gear room.',
  telescope: 'The dawn telescope. Through it, three symbols hang in a row: star, moon, shell.',
  lensArray: 'A rooftop lens array, waiting for the orrery below to do the real work.',
  constellation: 'Star, moon, shell — the held constellation, patient as punctuation.',
};

function wrongUse(itemId, hotspot) {
  audio.wrong();
  const item = ITEMS[itemId]?.name || 'That';
  const lines = [
    `${item} on the ${hotspot.label.toLowerCase()}? Bold. The conservatory respectfully declines.`,
    `I could, but Pell would write it in the ledger under "astronomer experiments".`,
    `No. The ${hotspot.label.toLowerCase()} has standards, and so does the ${item.toLowerCase()}.`,
  ];
  say('Mira', lines[(hotspot.id.length + itemId.length) % lines.length]);
}

function useOrrery() {
  const carried = ['amberLens', 'tealLens', 'violetLens'].filter(hasItem);
  if (carried.length) {
    carried.forEach(removeItem);
    state.flags.lensesInstalled += carried.length;
    audio.success();
    if (state.flags.lensesInstalled >= 3 && state.flags.wound) {
      state.mode = 'rings';
      say('Pell', 'All three lenses, and the spring is wound. Align the rings, Mira: star, moon, shell.');
    } else if (state.flags.lensesInstalled >= 3) {
      say('Pell', 'The lenses are home. Now wind the mainspring in the gear room, and dawn will have a heartbeat.');
    } else {
      say('Pell', `${state.flags.lensesInstalled} of 3 lenses installed. The orrery just remembered a colour.`);
    }
    return;
  }
  if (state.flags.lensesInstalled >= 3 && state.flags.wound && !state.flags.ringsAligned) {
    state.mode = 'rings';
    say('Mira', 'Star, moon, shell. Turn each ring until the constellation agrees.');
    return;
  }
  if (state.flags.ringsAligned) {
    finalChoice();
    return;
  }
  say('Mira', `The orrery needs ${3 - state.flags.lensesInstalled} more lens${state.flags.lensesInstalled === 2 ? '' : 'es'}${state.flags.wound ? '' : ' and a wound mainspring'}.`);
}

function finalChoice() {
  say('Pell', 'The rings are aligned, Mira. Open the dome and let morning in — or keep my conservatory in kind, perpetual night?', [
    { label: 'Open the dome: dawn', action: () => finishEnding('dawn') },
    { label: 'Keep the gentle night', action: () => finishEnding('night') },
  ]);
}

function finishEnding(kind) {
  state.flags.ending = kind;
  state.mode = 'ending';
  audio.dawn();
  if (kind === 'dawn') {
    state.scene = 'rooftop';
    state.mira = { x: 646, y: 526, facing: 1, target: null, pending: null };
    say('Pell', 'You chose the morning, Mira. I shall remember every petal of it.');
  } else {
    say('Pell', 'Then night it is — tended, lamplit, and ours. I shall remember that you chose it kindly.');
  }
  saveGame();
}

function activateHotspot(hotspot) {
  const item = state.selectedItem;
  const verb = state.verb;
  audio.ensureStarted();
  if (verb === 'look' && !item) {
    say('Mira', EXAMINE[hotspot.id] || hotspot.label);
    audio.click();
    return;
  }
  if (verb === 'talk' && hotspot.id !== 'pell') {
    say('Mira', `Hello, ${hotspot.label.toLowerCase()}. No answer. Rude, but consistent.`);
    return;
  }
  switch (hotspot.id) {
    case 'archiveDoor': goToScene('archive', 1128, 512); return;
    case 'conservatoryDoor': case 'conservatoryArch': goToScene('conservatory', 430, 522); return;
    case 'greenhouseArch': goToScene('greenhouse', 190, 516); return;
    case 'gearDoor': goToScene('gearroom', 1120, 520); return;
    case 'archiveIronDoor': goToScene('archive', 190, 516); return;
    case 'lift':
      if (state.flags.valvesDone) goToScene('rooftop', 250, 522);
      else say('Mira', 'The lift is asleep. The three valves must power it first: red, gold, blue.');
      return;
    case 'liftDown': goToScene('gearroom', 1080, 522); return;
    case 'pell':
      if (item === 'moonwater') {
        say('Pell', 'For me? Brass does not drink, Mira. The seedlings, though — they dream of exactly that.');
      } else if (item) {
        say('Pell', `A ${ITEMS[item].name.toLowerCase()}. I remember when it was new. Everything here was new once, even me.`);
      } else pellDialogue();
      return;
    case 'bench':
      if (!hasItem('shears') && !state.flags.vineCut) {
        addItem('shears');
        audio.pickup();
        say('Mira', 'Pruning shears. Pell labels everything except the things he wants me to find.');
      } else say('Mira', EXAMINE.bench);
      return;
    case 'seedlings':
      if (item === 'moonwater' || (!item && hasItem('moonwater'))) {
        replaceItem('moonwater', 'emptyVial');
        state.flags.seedlingsWatered = true;
        audio.water();
        say('Pell', 'Oh. Oh, look at them stretch. I shall remember this, Mira, in the gold ink.');
      } else say('Mira', EXAMINE.seedlings);
      return;
    case 'orrery':
      if (item && !item.endsWith('Lens')) wrongUse(item, hotspot);
      else useOrrery();
      return;
    case 'mothConservatory': collectMoth('mothConservatory', 'the conservatory'); return;
    case 'mothArchive': collectMoth('mothArchive', 'the archive'); return;
    case 'mothRooftop': collectMoth('mothRooftop', 'the rooftop'); return;
    case 'globe':
      if (!state.flags.globeOpened) {
        state.flags.globeOpened = true;
        addItem('smudgedLens');
        audio.pickup();
        say('Mira', 'A violet lens hidden in the southern stars — smudged by a century of fingerprints.');
      } else say('Mira', 'The globe turns slowly. Somewhere in it, a tiny ocean approves.');
      return;
    case 'shelves': {
      const lore = [
        '“On Tides That Wait”: chapter one is just a drawing of Pell, shrugging.',
        '“Lenses for Beginners”: amber for warmth, teal for water, violet for remembering.',
        '“Valve Etiquette”: red for rust, gold for morning, blue for the tide. In that order.',
      ];
      say('Mira', lore[state.flags.shelfReads % lore.length]);
      state.flags.shelfReads += 1;
      return;
    }
    case 'tideTable':
      if (item === 'tideChart' || !item) {
        state.flags.chartRead = true;
        audio.chime();
        say('Mira', 'The chart settles into the carving. Circled twice: shell, star, moon. And below, for the rings: star, moon, shell.');
      } else wrongUse(item, hotspot);
      return;
    case 'drawer':
      if (state.flags.drawerOpen) say('Mira', 'Empty now, except for a label: “For the astronomer who reads charts.”');
      else {
        state.mode = 'drawer';
        state.drawerProgress = [];
        say('Mira', 'Three symbol wheels. The tide chart circled an order: shell, star, moon.');
      }
      return;
    case 'vine':
      if (state.flags.vineCut) say('Mira', 'The cut vine curls like a signature. The amber lens is mine now.');
      else if (item === 'shears' || (!item && hasItem('shears'))) {
        state.flags.vineCut = true;
        addItem('amberLens');
        audio.success();
        say('Mira', 'Snip. The amber lens drops into my hand, warm as late afternoon.');
      } else say('Mira', 'The silver vine is too tough for fingers. It wants shears.');
      return;
    case 'moonflower':
      if (!state.flags.flowerBloomed) {
        if (item === 'moonwater' || (!item && hasItem('moonwater'))) {
          replaceItem('moonwater', 'emptyVial');
          state.flags.flowerBloomed = true;
          audio.water();
          window.setTimeout(() => audio.success(), 260);
          say('Mira', 'Moonwater on a moonflower. It blooms like it was only waiting to be asked properly.');
        } else say('Mira', 'A closed moonflower. It is thirsty in a very specific, lunar way.');
      } else if (!state.flags.tealTaken) {
        state.flags.tealTaken = true;
        addItem('tealLens');
        audio.pickup();
        say('Mira', 'The teal lens, cool and damp from the heart of the flower.');
      } else say('Mira', 'The moonflower hums a note only plants and Pell can hear.');
      return;
    case 'mirror':
      say('Mira', 'The rain mirror shows me braver, with better posture. I shall try to deserve it.');
      return;
    case 'moonpool':
      if (hasItem('emptyVial')) {
        replaceItem('emptyVial', 'moonwater');
        audio.water();
        say('Mira', 'A vial of moonwater. The crescent in it refuses to spill.');
      } else say('Mira', EXAMINE.moonpool);
      return;
    case 'pump':
      if (state.flags.wound) say('Mira', 'The mainspring ticks, patient and ready. Dawn has a heartbeat again.');
      else if (item === 'brassCrank' || (!item && hasItem('brassCrank'))) {
        state.flags.wound = true;
        audio.gear();
        window.setTimeout(() => audio.success(), 340);
        say('Mira', 'The crank turns, the spring winds, and somewhere above us glass remembers morning.');
      } else say('Mira', 'A square socket, waiting for a brass crank. The archive drawer is my best suspect.');
      return;
    case 'locker':
      if (!state.flags.lockerOpen) {
        state.flags.lockerOpen = true;
        addItem('lensCloth');
        audio.pickup();
        say('Mira', 'A lens cloth, stitched with a tiny telescope. Exactly what a smudged lens dreams of.');
      } else say('Mira', 'Spare twine, spare labels, and a note: “Pell — oil elbows on Thursdays.”');
      return;
    case 'valveRed': case 'valveGold': case 'valveBlue': {
      const color = hotspot.id.replace('valve', '').toLowerCase();
      if (state.flags.valvesDone) {
        say('Mira', 'The valves hold their order. The lift hums, ready for the roof.');
        return;
      }
      if (VALVE_ORDER[state.flags.valveProgress] === color) {
        state.flags.valveProgress += 1;
        audio.gear();
        if (state.flags.valveProgress >= VALVE_ORDER.length) {
          state.flags.valvesDone = true;
          audio.success();
          say('Mira', 'Red, gold, blue — pressure rises, gears agree, and the roof lift wakes up.');
        } else {
          say('Mira', `The ${color} valve turns. ${VALVE_ORDER.length - state.flags.valveProgress} to go, in Pell's order.`);
        }
      } else {
        state.flags.valveProgress = 0;
        audio.wrong();
        say('Mira', 'A hiss, a sigh, and every gauge resets. Red for rust, gold for morning, blue for the tide.');
      }
      return;
    }
    case 'telescope':
      say('Mira', 'Through the dawn telescope: star, moon, shell, hanging in a row. The ring order, written in sky.');
      audio.chime();
      return;
    case 'lensArray':
      say('Mira', 'The lens array is only a mirror for the orrery below. The real choice happens at the rings.');
      return;
    case 'constellation':
      say('Mira', EXAMINE.constellation);
      return;
    default:
      if (item) wrongUse(item, hotspot);
      else say('Mira', EXAMINE[hotspot.id] || hotspot.label);
  }
}

function currentHotspots() {
  return HOTSPOTS[state.scene] || [];
}

function hotspotAt(x, y) {
  const spots = currentHotspots();
  for (let i = spots.length - 1; i >= 0; i -= 1) {
    const spot = spots[i];
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) return spot;
  }
  return null;
}

function walkTo(x, y, pending = null) {
  state.mira.target = {
    x: clamp(x, WALK.minX, WALK.maxX),
    y: clamp(y, WALK.minY, WALK.maxY),
  };
  state.mira.pending = pending;
  if (state.mira.target.x !== state.mira.x) {
    state.mira.facing = state.mira.target.x > state.mira.x ? 1 : -1;
  }
}

function clickScene(x, y) {
  if (state.mode !== 'play' || (state.transition && !state.transition.fadingIn)) return;
  const spot = hotspotAt(x, y);
  if (spot) {
    walkTo(spot.walkX, spot.walkY, spot);
    audio.click();
  } else if (y < STAGE.sceneBottom) {
    walkTo(x, Math.max(y, WALK.minY));
    audio.click();
  }
}

function combineItems(first, second) {
  const pair = [first, second].sort().join('+');
  if (pair === 'lensCloth+smudgedLens') {
    removeItem('smudgedLens');
    replaceItem('lensCloth', 'violetLens');
    state.flags.violetPolished = true;
    state.selectedItem = '';
    audio.success();
    say('Mira', 'Cloth, patience, small circles. The violet lens clears — stars through it wear purple halos.');
    return true;
  }
  if (pair === 'emptyVial+shears' || pair === 'moonwater+shears') {
    say('Mira', 'No. The vial has survived a century; I will not be the one to prune it.');
    audio.wrong();
    return true;
  }
  if (pair === 'brassCrank+tideChart') {
    say('Mira', 'The crank is not a bookmark. Pell would feel it in his elbows.');
    audio.wrong();
    return true;
  }
  return false;
}

function clickInventory(id) {
  audio.ensureStarted();
  const now = performance.now();
  const doubleClick = state.lastInventoryClick.id === id && now - state.lastInventoryClick.at < 420;
  state.lastInventoryClick = { id, at: now };
  if (state.verb === 'look' || doubleClick) {
    say('Mira', ITEMS[id].look);
    audio.click();
    return;
  }
  if (state.selectedItem && state.selectedItem !== id) {
    if (combineItems(state.selectedItem, id)) return;
    say('Mira', `${ITEMS[state.selectedItem].name} plus ${ITEMS[id].name.toLowerCase()}? The story does not ask for that.`);
    audio.wrong();
    state.selectedItem = '';
    return;
  }
  state.selectedItem = state.selectedItem === id ? '' : id;
  audio.click();
  if (state.selectedItem) {
    say('Mira', `${ITEMS[id].name} selected. Click a hotspot to use it, or another object to combine.`);
  }
}

function pressDrawerSymbol(symbol) {
  audio.ensureStarted();
  const expected = DRAWER_CODE[state.drawerProgress.length];
  if (symbol !== expected) {
    state.drawerProgress = [];
    audio.wrong();
    say('Mira', 'The wheels spin back to blank. Shell, star, moon — as the chart circled them.');
    return;
  }
  state.drawerProgress.push(symbol);
  audio.gear();
  if (state.drawerProgress.length >= DRAWER_CODE.length) {
    state.flags.drawerOpen = true;
    state.mode = 'play';
    addItem('brassCrank');
    audio.success();
    say('Mira', 'Shell, star, moon. The drawer opens on a brass crank with DAWN worn into the handle.');
  } else {
    say('Mira', `${symbol} clicks into place. ${DRAWER_CODE.length - state.drawerProgress.length} symbol to go.`);
  }
}

function pressRing(index) {
  audio.ensureStarted();
  const current = RING_SYMBOLS.indexOf(state.rings[index]);
  state.rings[index] = RING_SYMBOLS[(current + 1) % RING_SYMBOLS.length];
  audio.gear();
  if (state.rings.every((symbol, i) => symbol === RING_TARGET[i])) {
    state.flags.ringsAligned = true;
    state.mode = 'play';
    audio.success();
    finalChoice();
  } else {
    say('Mira', `Ring ${index + 1}: ${state.rings[index]}. The sky wants star, moon, shell.`);
  }
}

function stagePoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * STAGE.width,
    y: ((event.clientY - rect.top) / rect.height) * STAGE.height,
  };
}

canvas.addEventListener('pointermove', (event) => {
  const point = stagePoint(event);
  state.mouse = point;
  state.hover = state.mode === 'play' ? hotspotAt(point.x, point.y) : null;
  canvas.style.cursor = state.hover ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  canvas.focus();
  audio.ensureStarted();
  const point = stagePoint(event);
  const regions = [...state.regions].reverse();
  const region = regions.find((r) => point.x >= r.x && point.x <= r.x + r.w && point.y >= r.y && point.y <= r.y + r.h);
  if (region) {
    region.action();
    return;
  }
  clickScene(point.x, point.y);
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  audio.ensureStarted();
  if (key === 'tab') {
    event.preventDefault();
    const spots = currentHotspots();
    state.focusIndex = (state.focusIndex + 1) % spots.length;
    state.hover = spots[state.focusIndex];
    say('Mira', `${state.hover.verb}: ${state.hover.label}`);
    return;
  }
  if ((key === 'enter' || key === ' ') && state.mode === 'play') {
    event.preventDefault();
    const spot = currentHotspots()[state.focusIndex] || state.hover;
    if (spot) walkTo(spot.walkX, spot.walkY, spot);
    return;
  }
  if (key === 'escape') {
    if (['journal', 'help', 'drawer', 'rings'].includes(state.mode)) state.mode = 'play';
    else if (state.mode === 'play') state.mode = 'pause';
    else if (state.mode === 'pause') state.mode = 'play';
    return;
  }
  if (key === 'j' && state.mode === 'play') { state.mode = 'journal'; return; }
  if (key === 'h' && state.mode === 'play') { askHint(); return; }
  if (key === 'm') { audio.setMuted(!audio.muted); say('Mira', audio.muted ? 'Sound off. The conservatory keeps its own counsel.' : 'Sound on. Glass, water and brass.'); return; }
  if (key === 'l') { state.verb = 'look'; return; }
  if (key === 't') { state.verb = 'talk'; return; }
  if (key === 'u') { state.verb = 'use'; return; }
  if (state.mode !== 'play') return;
  const step = 46;
  if (key === 'arrowleft' || key === 'a') walkTo(state.mira.x - step, state.mira.y);
  if (key === 'arrowright' || key === 'd') walkTo(state.mira.x + step, state.mira.y);
  if (key === 'arrowup' || key === 'w') walkTo(state.mira.x, state.mira.y - step * 0.55);
  if (key === 'arrowdown' || key === 's') walkTo(state.mira.x, state.mira.y + step * 0.55);
});

function update(now, deltaSeconds) {
  if (state.mode === 'play' && state.startedAt) state.elapsed += deltaSeconds;
  if (state.transition) {
    if (!state.transition.fadingIn && now - state.transition.started > 260) {
      state.scene = state.transition.scene;
      state.mira.x = state.transition.x;
      state.mira.y = state.transition.y;
      state.mira.target = null;
      state.mira.pending = null;
      state.focusIndex = -1;
      const arrived = state.transition;
      state.transition = { ...arrived, started: now, fadingIn: true };
      say('Mira', `${SCENES[state.scene].name}. ${SCENES[state.scene].mood}`);
    }
    if (state.transition?.fadingIn && now - state.transition.started > 260) state.transition = null;
  }
  const target = state.mira.target;
  if (target && state.mode === 'play') {
    const dx = target.x - state.mira.x;
    const dy = target.y - state.mira.y;
    const distance = Math.hypot(dx, dy);
    const step = WALK.speed * deltaSeconds;
    state.walkPhase += deltaSeconds * 11;
    if (now - state.stepAt > 300) {
      state.stepAt = now;
      audio.step();
    }
    if (distance <= Math.max(step, 4)) {
      state.mira.x = target.x;
      state.mira.y = target.y;
      state.mira.target = null;
      const pending = state.mira.pending;
      state.mira.pending = null;
      if (pending) activateHotspot(pending);
    } else {
      state.mira.x += (dx / distance) * step;
      state.mira.y += (dy / distance) * step;
      state.mira.facing = dx >= 0 ? 1 : -1;
    }
  } else {
    state.walkPhase += deltaSeconds * 2.2;
  }
}

function addRegion(id, label, x, y, w, h, action) {
  state.regions.push({ id, label, x, y, w, h, action });
}

function wrapText(text, maxWidth, font) {
  ctx.font = font;
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = trial;
  }
  if (line) lines.push(line);
  return lines;
}

function panel(x, y, w, h, fill = 'rgba(14,18,42,0.92)') {
  ctx.fillStyle = fill;
  roundedPath(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(232,189,103,0.9)';
  ctx.lineWidth = 3;
  ctx.stroke();
}

function button(id, label, x, y, w, h, action, active = false) {
  ctx.fillStyle = active ? '#8a5a24' : 'rgba(28,34,68,0.94)';
  roundedPath(ctx, x, y, w, h, 11);
  ctx.fill();
  ctx.strokeStyle = active ? '#ffd98a' : 'rgba(201,151,63,0.75)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + w / 2, y + h / 2 + 6);
  addRegion(id, label, x, y, w, h, action);
}

function drawTopBar(time) {
  panel(16, 14, 430, 58, 'rgba(12,16,38,0.78)');
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText(SCENES[state.scene].name, 34, 40);
  ctx.fillStyle = '#e8dcc0';
  ctx.font = '15px Georgia, serif';
  const objectiveLines = wrapText(objective(), 398, '15px Georgia, serif');
  ctx.fillText(objectiveLines[0] || '', 34, 62);
  const lensTotal = state.flags.lensesInstalled + state.flags.lensCount;
  panel(1018, 14, 246, 58, 'rgba(12,16,38,0.78)');
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText(`Lenses ${Math.min(3, lensTotal)}/3   Moths ${state.flags.moths}/3`, 1036, 40);
  ctx.font = '15px Georgia, serif';
  ctx.fillText(`Time ${formatClock(state.elapsed)}   Hints ${state.hintsUsed}`, 1036, 62);
  if (state.shot === 'cover') {
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(10,13,34,0.72)';
    roundedPath(ctx, 322, 84, 636, 104, 22);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,217,138,0.9)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#ffe9b8';
    ctx.font = 'bold 44px Georgia, serif';
    ctx.fillText('The Clockwork Conservatory', 640, 132);
    ctx.font = 'italic 20px Georgia, serif';
    ctx.fillStyle = '#c9f2e4';
    ctx.fillText('A point-and-click mystery of three lenses and a stopped dawn', 640, 164);
  }
  if (state.shot === 'ending') {
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(10,13,34,0.66)';
    roundedPath(ctx, 372, 82, 536, 76, 20);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,217,138,0.9)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#ffe9b8';
    ctx.font = 'bold 36px Georgia, serif';
    ctx.fillText('Dawn, remembered', 640, 132);
  }
  void time;
}

function drawDialogue() {
  const y = STAGE.dialogueTop;
  ctx.fillStyle = 'rgba(10,13,34,0.94)';
  ctx.fillRect(0, y, STAGE.width, STAGE.dialogueBottom - y);
  ctx.strokeStyle = 'rgba(201,151,63,0.9)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, y);
  ctx.lineTo(STAGE.width, y);
  ctx.stroke();
  ctx.fillStyle = state.dialogue.speaker === 'Pell' ? '#8a5a24' : '#17635f';
  roundedPath(ctx, 22, y + 14, 104, 34, 17);
  ctx.fill();
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.dialogue.speaker, 74, y + 37);
  const choices = state.dialogue.choices || [];
  const textWidth = choices.length ? 690 : 1110;
  const lines = wrapText(state.dialogue.text, textWidth, '21px Georgia, serif').slice(0, 3);
  ctx.fillStyle = '#f4e8cf';
  ctx.font = '21px Georgia, serif';
  ctx.textAlign = 'left';
  lines.forEach((line, index) => ctx.fillText(line, 146, y + 34 + index * 25));
  choices.slice(0, 4).forEach((choice, index) => {
    const bx = 872;
    const by = y + 8 + index * 19;
    ctx.fillStyle = 'rgba(28,34,68,0.96)';
    roundedPath(ctx, bx, by, 386, 18, 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,217,138,0.65)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#ffe9b8';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(`› ${choice.label}`, bx + 12, by + 14);
    addRegion(`choice-${index}`, choice.label, bx, by, 386, 18, () => {
      audio.ensureStarted();
      audio.click();
      choice.action();
    });
  });
}

function drawToolbar() {
  const y = STAGE.toolbarTop;
  ctx.fillStyle = '#0d1129';
  ctx.fillRect(0, y, STAGE.width, STAGE.height - y);
  ctx.strokeStyle = 'rgba(201,151,63,0.9)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, y);
  ctx.lineTo(STAGE.width, y);
  ctx.stroke();
  VERBS.forEach((verb, index) => {
    button(`verb-${verb.id}`, verb.label, 18 + index * 82, y + 18, 74, 48, () => {
      state.verb = verb.id;
      audio.click();
    }, state.verb === verb.id);
  });
  ctx.fillStyle = '#c9b98f';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(state.selectedItem ? `Use ${ITEMS[state.selectedItem].name} with…` : 'Inventory — click to select, click again to combine', 366, y + 16);
  for (let index = 0; index < 8; index += 1) {
    const x = 366 + index * 72;
    const id = state.inventory[index];
    ctx.fillStyle = id && state.selectedItem === id ? '#5a3f1c' : 'rgba(28,34,68,0.92)';
    roundedPath(ctx, x, y + 22, 64, 56, 10);
    ctx.fill();
    ctx.strokeStyle = id && state.selectedItem === id ? '#ffd98a' : 'rgba(201,151,63,0.7)';
    ctx.lineWidth = id && state.selectedItem === id ? 3 : 2;
    ctx.stroke();
    if (id) {
      drawItemIcon(ctx, id, x + 32, y + 43, 0.84);
      ctx.fillStyle = '#ffe9b8';
      ctx.font = 'bold 11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[id].short, x + 32, y + 74);
      addRegion(`item-${id}`, ITEMS[id].name, x, y + 22, 64, 56, () => clickInventory(id));
    }
  }
  button('journal', 'Journal', 958, y + 18, 92, 48, () => { state.mode = 'journal'; audio.click(); });
  button('hint', 'Hint', 1058, y + 18, 72, 48, () => askHint());
  button('sound', audio.muted ? 'Muted' : 'Sound', 1138, y + 18, 72, 48, () => {
    audio.ensureStarted();
    audio.setMuted(!audio.muted);
  }, audio.muted);
  button('menu', 'Menu', 1216, y + 18, 52, 48, () => { state.mode = 'pause'; audio.click(); });
}

function drawHoverLabel() {
  if (!state.hover || state.mode !== 'play' || state.shot) return;
  const label = state.selectedItem
    ? `Use ${ITEMS[state.selectedItem].name} with ${state.hover.label}`
    : `${state.hover.verb}: ${state.hover.label}`;
  ctx.font = 'bold 17px Georgia, serif';
  const width = ctx.measureText(label).width + 28;
  const x = clamp(state.mouse.x - width / 2, 8, STAGE.width - width - 8);
  const y = clamp(state.mouse.y - 46, 82, STAGE.sceneBottom - 42);
  ctx.fillStyle = 'rgba(12,16,38,0.92)';
  roundedPath(ctx, x, y, width, 32, 16);
  ctx.fill();
  ctx.strokeStyle = '#ffd98a';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffe9b8';
  ctx.textAlign = 'center';
  ctx.fillText(label, x + width / 2, y + 22);
}

function drawTitle() {
  panel(70, 92, 560, 420, 'rgba(12,16,38,0.9)');
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 46px Georgia, serif';
  wrapText('The Clockwork Conservatory', 500, 'bold 46px Georgia, serif')
    .forEach((line, index) => ctx.fillText(line, 104, 158 + index * 52));
  ctx.fillStyle = '#c9f2e4';
  ctx.font = 'italic 20px Georgia, serif';
  wrapText('Mira the astronomer, Pell the brass gardener, three lost lenses, and a dawn that stopped a hundred years ago.', 492, 'italic 20px Georgia, serif')
    .forEach((line, index) => ctx.fillText(line, 104, 278 + index * 27));
  button('begin', 'Begin the mystery', 104, 382, 230, 54, beginGame, true);
  if (hasSave()) {
    button('continue', 'Continue', 350, 382, 150, 54, () => {
      audio.ensureStarted();
      if (loadGame()) say('Mira', 'Back to the conservatory, exactly where the dawn left me.');
    });
  }
  button('how', 'How to play', 104, 448, 190, 48, () => { state.mode = 'help'; audio.click(); });
}

function drawHelp() {
  panel(290, 92, 700, 438);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText('How to play', 332, 146);
  ctx.fillStyle = '#f4e8cf';
  ctx.font = '20px Georgia, serif';
  const lines = [
    'Click a hotspot: Mira walks there and uses it.',
    'Hover names what answers back. Verbs: Walk, Look, Talk, Use.',
    'Click an inventory object to select it, then a hotspot to use it,',
    'or another object to combine them. Double-click examines.',
    'Tab cycles hotspots, Enter activates, arrows or WASD walk.',
    'J journal · H hint · M sound · Esc pause.',
    '',
    'Goal: recover the amber, teal and violet lenses, wind the',
    'mainspring, install the lenses, align star–moon–shell,',
    'and choose what the dawn should do. Pell remembers.',
  ];
  lines.forEach((line, index) => ctx.fillText(line, 332, 192 + index * 31));
  button('close-help', 'Back', 332, 472, 130, 44, () => { state.mode = state.startedAt ? 'play' : 'title'; audio.click(); }, true);
}

function drawJournal() {
  panel(330, 78, 620, 456);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText("Mira's journal", 372, 132);
  ctx.fillStyle = '#f4e8cf';
  ctx.font = '20px Georgia, serif';
  const lensLine = (name, done) => `${done ? '☑' : '☐'} ${name}`;
  const lines = [
    `Objective: ${objective()}`,
    '',
    lensLine('Amber lens — the silver vine', state.flags.vineCut),
    lensLine('Teal lens — the moonflower', state.flags.tealTaken),
    lensLine('Violet lens — polished and installed', state.flags.violetPolished || state.flags.lensesInstalled >= 3),
    lensLine('Mainspring wound', state.flags.wound),
    lensLine('Valves in order: red, gold, blue', state.flags.valvesDone),
    lensLine('Rings aligned: star, moon, shell', state.flags.ringsAligned),
    '',
    `Brass moths found: ${state.flags.moths} of 3`,
    `Pell remembers: ${state.flags.seedlingsWatered ? 'you watered his seedlings' : 'the seedlings are still thirsty'}`,
    `Time ${formatClock(state.elapsed)} · Hints used ${state.hintsUsed}`,
  ];
  lines.forEach((line, index) => {
    wrapText(line, 536, '20px Georgia, serif').forEach((part, partIndex) => {
      ctx.fillText(part, 372, 176 + index * 27 + partIndex * 24);
    });
  });
  button('journal-hint', 'Ask Pell for a hint', 372, 478, 220, 44, () => { state.mode = 'play'; askHint(); });
  button('journal-save', 'Save', 606, 478, 104, 44, () => say('Mira', saveGame() ? 'Saved. The conservatory will keep my place.' : 'Saving is unavailable in this browser.'));
  button('journal-close', 'Close', 724, 478, 104, 44, () => { state.mode = 'play'; audio.click(); }, true);
}

function drawPause() {
  panel(440, 120, 400, 392);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 36px Georgia, serif';
  ctx.fillText('Paused', 640, 182);
  ctx.fillStyle = '#f4e8cf';
  ctx.font = '19px Georgia, serif';
  ctx.fillText('The dawn waits, politely.', 640, 216);
  button('resume', 'Resume', 520, 244, 240, 50, () => { state.mode = 'play'; audio.click(); }, true);
  button('pause-save', 'Save game', 520, 306, 240, 50, () => say('Mira', saveGame() ? 'Saved. The conservatory will keep my place.' : 'Saving is unavailable in this browser.'));
  button('pause-load', 'Load game', 520, 368, 240, 50, () => {
    if (loadGame()) say('Mira', 'Loaded. The dawn resumes where I left it.');
    else say('Mira', 'No saved game yet.');
  });
  button('pause-help', 'How to play', 520, 430, 240, 50, () => { state.mode = 'help'; audio.click(); });
}

function drawDrawerPuzzle() {
  panel(390, 150, 500, 330);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 32px Georgia, serif';
  ctx.fillText('The symbol drawer', 640, 208);
  ctx.fillStyle = '#f4e8cf';
  ctx.font = '19px Georgia, serif';
  ctx.fillText('Press the tide symbols in the chart’s order.', 640, 242);
  ['shell', 'star', 'moon'].forEach((symbol, index) => {
    const x = 478 + index * 132;
    ctx.fillStyle = 'rgba(28,34,68,0.96)';
    roundedPath(ctx, x, 278, 104, 104, 18);
    ctx.fill();
    ctx.strokeStyle = '#ffd98a';
    ctx.lineWidth = 3;
    ctx.stroke();
    drawSymbol(ctx, symbol, x + 52, 330, 34, '#ffd98a');
    ctx.fillStyle = '#ffe9b8';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(symbol.toUpperCase(), x + 52, 404);
    addRegion(`drawer-${symbol}`, symbol, x, 278, 104, 104, () => pressDrawerSymbol(symbol));
  });
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(604 + i * 36, 438, 10, 0, Math.PI * 2);
    ctx.fillStyle = i < state.drawerProgress.length ? '#8fe3cf' : 'rgba(255,255,255,0.2)';
    ctx.fill();
  }
  button('drawer-close', 'Step back', 570, 456, 140, 40, () => { state.mode = 'play'; audio.click(); });
}

function drawRingPuzzle() {
  panel(350, 128, 580, 386);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 32px Georgia, serif';
  ctx.fillText('Align the orrery rings', 640, 186);
  ctx.fillStyle = '#f4e8cf';
  ctx.font = '19px Georgia, serif';
  ctx.fillText('Click a ring to turn it. The sky wants star, moon, shell.', 640, 220);
  state.rings.forEach((symbol, index) => {
    const x = 438 + index * 150;
    ctx.strokeStyle = '#c9973f';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(x + 62, 330, 62, 0, Math.PI * 2);
    ctx.stroke();
    drawSymbol(ctx, symbol, x + 62, 330, 36, '#ffd98a');
    ctx.fillStyle = '#ffe9b8';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.fillText(`RING ${index + 1}: ${symbol.toUpperCase()}`, x + 62, 424);
    addRegion(`ring-${index}`, `Ring ${index + 1}`, x, 258, 124, 144, () => pressRing(index));
  });
  button('rings-close', 'Step back', 570, 452, 140, 42, () => { state.mode = 'play'; audio.click(); });
}

function endingGrade() {
  let score = 100 - state.hintsUsed * 6 + state.flags.moths * 8;
  if (state.flags.seedlingsWatered) score += 10;
  if (state.elapsed > 900) score -= 10;
  if (score >= 112) return 'S — Dawnkeeper';
  if (score >= 96) return 'A — Astronomer of the Morning';
  if (score >= 78) return 'B — Friend of the Conservatory';
  return 'C — The dawn, eventually';
}

function drawEnding() {
  panel(742, 104, 462, 404, 'rgba(12,16,38,0.9)');
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 36px Georgia, serif';
  ctx.fillText(state.flags.ending === 'dawn' ? 'Dawn, remembered' : 'The gentle night', 782, 164);
  ctx.fillStyle = '#f4e8cf';
  ctx.font = '20px Georgia, serif';
  const story = state.flags.ending === 'dawn'
    ? 'Light returns to the glasshouse. Pell opens every shutter, the seedlings stretch, and the orrery keeps time with the sun.'
    : 'The dome stays closed. Lamplight, moonwater and Pell’s humming keep the conservatory kind, green and awake in its own way.';
  wrapText(story, 382, '20px Georgia, serif')
    .forEach((line, index) => ctx.fillText(line, 782, 206 + index * 28));
  ctx.font = '19px Georgia, serif';
  ctx.fillText(`Grade: ${endingGrade()}`, 782, 344);
  ctx.fillText(`Brass moths: ${state.flags.moths} of 3`, 782, 376);
  ctx.fillText(`Seedlings watered: ${state.flags.seedlingsWatered ? 'yes — Pell remembers' : 'no'}`, 782, 408);
  ctx.fillText(`Time ${formatClock(state.elapsed)} · Hints ${state.hintsUsed}`, 782, 440);
  button('play-again', 'Play again', 782, 456, 170, 44, beginGame, true);
  button('keep-exploring', 'Keep exploring', 966, 456, 196, 44, () => { state.mode = 'play'; audio.click(); });
}

function drawFrame(time) {
  state.regions = [];
  ctx.clearRect(0, 0, STAGE.width, STAGE.height);
  paintScene(ctx, state.scene, state, time);
  const spots = currentHotspots();
  if (state.shot) {
    spots.forEach((spot) => drawHotspotGlow(ctx, spot, time, `${spot.verb}: ${spot.label}`));
  } else if (state.hover && state.mode === 'play') {
    drawHotspotGlow(ctx, state.hover, time, '');
  }
  if (state.scene === 'conservatory') {
    drawPell(ctx, 931, 522, 0.94, time, state.flags.seedlingsWatered);
  }
  if (state.scene === 'rooftop' && (state.flags.ringsAligned || state.flags.ending)) {
    drawPell(ctx, 748, 528, 0.9, time, true);
  }
  const miraScale = 0.8 + ((state.mira.y - WALK.minY) / (WALK.maxY - WALK.minY)) * 0.3;
  drawMira(ctx, state.mira.x, state.mira.y, miraScale, state.mira.facing, state.walkPhase, Boolean(state.mira.target));
  drawTopBar(time);
  drawDialogue();
  drawToolbar();
  drawHoverLabel();
  if (state.mode === 'title') drawTitle();
  if (state.mode === 'help') drawHelp();
  if (state.mode === 'journal') drawJournal();
  if (state.mode === 'pause') drawPause();
  if (state.mode === 'drawer') drawDrawerPuzzle();
  if (state.mode === 'rings') drawRingPuzzle();
  if (state.mode === 'ending') drawEnding();
  if (state.transition) {
    const age = performance.now() - state.transition.started;
    const alpha = state.transition.fadingIn
      ? Math.max(0, 0.82 - age / 320)
      : Math.min(0.82, age / 320);
    ctx.fillStyle = `rgba(8,10,28,${alpha})`;
    ctx.fillRect(0, 0, STAGE.sceneBottom ? STAGE.width : STAGE.width, STAGE.sceneBottom);
  }
}

let lastFrame = performance.now();
function frame(now) {
  const delta = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  update(now, delta);
  drawFrame(now);
  window.requestAnimationFrame(frame);
}
window.requestAnimationFrame(frame);

// A small read-only snapshot for the maker's headless playtest harness.
// It reports state; every check still drives real mouse and keys.
window.__game = {
  snapshot() {
    return {
      mode: state.mode,
      scene: state.scene,
      inventory: [...state.inventory],
      selectedItem: state.selectedItem,
      verb: state.verb,
      flags: { ...state.flags },
      dialogue: { speaker: state.dialogue.speaker, text: state.dialogue.text },
      objective: objective(),
      mira: { x: Math.round(state.mira.x), y: Math.round(state.mira.y), moving: Boolean(state.mira.target) },
      hotspots: currentHotspots().map((spot) => ({
        id: spot.id,
        label: spot.label,
        cx: spot.x + spot.w / 2,
        cy: spot.y + spot.h / 2,
        walkX: spot.walkX,
        walkY: spot.walkY,
      })),
      regions: state.regions.map((region) => ({
        id: region.id,
        label: region.label,
        cx: region.x + region.w / 2,
        cy: region.y + region.h / 2,
      })),
      hintsUsed: state.hintsUsed,
      elapsed: Math.round(state.elapsed),
    };
  },
};
