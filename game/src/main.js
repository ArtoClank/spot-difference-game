// main.js — Second Look: the same place, moments later.
//
// Two near-identical pictures side by side. Every difference is a small
// event that just happened in the place — a cat moved chairs, the OPEN sign
// flipped, a lantern was lit — and finding one tells you the story. Twelve
// campaign levels across three living scenes, a daily hunt from the date,
// zen and timed modes, a hint that costs score, a mirrored zoom lens that
// magnifies both panels at once, streaks, stars and a satisfying ring on
// every find. Keyboard and mouse; fully offline; art and sound in code.

import { LEVELS, THEMES, dailySeed, hashSeed, makePuzzle } from './scenes.js';
import { drawPanel } from './draw.js';
import { isMuted, setMuted, soundComplete, soundFind, soundHint, soundTick, soundWrong } from './audio.js';

const W = 1280, H = 720;
const PANEL_W = 560, PANEL_H = 460, PANEL_Y = 104;
const PANEL_X = [36, 684];
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W; canvas.height = H;
const statusEl = document.getElementById('status');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const store = {
  get(key, fallback) {
    try { const v = localStorage.getItem(`second-look-${key}`); return v === null ? fallback : JSON.parse(v); }
    catch { return fallback; }
  },
  set(key, value) { try { localStorage.setItem(`second-look-${key}`, JSON.stringify(value)); } catch { /* private mode */ } },
};

const state = {
  mode: 'campaign', // campaign | daily
  pace: 'zen',      // zen | timed
  level: Math.min(store.get('level', 0), LEVELS.length - 1),
  puzzle: null,
  score: 0, streak: 0, bestStreak: store.get('bestStreak', 0),
  wrong: 0, hints: 0, foundAt: [], startedAt: 0, elapsed: 0,
  timeLeft: 0, timeTotal: 0, over: false, won: false, stars: 0,
  toast: '', toastUntil: 0, hint: null, zoom: false,
  mouse: { x: -99, y: -99 }, wrongMarks: [], shakeUntil: 0,
  unlocked: store.get('unlocked', 0), starsByLevel: store.get('stars', {}),
  lastTickSecond: -1,
};

function levelSeed(level) { return hashSeed(`second-look-level-${level + 1}`); }

function startLevel(level, pace = state.pace) {
  state.mode = 'campaign';
  state.level = level;
  state.pace = pace;
  const spec = LEVELS[level];
  begin(makePuzzle(spec.theme, spec.diffs, levelSeed(level), spec.subtle));
}

function startDaily(pace = state.pace) {
  state.mode = 'daily';
  state.pace = pace;
  const seed = dailySeed();
  begin(makePuzzle(seed % THEMES.length, 8, seed, 0.5));
}

function begin(puzzle) {
  state.puzzle = puzzle;
  state.score = 0; state.streak = 0; state.wrong = 0; state.hints = 0;
  state.foundAt = []; state.over = false; state.won = false; state.stars = 0;
  state.hint = null; state.wrongMarks = []; state.elapsed = 0;
  state.startedAt = performance.now();
  state.timeTotal = 55 + puzzle.changes.length * 16;
  state.timeLeft = state.timeTotal;
  state.toast = `${puzzle.theme.name} — ${puzzle.theme.moment}. Find ${puzzle.changes.length} things that changed.`;
  state.toastUntil = performance.now() + 5200;
  announce(state.toast);
}

function remaining() { return state.puzzle.changes.filter((c) => !c.found).length; }

function announce(text) { if (statusEl) statusEl.textContent = text; }

function findChange(change, now) {
  change.found = true;
  state.foundAt.push(now);
  state.streak += 1;
  state.bestStreak = Math.max(state.bestStreak, state.streak);
  store.set('bestStreak', state.bestStreak);
  const gained = 100 + Math.min(state.streak - 1, 6) * 15;
  state.score += gained;
  state.toast = `${change.sentence}.  +${gained}${state.streak >= 3 ? `  ·  streak ×${state.streak}` : ''}`;
  state.toastUntil = now + 3400;
  if (state.hint && state.hint.slotId === change.slotId) state.hint = null;
  soundFind(state.streak);
  announce(`${change.sentence}. ${remaining()} left.`);
  if (remaining() === 0) complete(now);
}

function complete(now) {
  state.over = true; state.won = true;
  const secs = Math.round((now - state.startedAt) / 1000);
  const timeBonus = state.pace === 'timed' ? Math.max(0, Math.round(state.timeLeft)) * 4 : Math.max(0, 240 - secs);
  state.score += timeBonus;
  state.stars = state.wrong === 0 && state.hints === 0 ? 3
    : state.wrong + state.hints <= 3 ? 2 : 1;
  if (state.mode === 'campaign') {
    state.unlocked = Math.max(state.unlocked, Math.min(state.level + 1, LEVELS.length - 1));
    state.starsByLevel[state.level] = Math.max(state.starsByLevel[state.level] || 0, state.stars);
    store.set('unlocked', state.unlocked);
    store.set('stars', state.starsByLevel);
    store.set('level', Math.min(state.level + 1, LEVELS.length - 1));
  }
  soundComplete();
  announce(`Scene complete. Score ${state.score}, ${state.stars} stars.`);
}

function useHint(now) {
  if (state.over) return;
  const open = state.puzzle.changes.filter((c) => !c.found);
  if (!open.length) return;
  const change = open[Math.floor(Math.random() * open.length)];
  state.hint = { slotId: change.slotId, x: change.ax, y: change.ay, until: now + 2600 };
  state.hints += 1;
  state.score = Math.max(0, state.score - 60);
  state.streak = 0;
  state.toast = `Hint: look near ${change.label}.  −60`;
  state.toastUntil = now + 2600;
  soundHint();
  announce(state.toast);
}

// ---- input ----
function toGame(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (W / rect.width),
    y: (event.clientY - rect.top) * (H / rect.height),
  };
}

const buttons = [];
function button(id, x, y, w, h, label, opts = {}) {
  buttons.push({ id, x, y, w, h, ...opts });
  return { x, y, w, h, label };
}

canvas.addEventListener('pointermove', (event) => { state.mouse = toGame(event); });
canvas.addEventListener('pointerdown', (event) => {
  const { x, y } = toGame(event);
  const now = performance.now();
  for (const b of buttons) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h && !b.disabled) {
      press(b.id, now);
      return;
    }
  }
  if (state.over) return;
  for (let side = 0; side < 2; side++) {
    const px = x - PANEL_X[side], py = y - PANEL_Y;
    if (px < 0 || px > PANEL_W || py < 0 || py > PANEL_H) continue;
    // nearest unfound change whose A or B spot is within its fair radius
    let best = null, bestDist = Infinity;
    for (const change of state.puzzle.changes) {
      if (change.found) continue;
      const d = Math.min(Math.hypot(px - change.ax, py - change.ay), Math.hypot(px - change.bx, py - change.by));
      if (d < change.radius && d < bestDist) { best = change; bestDist = d; }
    }
    if (best) { findChange(best, now); return; }
    // a miss: small penalty, a fading cross, streak ends
    state.wrong += 1; state.streak = 0;
    state.score = Math.max(0, state.score - 25);
    if (state.pace === 'timed') state.timeLeft = Math.max(0, state.timeLeft - 3);
    state.wrongMarks.push({ side, x: px, y: py, until: now + 700 });
    state.shakeUntil = now + 220;
    state.toast = state.pace === 'timed' ? 'Not there. −25 and −3 seconds.' : 'Not there. −25.';
    state.toastUntil = now + 1600;
    soundWrong();
    return;
  }
});

function press(id, now) {
  if (id === 'hint') useHint(now);
  else if (id === 'zoom') state.zoom = !state.zoom;
  else if (id === 'mute') setMuted(!isMuted());
  else if (id === 'zen') restart(state.mode, 'zen');
  else if (id === 'timed') restart(state.mode, 'timed');
  else if (id === 'daily') startDaily();
  else if (id === 'campaign') startLevel(state.level);
  else if (id === 'next') {
    if (state.mode === 'daily') startLevel(0);
    else startLevel(Math.min(state.level + 1, LEVELS.length - 1));
  } else if (id === 'retry') restart(state.mode, state.pace);
  else if (id.startsWith('level-')) startLevel(Number(id.slice(6)));
}

function restart(mode, pace) {
  if (mode === 'daily') startDaily(pace); else startLevel(state.level, pace);
}

window.addEventListener('keydown', (event) => {
  const now = performance.now();
  const key = event.key.toLowerCase();
  if (key === 'h') useHint(now);
  else if (key === 'z') state.zoom = !state.zoom;
  else if (key === 'm') setMuted(!isMuted());
  else if (key === 't') restart(state.mode, state.pace === 'timed' ? 'zen' : 'timed');
  else if (key === 'd') startDaily();
  else if ((key === 'n' || key === 'enter' || key === ' ') && state.over) press('next', now);
  else if (key === 'r') restart(state.mode, state.pace);
});

// ---- drawing the frame ----
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function text(str, x, y, size, color, align = 'left', weight = 700, font = 'Georgia, serif') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function drawButton(b, label, active = false) {
  const hover = state.mouse.x >= b.x && state.mouse.x <= b.x + b.w && state.mouse.y >= b.y && state.mouse.y <= b.y + b.h;
  ctx.fillStyle = b.disabled ? 'rgba(255,255,255,0.06)' : active ? '#e9c46a' : hover ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.11)';
  rr(b.x, b.y, b.w, b.h, 12); ctx.fill();
  ctx.strokeStyle = active ? '#f4d98a' : 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1.6;
  rr(b.x, b.y, b.w, b.h, 12); ctx.stroke();
  text(label, b.x + b.w / 2, b.y + b.h / 2 + 1, 16, b.disabled ? 'rgba(244,241,222,0.35)' : active ? '#3a2c14' : '#f4f1de', 'center', 700, 'system-ui, sans-serif');
}

function drawMarkers(now) {
  state.puzzle.changes.forEach((change, i) => {
    if (!change.found) return;
    const age = now - (state.foundAt[state.puzzle.changes.slice(0, i + 1).filter((c) => c.found).length - 1] || now);
    const pulse = Math.max(0, 1 - age / 600);
    for (let side = 0; side < 2; side++) {
      const cx = PANEL_X[side] + (side === 0 ? change.ax : change.bx);
      const cy = PANEL_Y + (side === 0 ? change.ay : change.by);
      const r = Math.max(30, change.radius * 0.82) + pulse * 16;
      ctx.strokeStyle = `rgba(46,204,113,${0.95 - pulse * 0.3})`;
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, r + 4, 0, Math.PI * 2); ctx.stroke();
      // check badge
      ctx.fillStyle = '#2ecc71';
      ctx.beginPath(); ctx.arc(cx + r * 0.72, cy - r * 0.72, 13, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx + r * 0.72 - 6, cy - r * 0.72);
      ctx.lineTo(cx + r * 0.72 - 1.5, cy - r * 0.72 + 5);
      ctx.lineTo(cx + r * 0.72 + 7, cy - r * 0.72 - 5);
      ctx.stroke();
    }
  });
  // hint ring, shrinking onto the spot
  if (state.hint && now < state.hint.until) {
    const f = Math.min(1, Math.max(0, 1 - (state.hint.until - now) / 2600));
    for (let side = 0; side < 2; side++) {
      const cx = PANEL_X[side] + state.hint.x, cy = PANEL_Y + state.hint.y;
      ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 4;
      ctx.setLineDash([10, 8]);
      ctx.beginPath(); ctx.arc(cx, cy, 92 - f * 44, now / 300, now / 300 + Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  // wrong-click crosses
  state.wrongMarks = state.wrongMarks.filter((m) => now < m.until);
  for (const m of state.wrongMarks) {
    const cx = PANEL_X[m.side] + m.x, cy = PANEL_Y + m.y;
    ctx.strokeStyle = '#ef476f'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - 13, cy - 13); ctx.lineTo(cx + 13, cy + 13);
    ctx.moveTo(cx + 13, cy - 13); ctx.lineTo(cx - 13, cy + 13);
    ctx.stroke();
  }
}

function drawLens() {
  if (!state.zoom || state.over) return;
  const { x, y } = state.mouse;
  for (let side = 0; side < 2; side++) {
    const px = x - PANEL_X[side], py = y - PANEL_Y;
    if (px < 0 || px > PANEL_W || py < 0 || py > PANEL_H) continue;
    // the same spot, magnified, on BOTH panels so eyes can compare
    for (let s2 = 0; s2 < 2; s2++) {
      const cx = PANEL_X[s2] + px, cy = PANEL_Y + py, r = 80, zoom = 1.85;
      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
      ctx.translate(cx, cy); ctx.scale(zoom, zoom); ctx.translate(-px, -py);
      drawPanel(ctx, state.puzzle, s2 === 0 ? 'a' : 'b', 0, 0, PANEL_W, PANEL_H);
      ctx.restore();
      ctx.strokeStyle = '#f4f1de'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(30,26,22,0.7)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(cx, cy, r + 3, 0, Math.PI * 2); ctx.stroke();
    }
    return;
  }
}

function frame(now) {
  requestAnimationFrame(frame);
  if (!state.puzzle) return;
  const dt = Math.min(0.05, (now - (frame.last || now)) / 1000);
  frame.last = now;
  if (!state.over) {
    state.elapsed = (now - state.startedAt) / 1000;
    if (state.pace === 'timed' && !shot) {
      state.timeLeft -= dt;
      const sec = Math.ceil(state.timeLeft);
      if (sec <= 10 && sec !== state.lastTickSecond && sec > 0) { state.lastTickSecond = sec; soundTick(); }
      if (state.timeLeft <= 0) {
        state.timeLeft = 0; state.over = true; state.won = false;
        announce('Time up.');
      }
    }
  }

  buttons.length = 0;
  // backdrop: warm dark room so both pictures glow
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#241d33'); bg.addColorStop(1, '#171222');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  const shake = now < state.shakeUntil ? Math.sin(now / 18) * 4 : 0;
  ctx.save(); ctx.translate(shake, 0);

  // header
  text('SECOND LOOK', 36, 34, 30, '#f4f1de', 'left', 800);
  text('the same place, moments later', 38, 64, 16, 'rgba(244,241,222,0.72)', 'left', 400, 'Georgia, serif');
  const title = state.mode === 'daily'
    ? `Daily hunt · ${state.puzzle.theme.name}`
    : `Level ${state.level + 1} of ${LEVELS.length} · ${state.puzzle.theme.name}`;
  text(title, W / 2, 32, 22, '#ffd166', 'center', 700);
  // remaining counter: pips + words, readable at a glance
  const total = state.puzzle.changes.length, left = remaining();
  const pipW = 26, startX = W / 2 - (total * pipW) / 2;
  for (let i = 0; i < total; i++) {
    const cx = startX + i * pipW + pipW / 2;
    ctx.beginPath(); ctx.arc(cx, 64, 9, 0, Math.PI * 2);
    ctx.fillStyle = i < total - left ? '#2ecc71' : 'rgba(244,241,222,0.16)';
    ctx.fill();
    ctx.strokeStyle = i < total - left ? '#a7f3c9' : 'rgba(244,241,222,0.5)';
    ctx.lineWidth = 1.6; ctx.stroke();
    if (i < total - left) {
      ctx.strokeStyle = '#123524'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx - 4, 64); ctx.lineTo(cx - 1, 67.5); ctx.lineTo(cx + 5, 60); ctx.stroke();
    }
  }
  text(left === 0 ? 'all found!' : `${left} still hiding`, W / 2 + (total * pipW) / 2 + 16, 65, 17, '#f4f1de', 'left', 700, 'system-ui, sans-serif');
  text(`Score ${state.score}`, W - 36, 32, 22, '#f4f1de', 'right', 800, 'system-ui, sans-serif');
  const clockText = state.pace === 'timed'
    ? `${Math.floor(state.timeLeft / 60)}:${String(Math.floor(state.timeLeft % 60)).padStart(2, '0')} left`
    : `${Math.floor(state.elapsed / 60)}:${String(Math.floor(state.elapsed % 60)).padStart(2, '0')} · zen`;
  text(clockText, W - 36, 62, 16, state.pace === 'timed' && state.timeLeft < 15 ? '#ef476f' : 'rgba(244,241,222,0.75)', 'right', 700, 'system-ui, sans-serif');
  if (state.streak >= 2) text(`streak ×${state.streak}`, W - 150, 62, 16, '#ffd166', 'right', 800, 'system-ui, sans-serif');

  // time pressure you can feel: a draining bar + red frame at the end
  if (state.pace === 'timed') {
    const f = Math.max(0, state.timeLeft / state.timeTotal);
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; rr(36, 88, W - 72, 8, 4); ctx.fill();
    ctx.fillStyle = f < 0.18 ? '#ef476f' : '#ffd166';
    rr(36, 88, (W - 72) * f, 8, 4); ctx.fill();
    if (state.timeLeft < 15 && !state.over) {
      ctx.strokeStyle = `rgba(239,71,111,${0.45 + 0.35 * Math.sin(now / 160)})`;
      ctx.lineWidth = 6; ctx.strokeRect(3, 3, W - 6, H - 6);
    }
  }

  // the two moments
  drawPanel(ctx, state.puzzle, 'a', PANEL_X[0], PANEL_Y, PANEL_W, PANEL_H);
  drawPanel(ctx, state.puzzle, 'b', PANEL_X[1], PANEL_Y, PANEL_W, PANEL_H);
  text('BEFORE', PANEL_X[0] + 16, PANEL_Y + 22, 15, 'rgba(30,26,22,0.85)', 'left', 800, 'system-ui, sans-serif');
  text('A MOMENT LATER', PANEL_X[1] + PANEL_W - 16, PANEL_Y + 22, 15, 'rgba(30,26,22,0.85)', 'right', 800, 'system-ui, sans-serif');
  drawMarkers(now);
  drawLens();
  ctx.restore();

  // footer: story toast + controls
  const toastY = 600;
  ctx.fillStyle = 'rgba(255,255,255,0.07)'; rr(36, toastY - 24, 760, 48, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 1.4; rr(36, toastY - 24, 760, 48, 14); ctx.stroke();
  const toast = now < state.toastUntil ? state.toast
    : 'Click a difference in either picture. H hint · Z zoom lens · T timed · D daily';
  text(toast, 56, toastY + 1, 18, '#f4f1de', 'left', 600, 'Georgia, serif');

  drawButton(button('hint', 816, toastY - 24, 104, 48), 'Hint −60');
  drawButton(button('zoom', 932, toastY - 24, 104, 48), state.zoom ? 'Lens on' : 'Lens', state.zoom);
  drawButton(button(state.pace === 'timed' ? 'zen' : 'timed', 1048, toastY - 24, 104, 48),
    state.pace === 'timed' ? 'Zen' : 'Timed', state.pace === 'timed');
  drawButton(button('mute', 1164, toastY - 24, 80, 48), isMuted() ? 'Muted' : 'Sound');

  // level dots + daily
  for (let i = 0; i < LEVELS.length; i++) {
    const x = 36 + i * 46, y = 652;
    const locked = i > state.unlocked && !shot;
    const b = button(`level-${i}`, x, y, 38, 38, '', { disabled: locked });
    ctx.fillStyle = state.mode === 'campaign' && i === state.level ? '#e9c46a'
      : locked ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.13)';
    ctx.beginPath(); ctx.arc(x + 19, y + 19, 18, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 1.4; ctx.stroke();
    text(locked ? '·' : String(i + 1), x + 19, y + 20, 15,
      state.mode === 'campaign' && i === state.level ? '#3a2c14' : 'rgba(244,241,222,0.9)',
      'center', 800, 'system-ui, sans-serif');
    const stars = state.starsByLevel[i] || 0;
    if (stars) text('★'.repeat(stars), x + 19, y + 46, 11, '#ffd166', 'center', 700, 'system-ui, sans-serif');
    void b;
  }
  drawButton(button('daily', 612, 652, 150, 38), 'Daily hunt', state.mode === 'daily');
  drawButton(button('retry', 774, 652, 110, 38), 'Restart');
  text(`best streak ×${Math.max(state.bestStreak, state.streak)}`, W - 36, 672, 15, 'rgba(244,241,222,0.65)', 'right', 600, 'system-ui, sans-serif');

  if (state.over) drawOverlay(now);
}

function drawOverlay(now) {
  ctx.fillStyle = 'rgba(18,13,28,0.62)'; ctx.fillRect(0, 0, W, H);
  const w = 520, h = 330, x = (W - w) / 2, y = (H - h) / 2;
  ctx.fillStyle = '#2b213f'; rr(x, y, w, h, 24); ctx.fill();
  ctx.strokeStyle = '#e9c46a'; ctx.lineWidth = 3; rr(x, y, w, h, 24); ctx.stroke();
  if (state.won) {
    text(state.mode === 'daily' ? 'Daily hunt complete!' : `${state.puzzle.theme.name} — solved!`,
      W / 2, y + 52, 28, '#f4f1de', 'center', 800);
    for (let i = 0; i < 3; i++) {
      const cx = W / 2 + (i - 1) * 74, cy = y + 118, r = 30;
      ctx.beginPath();
      for (let k = 0; k < 10; k++) {
        const a = -Math.PI / 2 + (k / 10) * Math.PI * 2;
        const rad = k % 2 ? r * 0.45 : r;
        const px = cx + Math.cos(a) * rad, py = cy + Math.sin(a) * rad;
        if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = i < state.stars ? '#ffd166' : 'rgba(255,255,255,0.14)';
      ctx.fill();
    }
    const secs = Math.round(state.elapsed);
    text(`Score ${state.score} · ${state.puzzle.changes.length} changes · ${secs}s · ${state.wrong} misses · ${state.hints} hints`,
      W / 2, y + 176, 17, 'rgba(244,241,222,0.88)', 'center', 600, 'system-ui, sans-serif');
    text('Every difference was a little story. The next place is waiting.',
      W / 2, y + 208, 16, 'rgba(244,241,222,0.7)', 'center', 400);
    drawButton(button('next', W / 2 - 170, y + 240, 160, 52),
      state.mode === 'campaign' && state.level >= LEVELS.length - 1 ? 'Play again' : 'Next scene');
    drawButton(button('retry', W / 2 + 10, y + 240, 160, 52), 'Replay');
  } else {
    text('Time up — the moment passed', W / 2, y + 64, 28, '#f4f1de', 'center', 800);
    text(`${remaining()} change${remaining() === 1 ? '' : 's'} still hiding in ${state.puzzle.theme.name}.`,
      W / 2, y + 112, 18, 'rgba(244,241,222,0.88)', 'center', 600, 'system-ui, sans-serif');
    text(`Score ${state.score} · best streak ×${state.bestStreak}`,
      W / 2, y + 148, 17, 'rgba(244,241,222,0.75)', 'center', 600, 'system-ui, sans-serif');
    drawButton(button('retry', W / 2 - 170, y + 210, 160, 52), 'Try again');
    drawButton(button('zen', W / 2 + 10, y + 210, 160, 52), 'Zen instead');
  }
  void now;
}

// ---- staged screenshots (?shot=…) — real gameplay moments, same code ----
function stageShot() {
  const now = performance.now();
  if (shot === 'cover') {
    startLevel(3, 'zen'); // cat café, 6 changes
    state.puzzle.changes.slice(0, 3).forEach((c, i) => { c.found = true; state.foundAt.push(now - (3 - i) * 900); });
    state.score = 345; state.streak = 3; state.elapsed = 74;
    state.toast = 'Biscuit moved chairs.  +130  ·  streak ×3';
    state.toastUntil = now + 999999;
  } else if (shot === 'market') {
    startLevel(10, 'timed'); // night market, 10 changes, clock running low
    state.puzzle.changes.slice(0, 4).forEach((c, i) => { c.found = true; state.foundAt.push(now - (4 - i) * 900); });
    state.score = 520; state.streak = 4; state.timeLeft = 41; state.elapsed = 96;
    state.toast = 'A lantern was lit.  +145  ·  streak ×4';
    state.toastUntil = now + 999999;
  } else if (shot === 'workshop') {
    startLevel(11, 'zen'); // clock workshop, hardest, hint + lens showing
    state.puzzle.changes.slice(0, 5).forEach((c, i) => { c.found = true; state.foundAt.push(now - (5 - i) * 900); });
    state.score = 610; state.streak = 2; state.elapsed = 143; state.hints = 1;
    const open = state.puzzle.changes.find((c) => !c.found);
    state.hint = { slotId: open.slotId, x: open.ax, y: open.ay, until: now + 999999 };
    state.zoom = true;
    state.mouse = { x: PANEL_X[0] + Math.min(open.ax + 118, PANEL_W - 60), y: PANEL_Y + Math.max(open.ay - 70, 80) };
    state.toast = `Hint: look near ${open.label}.  −60`;
    state.toastUntil = now + 999999;
  } else if (shot === 'daily') {
    startDaily('zen');
    state.puzzle.changes.slice(0, 6).forEach((c, i) => { c.found = true; state.foundAt.push(now - (6 - i) * 900); });
    state.score = 780; state.streak = 6; state.elapsed = 121;
    state.toast = `${state.puzzle.changes[5].sentence}.  +175  ·  streak ×6`;
    state.toastUntil = now + 999999;
  }
  state.startedAt = now - state.elapsed * 1000;
}

if (shot) stageShot();
else startLevel(state.level);
requestAnimationFrame(frame);
