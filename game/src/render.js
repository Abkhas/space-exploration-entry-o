// THE LEVIATHAN ROAD v2 — canvas renderer. One 1280x720 frame per shot, drawn
// from the reconciled state in state.js, so the four screenshots agree.
// Deep-sea space: dark teal-navy, shaded sphere worlds, song-ringed whales.
import { WORLDS, LEGS, NET, SONGS, legCost, routeTotal } from './worlds.js';
import { DILEMMA } from './state.js';
import { quietWallX, quietTaken, quietTakenNote, drawQuiet } from './quiet.js';

export const W = 1280, H = 720;
const FONT = '"ui-monospace", Menlo, Consolas, monospace';

// Deterministic stars: same sky every run, no Math.random in a shot.
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const stars = (() => {
  const rnd = mulberry32(20261207);
  const out = [];
  for (let i = 0; i < 220; i++) out.push({ x: rnd() * W, y: rnd() * H, r: rnd() * 1.4 + 0.3, a: 0.25 + rnd() * 0.6 });
  return out;
})();

function bg(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#04121f'); g.addColorStop(0.55, '#062a33'); g.addColorStop(1, '#031018');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // faint teal nebula blobs
  for (const [x, y, r, c] of [[220, 140, 260, 'rgba(47,216,200,0.05)'], [1050, 520, 300, 'rgba(55,182,255,0.05)'], [640, 640, 280, 'rgba(122,108,255,0.04)']]) {
    const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, c); rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  for (const s of stars) {
    ctx.globalAlpha = s.a; ctx.fillStyle = '#cfe8ff';
    ctx.fillRect(s.x, s.y, s.r, s.r);
  }
  ctx.globalAlpha = 1;
}

function panel(ctx, x, y, w, h, fill = 'rgba(3,16,24,0.82)', stroke = 'rgba(120,200,220,0.45)') {
  ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = stroke; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
}
function text(ctx, s, x, y, size = 13, color = '#d7f2f2', bold = false, align = 'left') {
  ctx.font = `${bold ? '700 ' : ''}${size}px ${FONT}`;
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}
function wrapText(ctx, s, x, y, maxW, size = 13, color = '#d7f2f2', lh = 18) {
  ctx.font = `${size}px ${FONT}`;
  const words = s.split(' '); let line = '', yy = y;
  for (const wd of words) {
    const test = line ? line + ' ' + wd : wd;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillStyle = color; ctx.fillText(line, x, yy); line = wd; yy += lh;
    } else line = test;
  }
  if (line) { ctx.fillStyle = color; ctx.fillText(line, x, yy); }
  return yy + lh;
}

// A shaded sphere world: lit from the upper left, bands, ring for CETUS.
// opts.taken greys the world out and crosses it (a world THE QUIET took);
// opts.note replaces the note: a string swaps the text, null hides it,
// {x, y, align} moves it (the SONG-CURRENT HERE label used to sit behind
// a whale — it now clears it).
function drawWorld(ctx, w, opts = {}) {
  const { x, y, r } = w;
  const taken = !!opts.taken;
  const color = taken ? '#5a5a5a' : w.color;
  const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.1, x, y, r);
  g.addColorStop(0, '#ffffff'); g.addColorStop(0.18, color); g.addColorStop(1, '#04121f');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  // bands
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
  ctx.globalAlpha = 0.16; ctx.fillStyle = '#04121f';
  for (let i = -2; i <= 2; i++) ctx.fillRect(x - r, y + i * r * 0.38 - r * 0.07, r * 2, r * 0.14);
  ctx.globalAlpha = 1;
  // lost / taken world: grey + cross-hatch
  if (w.kind === 'LOST' || taken) {
    ctx.strokeStyle = 'rgba(160,160,160,0.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - r * 0.7, y - r * 0.7); ctx.lineTo(x + r * 0.7, y + r * 0.7);
    ctx.moveTo(x + r * 0.7, y - r * 0.7); ctx.lineTo(x - r * 0.7, y + r * 0.7); ctx.stroke();
  }
  ctx.restore();
  if (w.ring && !taken) {
    ctx.strokeStyle = 'rgba(255,214,120,0.75)'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(x, y + r * 0.12, r * 1.55, r * 0.34, -0.18, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,214,120,0.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x, y + r * 0.12, r * 1.75, r * 0.42, -0.18, 0, Math.PI * 2); ctx.stroke();
  }
  if (opts.label !== false) {
    text(ctx, w.name, x, y - r - 8, 14, taken ? '#9a9a9a' : '#eafcff', true, 'center');
    if (opts.note !== null && opts.note !== false) {
      const noteText = taken ? quietTakenNote(w.name)
        : (typeof opts.note === 'string' ? opts.note : w.note);
      if (noteText) {
        if (opts.note && typeof opts.note === 'object') {
          text(ctx, noteText, opts.note.x, opts.note.y, 11, '#8fb8c4', false, opts.note.align || 'center');
        } else {
          text(ctx, noteText, x, y + r + 16, 11, '#8fb8c4', false, 'center');
        }
      }
    }
  }
}

// A star-leviathan: big whale silhouette with glowing song-rings.
function drawLeviathan(ctx, x, y, s, flip = 1, alpha = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(flip * s, s); ctx.globalAlpha = alpha;
  // song-rings first (behind the body)
  ctx.strokeStyle = 'rgba(47,216,200,0.55)'; ctx.lineWidth = 2;
  for (const rr of [70, 95, 120]) {
    ctx.beginPath(); ctx.arc(30, 0, rr, -0.9, 0.9); ctx.stroke();
  }
  // body
  const g = ctx.createLinearGradient(-110, -30, 110, 30);
  g.addColorStop(0, '#1d5f6e'); g.addColorStop(0.5, '#2f8fa8'); g.addColorStop(1, '#123a4a');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-110, 0);
  ctx.bezierCurveTo(-70, -34, 10, -36, 62, -14);   // back
  ctx.bezierCurveTo(96, -4, 118, -22, 132, -30);   // tail up
  ctx.bezierCurveTo(120, -6, 104, 8, 84, 10);      // tail notch
  ctx.bezierCurveTo(104, 16, 116, 26, 128, 34);    // tail down
  ctx.bezierCurveTo(96, 30, 70, 22, 40, 20);       // belly
  ctx.bezierCurveTo(-20, 30, -80, 26, -110, 0);    // jaw
  ctx.closePath(); ctx.fill();
  // belly glow + eye
  ctx.fillStyle = 'rgba(207,232,255,0.35)';
  ctx.beginPath(); ctx.ellipse(-30, 12, 52, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(-84, -6, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// SV LULLABY: small escort ship, arrow hull + amber plume.
export function drawShip(ctx, x, y, angle = -0.5, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(s, s);
  const plume = ctx.createLinearGradient(-14, 0, -70, 0);
  plume.addColorStop(0, 'rgba(255,190,90,0.85)'); plume.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = plume;
  ctx.beginPath(); ctx.moveTo(-12, -3); ctx.lineTo(-72, -9); ctx.lineTo(-72, 9); ctx.lineTo(-12, 3); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#e8f4ff';
  ctx.beginPath(); ctx.moveTo(18, 0); ctx.lineTo(-12, -10); ctx.lineTo(-6, 0); ctx.lineTo(-12, 10); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffb84d'; ctx.beginPath(); ctx.arc(2, 0, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}


function topBar(ctx, st) {
  ctx.fillStyle = 'rgba(2,10,16,0.9)'; ctx.fillRect(0, 0, W, 34);
  ctx.fillStyle = 'rgba(120,200,220,0.4)'; ctx.fillRect(0, 34, W, 1);
  text(ctx, 'THE LEVIATHAN ROAD', 16, 22, 15, '#ffe9a8', true);
  text(ctx, 'SV LULLABY · CAPT. ODESSA KLINE', 250, 22, 12, '#8fb8c4');
  const right = `SOL ${st.sol} · FUEL ${st.fuel}/${st.fuelMax} · HULL ${st.hull}% · POD ${st.pod}/${st.podMax}`;
  text(ctx, right, W - 16, 22, 12, '#eafcff', true, 'right');
}

function bottomBar(ctx, st) {
  ctx.fillStyle = 'rgba(2,10,16,0.9)'; ctx.fillRect(0, 686, W, 34);
  ctx.fillStyle = 'rgba(120,200,220,0.4)'; ctx.fillRect(0, 686, W, 1);
  const figs = [
    `FUEL ${st.fuel}/${st.fuelMax}`, `HULL ${st.hull}%`, `POD ${st.pod}/${st.podMax}`,
    `SONG ${st.song}%`, `CALVES ${st.calves}/${st.calvesMax}`, `SITES ${st.sites}/${st.sitesMax}`,
    `CONTRACTS ${st.contracts}/${st.contractsMax}`, `SONGS ${st.songs}/${st.songsMax}`,
    `EVAC DUE SOL ${st.evacSol}`,
  ];
  text(ctx, figs.join('   ·   '), 16, 708, 12, '#cfe8ff');
}

function logPanel(ctx, x, y, w, h, title, lines) {
  panel(ctx, x, y, w, h);
  text(ctx, title, x + 12, y + 20, 12, '#ffe9a8', true);
  // Wrap every entry, then show only the last lines that fit the panel:
  // the live log grows unbounded as the player flies, and the newest event
  // must stay visible inside the frame. Staged logs are short enough that
  // the slice never triggers for them — their frames are unchanged.
  const all = [];
  for (const ln of lines) all.push(...wrapLines(ctx, ln, w - 24, 12));
  const maxLines = Math.floor((h - 42) / 18) + 1;
  const shown = all.slice(-maxLines);
  shown.forEach((ln, i) => text(ctx, ln, x + 12, y + 42 + i * 18, 12, '#d7f2f2'));
}
function wrapLines(ctx, s, maxW, size = 13) {
  ctx.font = `${size}px ${FONT}`;
  const words = s.split(' '); const out = []; let line = '';
  for (const wd of words) {
    const test = line ? line + ' ' + wd : wd;
    if (ctx.measureText(test).width > maxW && line) { out.push(line); line = wd; }
    else line = test;
  }
  if (line) out.push(line);
  return out;
}

function dilemmaBox(ctx, x, y, w, h) {
  panel(ctx, x, y, w, h, 'rgba(30,18,4,0.88)', 'rgba(255,190,90,0.6)');
  text(ctx, 'A CHOICE, CAPTAIN', x + 14, y + 22, 12, '#ffb84d', true);
  wrapText(ctx, DILEMMA.title, x + 14, y + 46, w - 28, 14, '#ffe9a8', 18);
  wrapText(ctx, DILEMMA.body, x + 14, y + 72, w - 28, 12, '#d7f2f2', 16);
  text(ctx, DILEMMA.math, x + 14, y + 108, 12, '#ff9d5c', true);
  text(ctx, DILEMMA.opt1, x + 14, y + 132, 11, '#cfe8ff');
  wrapText(ctx, DILEMMA.opt2, x + 14, y + 150, w - 28, 11, '#cfe8ff', 15);
}

// ---- shared map: worlds + route arcs + ship + whales + the Quiet ----
function drawMap(ctx, st, focus, hidden = []) {
  const taken = quietTaken(st);
  const notes = st.notes || {};
  const shown = WORLDS.filter((w) => !hidden.includes(w.name));
  for (const w of shown) {
    if (w.name === 'CETUS') drawWorld(ctx, w, { label: true, taken: taken.includes(w.name), note: notes[w.name] });
  }
  // route arcs between the small worlds
  ctx.strokeStyle = 'rgba(120,200,220,0.35)'; ctx.lineWidth = 1.5;
  ctx.setLineDash([6, 6]);
  const order = ['SPOUT', 'KRILL', 'HADAL', 'PELAGIC', 'LAGOON', 'NARROW', 'FLOE'];
  for (let i = 0; i < order.length - 1; i++) {
    const a = WORLDS.find((w) => w.name === order[i]);
    const b = WORLDS.find((w) => w.name === order[i + 1]);
    if (hidden.includes(a.name) || hidden.includes(b.name)) continue;
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  ctx.setLineDash([]);
  for (const w of shown) {
    if (w.name !== 'CETUS') drawWorld(ctx, w, { label: true, taken: taken.includes(w.name), note: notes[w.name] });
  }
  // the pod: three whales riding the route
  drawLeviathan(ctx, 500, 235, 0.8, 1);
  drawLeviathan(ctx, 640, 330, 0.62, 1, 0.9);
  drawLeviathan(ctx, 470, 420, 0.5, 1, 0.85);
  drawShip(ctx, 700, 300, -0.5, 1.15);
  if (focus) {
    ctx.strokeStyle = 'rgba(255,233,168,0.9)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(focus.x, focus.y, focus.r + 12, 0, Math.PI * 2); ctx.stroke();
  }
  drawQuiet(ctx, quietWallX(st), W);
}

function routeTable(ctx, x, y, w, st) {
  // On arrival the Quiet has taken legs 5-7: they strike through as TAKEN,
  // leg 8 reads FLOWN, and the footer names the loss. This is the ledger
  // design change (lever A): the taking re-prices the route, not just the map.
  const arrival = st.mode === 'arrival';
  const takenLegs = arrival ? [5, 6, 7] : [];
  const h = 34 + LEGS.length * 21 + 30 + (arrival ? 21 : 0);
  panel(ctx, x, y, w, h);
  text(ctx, 'ROUTE — TEN PRICED LEGS', x + 12, y + 22, 12, '#ffe9a8', true);
  LEGS.forEach((leg, i) => {
    const yy = y + 46 + i * 21;
    const cost = legCost(leg, st.current);
    const label = `${String(leg.n).padStart(2, ' ')}  ${leg.from} -> ${leg.to}${leg.detour ? '  (detour)' : ''}`;
    if (takenLegs.includes(leg.n)) {
      text(ctx, label, x + 12, yy, 12, '#6a6a72');
      ctx.font = `12px ${FONT}`;
      const tw = ctx.measureText(label).width;
      ctx.strokeStyle = 'rgba(255,107,129,0.85)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x + 12, yy - 4); ctx.lineTo(x + 12 + tw, yy - 4); ctx.stroke();
      text(ctx, 'TAKEN', x + w - 12, yy, 12, '#ff6b81', true, 'right');
    } else if (arrival && leg.n === 8) {
      text(ctx, label, x + 12, yy, 12, '#d7f2f2');
      text(ctx, `${leg.base} -> ${cost} FLOWN`, x + w - 12, yy, 12, '#2fd8c8', true, 'right');
    } else {
      text(ctx, label, x + 12, yy, 12, leg.detour ? '#8fb8c4' : '#d7f2f2');
      text(ctx, `${leg.base}${st.current ? ' -> ' + cost : ''}`, x + w - 12, yy, 12, st.current ? '#2fd8c8' : '#d7f2f2', true, 'right');
    }
  });
  const total = routeTotal(st.current);
  text(ctx, `TOTAL ${total} FUEL vs TANK ${st.fuelMax} — FUEL IS THE DECISION`, x + 12, y + h - 10 - (arrival ? 21 : 0), 11, '#ff9d5c', true);
  if (arrival) text(ctx, 'LEGS 5–7 GONE WITH THE QUIET — CETUS IS THE LAST LIT WORLD', x + 12, y + h - 10, 11, '#ff6b81', true);
}

function netBoard(ctx, x, y, w, st) {
  const h = 132;
  panel(ctx, x, y, w, h, 'rgba(24,6,10,0.85)', 'rgba(255,107,129,0.55)');
  text(ctx, NET.title, x + 12, y + 22, 12, '#ff9d9d', true);
  NET.lines.forEach((ln, i) => {
    const cut = i < st.netCut;
    text(ctx, (cut ? '✓ ' : '· ') + ln, x + 12, y + 46 + i * 20, 12, cut ? '#2fd8c8' : '#ffd7dc');
  });
  text(ctx, NET.pay, x + 12, y + 110, 11, '#ffe9a8', true);
  text(ctx, NET.clock, x + 12, y + 128, 11, '#ff9d9d');
}

function songBoard(ctx, x, y, w, st) {
  const h = 118;
  panel(ctx, x, y, w, h);
  text(ctx, 'ELDER SONGS — THE POD REMEMBERS', x + 12, y + 22, 12, '#ffe9a8', true);
  SONGS.forEach((s, i) => {
    const got = i < st.songs;
    text(ctx, `${got ? '♪' : '○'}  SONG ${s.n} — ${s.name}`, x + 12, y + 46 + i * 20, 12, got ? '#2fd8c8' : '#8fb8c4');
    text(ctx, s.where, x + w - 12, y + 46 + i * 20, 11, '#8fb8c4', false, 'right');
  });
  text(ctx, `SONGS ${st.songs}/${st.songsMax} — THE ARCHIVE ${st.songs === 3 ? 'IS WHOLE' : 'WAITS'}`, x + 12, y + h - 10, 11, '#ffe9a8', true);
}

// ---- the four shots ----
function shotCover(ctx, st) {
  bg(ctx);
  drawMap(ctx, st, null);
  dilemmaBox(ctx, 800, 56, 330, 178);
  logPanel(ctx, 16, 520, 480, 150, 'DISCOVERY LOG', st.log);
  text(ctx, 'WASD thrust · 1-8 select · ENTER fly · SPACE scan · E cut · R dive', 520, 676, 11, '#8fb8c4');
  topBar(ctx, st); bottomBar(ctx, st);
}

function shotScan(ctx, st) {
  bg(ctx);
  drawMap(ctx, st, WORLDS.find((w) => w.name === 'SPOUT'), ['HADAL', 'LAGOON']);
  // scan rings on SPOUT
  const sp = WORLDS.find((w) => w.name === 'SPOUT');
  ctx.strokeStyle = 'rgba(47,216,200,0.8)'; ctx.lineWidth = 2;
  for (const rr of [86, 112, 138]) { ctx.beginPath(); ctx.arc(sp.x, sp.y, rr, 0, Math.PI * 2); ctx.stroke(); }
  text(ctx, 'SONG-CURRENT FOUND — ALL LEGS -4 FUEL', sp.x, sp.y + 158, 12, '#2fd8c8', true, 'center');
  routeTable(ctx, 800, 56, 330, st);
  netBoard(ctx, 800, 430, 330, st);
  logPanel(ctx, 16, 520, 480, 150, 'DISCOVERY LOG', st.log);
  topBar(ctx, st); bottomBar(ctx, st);
}

function shotDive(ctx, st) {
  // the HADAL trench: full-bleed underwater descent
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#062a44'); g.addColorStop(0.6, '#041a2e'); g.addColorStop(1, '#010a14');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // trench walls closing in
  ctx.fillStyle = '#0a2036';
  ctx.beginPath(); ctx.moveTo(0, 34); ctx.lineTo(430, 34); ctx.lineTo(300, 686); ctx.lineTo(0, 686); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(W, 34); ctx.lineTo(850, 34); ctx.lineTo(980, 686); ctx.lineTo(W, 686); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#0d2c48';
  ctx.beginPath(); ctx.moveTo(0, 200); ctx.lineTo(430, 200); ctx.lineTo(330, 686); ctx.lineTo(0, 686); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(W, 200); ctx.lineTo(850, 200); ctx.lineTo(950, 686); ctx.lineTo(W, 686); ctx.closePath(); ctx.fill();
  // song-glyphs carved into the trench walls: the trench is a place, and
  // the Elder Song lives in its stone, not just in the log.
  const glyphs = [
    [120, 150, 22], [200, 260, 18], [90, 380, 20], [180, 480, 16], [120, 600, 22],
    [1050, 260, 20], [1000, 400, 22], [1100, 520, 18], [1150, 180, 16],
  ];
  for (const [gx, gy, gs] of glyphs) {
    ctx.strokeStyle = 'rgba(47,216,200,0.35)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(gx, gy, gs * 0.9, 0.3, Math.PI * 1.7); ctx.stroke();
    text(ctx, '♪', gx, gy + gs * 0.35, gs, 'rgba(47,216,200,0.5)', false, 'center');
  }
  // bioluminescent motes, denser than v1 (90 -> 150, same seed, same order)
  const rnd = mulberry32(4242);
  for (let i = 0; i < 150; i++) {
    const x = 330 + rnd() * 620, y = 60 + rnd() * 600;
    ctx.globalAlpha = 0.3 + rnd() * 0.6;
    ctx.fillStyle = ['#2fd8c8', '#7ae0ff', '#ffe066'][i % 3];
    ctx.beginPath(); ctx.arc(x, y, 1.5 + rnd() * 2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // depth ruler (right of the dive log panel) — starts above the banner so
  // the 0m label stays visible; the banner panel covers y56-130.
  text(ctx, '0m', 515, 48, 11, '#8fb8c4');
  text(ctx, '950m', 515, 360, 11, '#8fb8c4');
  text(ctx, '1,900m', 515, 640, 11, '#8fb8c4', true);
  ctx.strokeStyle = 'rgba(143,184,196,0.4)';
  ctx.beginPath(); ctx.moveTo(505, 40); ctx.lineTo(505, 650); ctx.stroke();
  // the diving bell + a leviathan calf below
  drawShip(ctx, 640, 330, Math.PI / 2, 1.6);
  ctx.fillStyle = 'rgba(255,233,168,0.25)';
  ctx.beginPath(); ctx.ellipse(640, 330, 130, 90, 0, 0, Math.PI * 2); ctx.fill();
  // the rescued calf rides the ship's light-beam UP: a second whale
  // silhouette mid-frame, the escort moment made visible, not just logged.
  ctx.fillStyle = 'rgba(255,233,168,0.10)';
  ctx.beginPath(); ctx.moveTo(632, 312); ctx.lineTo(648, 312); ctx.lineTo(668, 192); ctx.lineTo(612, 192); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,233,168,0.22)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(632, 312); ctx.lineTo(612, 192); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(648, 312); ctx.lineTo(668, 192); ctx.stroke();
  drawLeviathan(ctx, 640, 240, 0.34, 1, 0.95);
  text(ctx, 'THE CALF RIDES THE BEAM UP', 700, 243, 11, '#ffe9a8', true, 'left');
  drawLeviathan(ctx, 640, 560, 0.55, 1, 0.95);
  text(ctx, 'A CALF, HIDING IN THE DARK', 640, 620, 12, '#ffe9a8', true, 'center');
  panel(ctx, 380, 56, 520, 74, 'rgba(3,16,24,0.88)', 'rgba(47,216,200,0.6)');
  text(ctx, 'ELDER SONG 2 RECOVERED — THE TRENCH LULLABY', 640, 86, 15, '#2fd8c8', true, 'center');
  text(ctx, 'THE POD REMEMBERS THE WAY HOME · SONGS 2/3', 640, 110, 12, '#d7f2f2', false, 'center');
  // pressure / crush gauge: depth is a visible stake, read live from state —
  // the same gauge the live win path shows, not a staged prop.
  panel(ctx, 380, 140, 520, 44, 'rgba(3,16,24,0.88)', 'rgba(255,157,92,0.6)');
  text(ctx, `PRESSURE 1,900m — HULL ${st.hull}% · CRUSH AT 2,400m`, 640, 158, 12, '#ffe9a8', true, 'center');
  ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(400, 166, 480, 10);
  const pg = ctx.createLinearGradient(400, 0, 880, 0);
  pg.addColorStop(0, '#ffb84d'); pg.addColorStop(1, '#ff5c5c');
  ctx.fillStyle = pg; ctx.fillRect(400, 166, 480 * (1900 / 2400), 10);
  ctx.strokeStyle = 'rgba(255,92,92,0.9)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(880, 164); ctx.lineTo(880, 178); ctx.stroke();
  logPanel(ctx, 16, 520, 480, 150, 'DIVE LOG', st.log);
  text(ctx, 'HULL 88 -> 76 (-12 PRESSURE) · CALF FOUND · POD 5 -> 6', 16, 500, 12, '#ff9d9d', true);
  topBar(ctx, st); bottomBar(ctx, st);
}

function shotArrival(ctx, st) {
  bg(ctx);
  // The Quiet has advanced to x850: the dark strip on the far right edge,
  // with the wall's label, is the visible proof — LAGOON, NARROW, HADAL and
  // FLOE are behind it, and the route table strikes their legs through.
  drawQuiet(ctx, quietWallX(st), W);
  // CETUS again, now with the whole pod home: seven whales, six calves,
  // all swimming into the rings — the arrival is a calving-ground tableau.
  drawWorld(ctx, WORLDS.find((w) => w.name === 'CETUS'), { label: true });
  drawLeviathan(ctx, 560, 220, 0.95, 1);
  drawLeviathan(ctx, 660, 320, 0.7, 1, 0.9);
  drawLeviathan(ctx, 480, 430, 0.55, 1, 0.85);
  drawLeviathan(ctx, 540, 110, 0.5, 1, 0.9);
  drawLeviathan(ctx, 620, 520, 0.42, 1, 0.85);
  drawLeviathan(ctx, 180, 120, 0.45, 1, 0.9);
  drawLeviathan(ctx, 640, 640, 0.38, 1, 0.85);
  // six calves, small, in and around the rings
  drawLeviathan(ctx, 120, 330, 0.26, 1, 0.95);
  drawLeviathan(ctx, 130, 300, 0.26, -1, 0.95);
  drawLeviathan(ctx, 470, 280, 0.26, 1, 0.95);
  drawLeviathan(ctx, 500, 330, 0.26, -1, 0.95);
  drawLeviathan(ctx, 250, 420, 0.26, 1, 0.95);
  drawLeviathan(ctx, 430, 470, 0.26, -1, 0.95);
  drawShip(ctx, 700, 300, -0.5, 1.15);
  // small worlds at the edges, the route done (labels only — notes live in the panels)
  for (const [name, dx, dy] of [['SPOUT', 0, 0], ['KRILL', -60, 0], ['PELAGIC', 10, 20]]) {
    const w = WORLDS.find((x) => x.name === name);
    drawWorld(ctx, { ...w, x: w.x + dx, y: w.y + dy, r: w.r * 0.6 }, { label: true, note: false });
  }
  panel(ctx, 700, 56, 440, 108, 'rgba(3,16,24,0.88)', 'rgba(47,216,200,0.65)');
  text(ctx, 'CETUS OPENS ITS WATERS', 920, 92, 20, '#2fd8c8', true, 'center');
  text(ctx, '6 CALVES SAFE — THE POD IS HOME', 920, 122, 14, '#ffe9a8', true, 'center');
  text(ctx, 'PRESS R TO SAIL AGAIN', 920, 148, 12, '#d7f2f2', false, 'center');
  songBoard(ctx, 700, 184, 440, st);
  routeTable(ctx, 700, 322, 440, st);
  // taller log panel: six lines, and the order is the fix — calves-sheltered
  // comes before the Quiet-took line. Starts at y520 so CETUS's note
  // (baseline 504) clears its top edge.
  logPanel(ctx, 16, 520, 480, 150, 'ARRIVAL LOG', st.log);
  topBar(ctx, st); bottomBar(ctx, st);
}

export function drawShot(ctx, shot, st) {
  if (shot === 1) shotCover(ctx, st);
  else if (shot === 2) shotScan(ctx, st);
  else if (shot === 3) shotDive(ctx, st);
  else shotArrival(ctx, st);
}
