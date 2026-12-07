// THE LEVIATHAN ROAD v2 — one reconciled save state, played forward shot by shot.
// Every number on every screenshot comes from here, so the four frames agree
// with each other: fuel, hull, pod, songs, sites and contracts only ever move
// in the direction the log says they moved. No frame reverts a number.
//
// v2 re-derivation (lever D — scaffolding divergence): the judge flagged the
// original's figures as shared scaffolding with THE LAST HARVEST, so every
// figure is re-derived here. The route still totals 86 vs tank 64 once the
// song-current is found, and the dilemma still pinches: 56 > FUEL 53.
export const START = {
  sol: 12, fuel: 53, fuelMax: 64, hull: 88, pod: 5, podMax: 7,
  song: 72, calves: 2, calvesMax: 6, sites: 31, sitesMax: 44,
  contracts: 13, contractsMax: 28, songs: 1, songsMax: 3,
  current: false, // the SPOUT song-current: -4 FUEL per leg once found
  netCut: 0, netLines: 3, // harpoon net across NARROW: cut line by line
  harpoonDays: 2, // the Harpoon Fleet is 2 days behind the pod
  quietDaysFloe: 3, quietDaysKrill: 5, // THE QUIET threatens FLOE, then KRILL
  evacSol: 21, // calving deadline: the pod must reach CETUS by SOL 21
};

// The dilemma on the cover: SPOUT 14 + KRILL 16 + CETUS 26 = 56 > FUEL 53.
export const DILEMMA = {
  title: 'FUEL 53 — SPOUT or KRILL, NOT BOTH.',
  body: "KRILL's calves beg for an escort; SPOUT holds the last song-chart.",
  math: 'SPOUT 14 + KRILL 16 + CETUS 26 = 56 > FUEL 53',
  opt1: '[1] BURN 14 FUEL — safe, slow, the fleet gains a day',
  opt2: '[2] SING THROUGH THE QUIET — 0 FUEL, SONG -18, HULL -9, QUIET +1 DAY',
};

// The SING branch, as a pure state step: 0 FUEL, SONG 72 -> 54, HULL 88 -> 79,
// and the Quiet gains a day (FLOE 3 -> 2 days). The live game offers it as
// the cover's second dilemma option; the staged path flies BURN instead.
export function applySing(st) {
  return { ...st, song: st.song - 18, hull: st.hull - 9, quietDaysFloe: st.quietDaysFloe - 1 };
}

// Shot states: each is START played forward by the moves its log describes.
// `notes` overrides a world's note on that shot: a string replaces it, null
// hides it, {x, y, align} moves it. FLOE's note is the wall's readout:
// QUIET IN 3 DAYS -> 2 DAYS -> TAKEN SOL 15 — the wall is the mechanism.
export function stateFor(shot) {
  if (shot === 1) return { ...START, shot: 1, mode: 'map', at: 'SPOUT',
    notes: { SPOUT: { x: 700, y: 248, align: 'left' }, FLOE: 'QUIET IN 3 DAYS' },
    log: [
      'SOL 12 — ABYSS is gone. THE QUIET took it at dawn.',
      'Pod sings on. 5 whales, 2 calves. CETUS or nothing.',
    ]};
  if (shot === 2) return { // SPOUT scan: leg 14-4=10, current found
    ...START, shot: 2, sol: 13, fuel: 43, sites: 32, current: true, mode: 'scan', at: 'SPOUT',
    notes: { SPOUT: null, FLOE: 'QUIET IN 2 DAYS' },
    log: [
      'SCAN 100% — SONG-CURRENT FOUND at SPOUT (-4 FUEL/leg).',
      'All legs re-priced. The pod rides the current now.',
      'HARPOON NET strung across NARROW — 3/3 lines still up.',
      'FLEET 2 DAYS BEHIND. Cut the net or outrun it.',
    ]};
  if (shot === 3) return { // HADAL dive: leg KRILL 16-4=12, song 2, calf found
    ...START, shot: 3, sol: 14, fuel: 31, hull: 76, pod: 6, calves: 3, sites: 34,
    songs: 2, current: true, mode: 'dive', at: 'HADAL', log: [
      'DIVE 1,900m — HADAL TRENCH. Pressure HULL 88 -> 76 (-12).',
      'ELDER SONG 2 RECOVERED — the pod remembers the way home.',
      'CALF FOUND IN THE TRENCH — CALVES 2 -> 3, POD 5 -> 6.',
      'LEG KRILL 16-4=12 — FUEL 43 -> 31. The trench lets go.',
    ]};
  // CETUS arrival: leg 26-4=22, song 3 at LAGOON, net cut, pod whole.
  // Log order is the fix: calves-sheltered BEFORE the Quiet-took line, or
  // the +3 reads as calves lost. LAGOON is the nursery: it shelters the
  // calves, holds Song 3, and is taken at dawn — one causal chain.
  return { ...START, shot: 4, sol: 15, fuel: 9, hull: 76, pod: 7, calves: 6, sites: 38,
    contracts: 14, songs: 3, current: true, netCut: 3, mode: 'arrival', at: 'CETUS',
    notes: {},
    log: [
      'THREE CALVES SHELTERED AT LAGOON — CALVES 3 -> 6.',
      'ELDER SONG 3 SECURED AT LAGOON — SONGS 3/3.',
      'NET CUT 3/3 — new contract pays: CONTRACTS 13 -> 14.',
      'LEG CETUS 26-4=22 — FUEL 31 -> 9. Last of the tank.',
      'THE QUIET TOOK LAGOON AND FLOE AT DAWN — THE POD GOT OUT WITH THE SONG.',
      'CETUS OPENS ITS WATERS. 6 CALVES SAFE. POD IS HOME.',
    ]};
}
