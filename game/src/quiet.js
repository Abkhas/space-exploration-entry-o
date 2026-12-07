// THE QUIET, ADVANCING — the silence-front as terrain, not a timer.
// One job: the wall's leading edge per shot, which worlds are taken per
// shot, and the taken-worlds render. The edge moves left across the map
// shots (1150 -> 1100 -> 850); every world behind it is TAKEN, greyed and
// crossed like ABYSS — and the taking re-prices the route (render.js).
// Live play has no shot number, so the wall advances with the sol instead.
export const QUIET = {
  wallX: { 1: 1150, 2: 1100, 4: 850 }, // shot 3 is the dive — no wall
  taken: {
    1: ['ABYSS'],
    2: ['ABYSS'],
    4: ['ABYSS', 'LAGOON', 'NARROW', 'HADAL', 'FLOE'],
  },
  takenSol: { ABYSS: 11, LAGOON: 15, NARROW: 15, HADAL: 15, FLOE: 15 },
};

export function quietWallX(st) {
  if (st.shot && QUIET.wallX[st.shot] !== undefined) return QUIET.wallX[st.shot];
  // live play: the wall advances with the sol, and stays at its furthest
  // advance once the taking has happened (sol 15+) — it never jumps back.
  if (st.sol >= 15) return 850;
  return { 12: 1150, 13: 1100, 14: 1000 }[st.sol] ?? 1150;
}

export function quietTaken(st) {
  if (st.shot && QUIET.taken[st.shot]) return QUIET.taken[st.shot];
  return st.sol >= 15 ? QUIET.taken[4] : ['ABYSS'];
}

export function quietTakenNote(name) {
  return `TAKEN SOL ${QUIET.takenSol[name] ?? 15}`;
}

const FONT = '"ui-monospace", Menlo, Consolas, monospace';
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// THE QUIET: a dark silence-wall closing from the right edge, its leading
// edge at x0. The wall is the mechanism; any countdown note is only its
// readout — never the reverse.
export function drawQuiet(ctx, x0, W) {
  const H = 720;
  const g = ctx.createLinearGradient(x0, 0, W, 0);
  g.addColorStop(0, 'rgba(8,8,12,0)'); g.addColorStop(1, 'rgba(8,8,12,0.94)');
  ctx.fillStyle = g; ctx.fillRect(x0, 34, W - x0, 652);
  ctx.fillStyle = 'rgba(140,140,160,0.5)';
  const rnd = mulberry32(77);
  for (let y = 40; y < 686; y += 14) {
    const jx = x0 + rnd() * 26;
    ctx.fillRect(jx, y, 2, 2);
  }
  ctx.save(); ctx.translate(1226, 360); ctx.rotate(-Math.PI / 2);
  ctx.font = `700 15px ${FONT}`; ctx.fillStyle = '#b9b9c9'; ctx.textAlign = 'center';
  ctx.fillText('THE QUIET', 0, 0);
  ctx.restore();
  ctx.font = `9px ${FONT}`; ctx.fillStyle = '#8a8a9a'; ctx.textAlign = 'center';
  ctx.fillText('SILENCE SWALLOWS SONG', 1215, 660);
}
