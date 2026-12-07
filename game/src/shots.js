// The Clockwork Conservatory — deterministic screenshot staging.
// Each ?shot= preset is a real moment of play: a painted scene with
// Mira in it, labelled usable hotspots, a dialogue line, and an
// inventory strip holding at least two objects.

export function shotFromLocation(location) {
  const params = new URLSearchParams(location.search);
  return params.get('shot') || '';
}

export function applyShotPreset(state, shot) {
  state.shot = shot;
  state.mode = 'play';
  state.flags.metPell = true;
  if (shot === 'cover') {
    state.scene = 'conservatory';
    state.mira = { x: 438, y: 522, facing: 1, target: null, pending: null };
    state.inventory = ['tideChart', 'emptyVial', 'shears'];
    state.dialogue = {
      speaker: 'Pell',
      text: 'Three lenses, Mira. Amber, teal and violet — then the dawn can remember itself.',
      choices: [],
    };
    state.flags.lensCount = 0;
  } else if (shot === 'archive') {
    state.scene = 'archive';
    state.mira = { x: 430, y: 524, facing: 1, target: null, pending: null };
    state.inventory = ['tideChart', 'brassCrank', 'moonwater'];
    state.flags.chartRead = true;
    state.flags.drawerOpen = true;
    state.dialogue = {
      speaker: 'Mira',
      text: 'Shell, star, moon. The archive has been keeping the crank for a careful reader.',
      choices: [],
    };
  } else if (shot === 'greenhouse') {
    state.scene = 'greenhouse';
    state.mira = { x: 492, y: 526, facing: 1, target: null, pending: null };
    state.inventory = ['shears', 'amberLens', 'emptyVial'];
    state.flags.vineCut = true;
    state.flags.flowerBloomed = true;
    state.flags.lensCount = 1;
    state.dialogue = {
      speaker: 'Mira',
      text: 'It bloomed. Pell, your moonflower was guarding the teal lens all along.',
      choices: [],
    };
  } else if (shot === 'ending') {
    state.scene = 'rooftop';
    state.mira = { x: 646, y: 526, facing: 1, target: null, pending: null };
    state.inventory = ['amberLens', 'tealLens', 'violetLens', 'brassCrank'];
    state.flags.vineCut = true;
    state.flags.flowerBloomed = true;
    state.flags.drawerOpen = true;
    state.flags.valvesDone = true;
    state.flags.wound = true;
    state.flags.lensesInstalled = 3;
    state.flags.ringsAligned = true;
    state.flags.ending = 'dawn';
    state.flags.lensCount = 3;
    state.flags.mothConservatory = true;
    state.flags.mothRooftop = true;
    state.flags.moths = 2;
    state.flags.seedlingsWatered = true;
    state.dialogue = {
      speaker: 'Pell',
      text: 'You chose the morning, Mira. I shall remember every petal of it.',
      choices: [],
    };
  }
  return state;
}

export const SHOT_NAMES = ['cover', 'archive', 'greenhouse', 'ending'];
