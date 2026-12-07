// THE LEVIATHAN ROAD — the Seven Soundings: worlds, legs, net, songs.
// Every proper noun here is original to this game. The migration route is ten
// priced legs; the song-current found at SPOUT re-prices every leg by -4.
export const WORLDS = [
  { name: 'CETUS',   kind: 'birthing giant', color: '#2fd8c8', x: 300, y: 320, r: 168, ring: true,  note: 'THE BIRTHING WORLD' },
  { name: 'SPOUT',   kind: 'geyser world',   color: '#37b6ff', x: 640, y: 170, r: 62,  ring: false, note: 'SONG-CURRENT HERE' },
  { name: 'KRILL',   kind: 'feeding ground', color: '#ff9d5c', x: 700, y: 470, r: 54,  ring: false, note: 'CALVES BEG FOR ESCORT' },
  { name: 'HADAL',   kind: 'trench world',   color: '#7a6cff', x: 900, y: 300, r: 48,  ring: false, note: 'DIVE 1,900m — SONG 2' },
  { name: 'PELAGIC', kind: 'open-ocean world', color: '#4dd0a6', x: 560, y: 580, r: 44, ring: false, note: '' },
  { name: 'LAGOON',  kind: 'nursery shallows', color: '#ffe066', x: 1060, y: 300, r: 40, ring: false, note: 'SONG 3' },
  { name: 'NARROW',  kind: 'the strait',      color: '#ff6b81', x: 1080, y: 600, r: 38, ring: false, note: 'HARPOON NET' },
  { name: 'FLOE',    kind: 'drifting ice field', color: '#cfe8ff', x: 840, y: 600, r: 46, ring: false, note: 'QUIET IN 3 DAYS' },
  { name: 'ABYSS',   kind: 'LOST',           color: '#5a5a5a', x: 1160, y: 320, r: 34, ring: false, note: 'TAKEN SOL 11' },
];

// Ten priced legs. Base cost is what the leg costs without the current;
// with the SPOUT song-current every leg costs 4 less. Total base 126;
// with the current 86 vs tank 64. The dilemma legs are 14 + 16 + 26 = 56.
export const LEGS = [
  { n: 1,  from: 'ABYSS EDGE', to: 'SPOUT',   base: 14 },
  { n: 2,  from: 'SPOUT',      to: 'KRILL',   base: 16 },
  { n: 3,  from: 'KRILL',      to: 'HADAL',   base: 11 },
  { n: 4,  from: 'HADAL',      to: 'PELAGIC', base: 9 },
  { n: 5,  from: 'PELAGIC',    to: 'LAGOON',  base: 12 },
  { n: 6,  from: 'LAGOON',     to: 'NARROW',  base: 14 },
  { n: 7,  from: 'NARROW',     to: 'FLOE',    base: 10 },
  { n: 8,  from: 'FLOE',       to: 'CETUS',   base: 26 },
  { n: 9,  from: 'HADAL',      to: 'DIVE',    base: 6,  detour: true },
  { n: 10, from: 'LAGOON',     to: 'SONG',    base: 8,  detour: true },
];
export function legCost(leg, current) {
  return leg.base - (current ? 4 : 0);
}
export function routeTotal(current) {
  return LEGS.reduce((s, l) => s + legCost(l, current), 0);
}

// The Harpoon Fleet's net across NARROW: three lines, cut one at a time (E).
// Cutting all three pays a new escort contract. The labels are the live
// status: at the scan (shot 2) no line is cut yet, so all three read
// HOLDING — the v1 labels said CUT on lines 1-2 while the board showed
// none cut and the log said 2/3 still up, three different answers.
export const NET = {
  title: 'HARPOON NET — NARROW',
  lines: ['LINE 1 — HOLDING', 'LINE 2 — HOLDING', 'LINE 3 — HOLDING [E]'],
  pay: 'ALL 3 CUT PAYS A NEW ESCORT CONTRACT',
  clock: 'FLEET 2 DAYS BEHIND — NET CLOSES IN 03:12',
};

// The pod's memory: three Elder Songs. One is aboard at the start (SONGS 1/3),
// the second sleeps in the HADAL trench, the third in the LAGOON shallows.
export const SONGS = [
  { n: 1, name: 'THE FIRST MIGRATION', where: 'ABOARD SV LULLABY', got: true },
  { n: 2, name: 'THE TRENCH LULLABY', where: 'HADAL — DIVE 1,900m', got: false },
  { n: 3, name: 'THE CALVING HYMN',   where: 'LAGOON SHALLOWS',    got: false },
];
