// THE LEVIATHAN ROAD — playable loop + deterministic shot mode.
// ?shot=1..4 renders one fixed frame (same seed, same frame, every run).
// Without ?shot, the game plays: WASD thrust with drift, 1-8 select a world,
// ENTER fly the priced leg, SPACE scan, E cut a net line, R dive at HADAL,
// R restart after the pod reaches CETUS.
import { stateFor, START, DILEMMA } from './state.js';
import { WORLDS, LEGS, legCost } from './worlds.js';
import { drawShot, drawShip, W, H } from './render.js';

const params = new URLSearchParams(location.search);
const shot = Number(params.get('shot') || 0);
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
canvas.width = W; canvas.height = H;

if (shot >= 1 && shot <= 4) {
  const st = stateFor(shot);
  drawShot(ctx, shot, st);
  status.textContent =
    `THE LEVIATHAN ROAD — shot ${shot}: SOL ${st.sol}, FUEL ${st.fuel}, POD ${st.pod}/${st.podMax}, SONGS ${st.songs}/${st.songsMax}.`;
} else {
  play();
}

function play() {
  const st = { ...START, mode: 'map', at: 'SPOUT', x: 700, y: 300, vx: 0, vy: 0, sel: 0,
    log: ['SOL 12 — ABYSS is gone. THE QUIET took it at dawn.', 'Pod sings on. 5 whales, 2 calves. CETUS or nothing.'] };
  const keys = {};
  addEventListener('keydown', (e) => {
    keys[e.key.toLowerCase()] = true;
    if (e.key === 'Enter') fly(st);
    if (e.key === ' ') { e.preventDefault(); scan(st); }
    if (e.key.toLowerCase() === 'e') cut(st);
    if (e.key.toLowerCase() === 'r') dive(st);
    if (/^[1-8]$/.test(e.key)) st.sel = Number(e.key) - 1;
  });
  addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const acc = 260;
    if (keys['w'] || keys['arrowup']) st.vy -= acc * dt;
    if (keys['s'] || keys['arrowdown']) st.vy += acc * dt;
    if (keys['a'] || keys['arrowleft']) st.vx -= acc * dt;
    if (keys['d'] || keys['arrowright']) st.vx += acc * dt;
    st.vx *= 0.985; st.vy *= 0.985; // drift: thrust fades, motion lingers
    st.x = Math.max(40, Math.min(W - 40, st.x + st.vx * dt));
    st.y = Math.max(60, Math.min(660, st.y + st.vy * dt));
    // the frame follows the mode: map, scan, dive, or arrival
    const shotNo = st.mode === 'scan' ? 2 : st.mode === 'dive' ? 3 : st.mode === 'arrival' ? 4 : 1;
    drawShot(ctx, shotNo, st);
    if (shotNo === 1) drawShip(ctx, st.x, st.y, Math.atan2(st.vy, st.vx) || -0.5, 1.15);
    status.textContent = `SOL ${st.sol}, FUEL ${st.fuel}, HULL ${st.hull}%, POD ${st.pod}/${st.podMax}.`;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function fly(st) {
  const leg = LEGS[st.sel];
  if (!leg || st.mode !== 'map') return;
  const cost = legCost(leg, st.current);
  if (st.fuel < cost) { st.log.push(`NOT ENOUGH FUEL for ${leg.to} (${cost}).`); return; }
  st.fuel -= cost; st.sol += 1; st.sites += 1; st.at = leg.to;
  st.log.push(`LEG ${leg.from} -> ${leg.to} — FUEL -${cost}. SOL ${st.sol}.`);
  if (leg.to === 'CETUS') {
    st.mode = 'arrival'; st.calves = st.calvesMax; st.pod = st.podMax;
    st.log.push('CETUS OPENS ITS WATERS. 6 CALVES SAFE. THE POD IS HOME.');
  }
  if (leg.to === 'SPOUT' && !st.current) {
    // The scan finds the current at SPOUT — and the current re-prices every
    // leg, including the one just flown: the leg that cost 14 costs 10, so
    // the current carries the last stretch back (+4). This is what makes
    // the live win path land on the staged numbers (FUEL 43 -> 31 -> 9).
    st.current = true; st.fuel += 4;
    st.log.push('SONG-CURRENT FOUND at SPOUT — ALL LEGS -4 FUEL.');
    st.log.push('The current carries the last leg: FUEL +4 back.');
  }
}

function scan(st) {
  if (st.mode !== 'map') return;
  st.mode = 'scan';
  st.log.push(`SCAN 100% at ${st.at} — the current re-prices the route.`);
  setTimeout(() => { st.mode = 'map'; }, 1500);
}

function cut(st) {
  if (st.at !== 'NARROW' || st.netCut >= 3) return;
  st.netCut += 1;
  st.log.push(`NET LINE ${st.netCut}/3 CUT at NARROW.`);
  if (st.netCut === 3) { st.contracts += 1; st.log.push('ALL 3 CUT — a new escort contract pays.'); }
}

function dive(st) {
  // The HADAL trench opens off KRILL: the staged dive follows the KRILL leg,
  // so the dive is available from KRILL as well as from HADAL itself.
  if ((st.at === 'HADAL' || st.at === 'KRILL') && st.songs < 2) {
    st.mode = 'dive'; st.hull -= 12; st.songs = 2; st.calves += 1; st.pod += 1;
    st.log.push('DIVE 1,900m — ELDER SONG 2 RECOVERED. A calf found in the dark.');
    setTimeout(() => { st.mode = 'map'; }, 2000);
  } else if (st.mode === 'arrival') {
    Object.assign(st, { ...START, mode: 'map', at: 'SPOUT', x: 700, y: 300, vx: 0, vy: 0, sel: 0,
      log: ['SOL 12 — the pod sails again. CETUS or nothing.'] });
  }
}
