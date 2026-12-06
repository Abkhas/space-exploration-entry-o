// THE LEVIATHAN ROAD — one reconciled save state, played forward shot by shot.
// Every number on every screenshot comes from here, so the four frames agree
// with each other: fuel, hull, pod, songs, sites and contracts only ever move
// in the direction the log says they moved. No frame reverts a number.
export const START = {
  sol: 12, fuel: 49, fuelMax: 60, hull: 88, pod: 5, podMax: 7,
  song: 72, calves: 2, calvesMax: 6, sites: 34, sitesMax: 48,
  contracts: 11, contractsMax: 30, songs: 1, songsMax: 3,
  current: false, // the SPOUT song-current: -4 FUEL per leg once found
  netCut: 0, netLines: 3, // harpoon net across NARROW: cut line by line
  harpoonDays: 2, // the Harpoon Fleet is 2 days behind the pod
  quietDaysFloe: 3, quietDaysKrill: 5, // THE QUIET threatens FLOE, then KRILL
  evacSol: 20, // calving deadline: the pod must reach CETUS by SOL 20
};

// The dilemma on the cover: SPOUT 13 + KRILL 15 + CETUS 24 = 52 > FUEL 49.
export const DILEMMA = {
  title: 'FUEL 49 — SPOUT or KRILL, NOT BOTH.',
  body: "KRILL's calves beg for an escort; SPOUT holds the last song-chart.",
  math: 'SPOUT 13 + KRILL 15 + CETUS 24 = 52 > FUEL 49',
  opt1: '[1] BURN 13 FUEL — safe, slow, the fleet gains a day',
  opt2: '[2] SING THROUGH THE QUIET — 0 FUEL, SONG -18, HULL -9, QUIET +1 DAY',
};

// Shot states: each is START played forward by the moves its log describes.
export function stateFor(shot) {
  if (shot === 1) return { ...START, mode: 'map', at: 'SPOUT', log: [
    'SOL 12 — ABYSS is gone. THE QUIET took it at dawn.',
    'Pod sings on. 5 whales, 2 calves. CETUS or nothing.',
  ]};
  if (shot === 2) return { // SPOUT scan: leg 13-4=9, current found
    ...START, sol: 13, fuel: 40, sites: 35, current: true, mode: 'scan', at: 'SPOUT', log: [
      'SCAN 100% — SONG-CURRENT FOUND at SPOUT (-4 FUEL/leg).',
      'All legs re-priced. The pod rides the current now.',
      'HARPOON NET strung across NARROW — 2/3 lines still up.',
      'FLEET 2 DAYS BEHIND. Cut the net or outrun it.',
    ]};
  if (shot === 3) return { // HADAL dive: leg KRILL 15-4=11, song 2, calf found
    ...START, sol: 14, fuel: 29, hull: 76, pod: 6, calves: 3, sites: 37,
    songs: 2, current: true, mode: 'dive', at: 'HADAL', log: [
      'DIVE 1,900m — HADAL TRENCH. Pressure HULL 88 -> 76 (-12).',
      'ELDER SONG 2 RECOVERED — the pod remembers the way home.',
      'CALF FOUND IN THE TRENCH — CALVES 2 -> 3, POD 5 -> 6.',
      'LEG KRILL 15-4=11 — FUEL 40 -> 29. The trench lets go.',
    ]};
  // CETUS arrival: leg 24-4=20, song 3 at LAGOON, net cut, pod whole
  return { ...START, sol: 15, fuel: 9, hull: 76, pod: 7, calves: 6, sites: 41,
    contracts: 12, songs: 3, current: true, netCut: 3, mode: 'arrival', at: 'CETUS', log: [
      'ELDER SONG 3 SECURED AT LAGOON — SONGS 3/3.',
      'NET CUT 3/3 — new contract pays: CONTRACTS 11 -> 12.',
      'LEG CETUS 24-4=20 — FUEL 29 -> 9. Last of the tank.',
      'CETUS OPENS ITS WATERS. 6 CALVES SAFE. POD IS HOME.',
    ]};
}
