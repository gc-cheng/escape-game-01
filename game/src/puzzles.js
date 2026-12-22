// puzzles.js — the room's state and its three chained locks.
// Lock 1 (drawer): lamp light finds the brass key in the dark corner.
// Lock 2 (safe): the tide chart's high-tide hour is the combination.
// Lock 3 (signal): the almanac page's long/short pattern, cranked by hand.
// Pure state + rules here; main.js owns the DOM, art.js owns the pictures.

export const SAFE_COMBINATION = [7, 4, 2];       // high tide 07:42
export const SIGNAL_PATTERN = ['long', 'short', 'long'];

export const ITEMS = {
  lamp:    { name: 'Oil lamp',     blurb: 'A brass oil lamp, trimmed and full. It throws a brave little circle of light.' },
  key:     { name: 'Brass key',    blurb: 'A small brass key, cold from the floorboards. It smells faintly of lamp oil.' },
  almanac: { name: 'Almanac page', blurb: 'Torn from the keeper’s almanac. The margin is crowded with pencil.' },
  crank:   { name: 'Crank handle', blurb: 'A heavy iron crank with a wooden grip, kept oiled and ready.' },
};

export function freshState() {
  return {
    started: false,
    finished: false,
    hasLamp: false,
    cornerLit: false,
    hasKey: false,
    drawerOpen: false,     // lock 1
    hasAlmanac: false,
    safeOpen: false,       // lock 2
    hasCrank: false,
    crankFitted: false,
    signalDone: false,     // lock 3
    doorOpen: false,
    inventory: [],
    selected: null,
    hintsUsed: 0,
    hintLevel: 0,
    startedAt: 0,
    finishedAt: 0,
    clockMinutes: 0,
    signalFlash: false,
  };
}

export function locksDone(s) {
  return [s.drawerOpen, s.safeOpen, s.signalDone].filter(Boolean).length;
}

export function objective(s) {
  if (s.doorOpen) return 'Dawn, and the door stands open.';
  if (s.signalDone) return 'The bolt has slid. Open the door.';
  if (s.crankFitted) return 'Set the signal the almanac describes, then pull.';
  if (s.hasCrank) return 'Fit the crank to the signal box beside the door.';
  if (s.safeOpen) return 'Take what the safe was keeping.';
  if (s.hasAlmanac) return 'The safe keeps the hour the tide turns. Read the chart.';
  if (s.drawerOpen) return 'Take the almanac page from the drawer.';
  if (s.hasKey) return 'The brass key wants a lock. The desk drawer, perhaps.';
  if (s.cornerLit) return 'Something glints by the coat stand.';
  if (s.hasLamp) return 'Shine the lamp into the dark corner by the coats.';
  return 'The storm has barred the door. Take the oil lamp from the desk.';
}

const HINTS = [
  // stage 0: no lamp yet
  ['Everything useful tonight starts with light.',
   'The oil lamp sits on the desk, right of the logbook. Click it to take it.'],
  // stage 1: lamp, corner dark
  ['One corner of the room is darker than the rest.',
   'Select the oil lamp in your satchel, then click the dark corner by the coat stand.'],
  // stage 2: corner lit, key visible
  ['The lamplight caught something brass.',
   'Click the glinting key by the coat stand to pick it up.'],
  // stage 3: key, drawer locked
  ['A small key for a small lock.',
   'Select the brass key, then click the desk drawer.'],
  // stage 4: drawer open, no almanac
  ['The drawer was keeping paper, not treasure.',
   'Click the open drawer to take the almanac page.'],
  // stage 5: almanac, safe locked
  ['“The safe keeps the hour the tide turns.” Which hour is that?',
   'Read the tide chart on the wall. High tide tonight is 07:42 — try 7, 4, 2 on the safe dial.'],
  // stage 6: safe open, no crank
  ['Iron, oiled and waiting.',
   'Click the open safe to take the crank handle.'],
  // stage 7: crank in hand
  ['The signal box by the door is missing its handle.',
   'Select the crank handle, then click the signal box beside the door.'],
  // stage 8: crank fitted
  ['The almanac page remembers the relief signal.',
   'Read the almanac: LONG, SHORT, LONG. Set the three levers, then pull the crank.'],
  // stage 9: signal done
  ['Somewhere out in the storm, a ship answered.',
   'Click the door.'],
];

export function hintStage(s) {
  if (s.signalDone) return 9;
  if (s.crankFitted) return 8;
  if (s.hasCrank) return 7;
  if (s.safeOpen) return 6;
  if (s.hasAlmanac) return 5;
  if (s.drawerOpen) return 4;
  if (s.hasKey) return 3;
  if (s.cornerLit) return 2;
  if (s.hasLamp) return 1;
  return 0;
}

export function nextHint(s) {
  const stage = hintStage(s);
  const pair = HINTS[stage];
  const text = pair[Math.min(s.hintLevel, pair.length - 1)];
  s.hintLevel = Math.min(s.hintLevel + 1, pair.length - 1);
  s.hintsUsed += 1;
  return text;
}

export function gradeFor(seconds, hints) {
  const score = seconds + hints * 45;
  if (score <= 240) return 'S';
  if (score <= 420) return 'A';
  if (score <= 660) return 'B';
  return 'C';
}

export function gradeLine(grade) {
  return {
    S: 'Out before the kettle boiled. The relief keeper will never believe it.',
    A: 'A tidy escape. The cat slept through the whole thing.',
    B: 'Free at last, if a little rumpled. Dawn forgives everything.',
    C: 'The storm gave up before you did. That counts.',
  }[grade];
}
