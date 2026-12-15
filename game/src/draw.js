// draw.js — every picture in Second Look is drawn in code on canvas: three
// hand-built places (cat café, night market, clock workshop) and the props
// that live in them. No images, no fonts, no network. Both panels call the
// same routines with the same slot list, so the only pixels that can differ
// are the declared changes.

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}
function line(ctx, x1, y1, x2, y2, stroke, w = 2) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke();
}
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, Math.round(((n >> 16) & 255) * f)));
  const g = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * f)));
  const b = Math.min(255, Math.max(0, Math.round((n & 255) * f)));
  return `rgb(${r},${g},${b})`;
}

// ---- place backgrounds (identical in both panels by construction) ----
function background(ctx, theme, W, H) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, theme.sky); g.addColorStop(0.72, theme.wall); g.addColorStop(1, theme.wallLow);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // floor
  ctx.fillStyle = theme.floor; ctx.fillRect(0, H - 78, W, 78);
  ctx.strokeStyle = 'rgba(0,0,0,0.16)'; ctx.lineWidth = 2;
  for (let x = -40; x < W + 40; x += 56) line(ctx, x, H, x + 26, H - 78, 'rgba(0,0,0,0.16)', 2);
  line(ctx, 0, H - 78, W, H - 78, 'rgba(0,0,0,0.25)', 3);

  if (theme.id === 'cafe') {
    // arched window left, counter right, shelves, rug
    ctx.fillStyle = '#cfe8dd'; rr(ctx, 18, 108, 118, 168, 54); ctx.fill();
    ctx.strokeStyle = theme.trim; ctx.lineWidth = 7; rr(ctx, 18, 108, 118, 168, 54); ctx.stroke();
    line(ctx, 77, 112, 77, 272, theme.trim, 5); line(ctx, 22, 192, 132, 192, theme.trim, 5);
    circle(ctx, 48, 146, 15, '#f2c14e');
    ctx.fillStyle = '#a8c8a0';
    ctx.beginPath(); ctx.ellipse(60, 262, 52, 20, 0, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.ellipse(112, 268, 44, 16, 0, Math.PI, 0); ctx.fill();
    // counter
    ctx.fillStyle = '#8a5a44'; rr(ctx, 252, 252, 292, 18, 6); ctx.fill();
    ctx.fillStyle = '#a9714b'; ctx.fillRect(262, 270, 272, 92);
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    for (let x = 282; x < 530; x += 42) ctx.fillRect(x, 278, 5, 76);
    // back shelf
    ctx.fillStyle = theme.trim; ctx.fillRect(408, 176, 128, 8); ctx.fillRect(408, 252, 128, 8);
    // tables
    for (const tx of [118, 196]) {
      ctx.fillStyle = '#7f5539'; ctx.beginPath(); ctx.ellipse(tx, 344, 52, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillRect(tx - 4, 344, 8, 44);
      ctx.beginPath(); ctx.ellipse(tx, 390, 26, 6, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#bc4749'; ctx.beginPath(); ctx.ellipse(282, 414, 104, 26, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#f4f1de'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(282, 414, 84, 18, 0, 0, Math.PI * 2); ctx.stroke();
    // awning scallops
    for (let x = 0; x < W; x += 40) {
      ctx.fillStyle = (x / 40) % 2 ? '#2a9d8f' : '#f4f1de';
      ctx.beginPath(); ctx.arc(x + 20, 2, 21, 0, Math.PI); ctx.fill();
    }
  } else if (theme.id === 'market') {
    // stars, rooftops, stall counters, string lights
    ctx.fillStyle = '#f4f1de';
    for (let i = 0; i < 46; i++) {
      const x = (i * 137) % W, y = (i * 61) % 150;
      ctx.globalAlpha = 0.35 + (i % 5) * 0.13; circle(ctx, x, y, 1.6, '#f4f1de');
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#161e38';
    ctx.beginPath();
    ctx.moveTo(0, 196); ctx.lineTo(90, 150); ctx.lineTo(190, 196); ctx.lineTo(300, 142);
    ctx.lineTo(420, 196); ctx.lineTo(500, 156); ctx.lineTo(W, 196); ctx.lineTo(W, 300); ctx.lineTo(0, 300);
    ctx.closePath(); ctx.fill();
    // stall awnings + counters
    for (const [x, c] of [[24, '#bc4749'], [196, '#2a9d8f'], [368, '#e9c46a']]) {
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.moveTo(x - 8, 224); ctx.lineTo(x + 76, 196); ctx.lineTo(x + 160, 224);
      ctx.lineTo(x + 148, 240); ctx.lineTo(x + 4, 240); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      for (let i = 0; i < 4; i++) ctx.fillRect(x + 14 + i * 38, 214 - i * 0, 14, 22);
      ctx.fillStyle = '#4a3b5c'; ctx.fillRect(x + 6, 300, 140, 66);
      ctx.fillStyle = '#5d4a73'; ctx.fillRect(x, 292, 152, 12);
    }
    // string lights (fixed decor)
    for (let s = 0; s < 2; s++) {
      ctx.strokeStyle = 'rgba(244,241,222,0.5)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(0, 44 + s * 88);
      ctx.quadraticCurveTo(W / 2, 96 + s * 88, W, 40 + s * 88); ctx.stroke();
      for (let i = 1; i < 14; i++) {
        const t = i / 14;
        const x = t * W, y = (44 + s * 88) * (1 - t) * (1 - t) + (96 + s * 88) * 2 * t * (1 - t) + (40 + s * 88) * t * t;
        circle(ctx, x, y + 5, 3.4, i % 3 ? '#ffd166' : '#ef476f');
      }
    }
    ctx.fillStyle = 'rgba(255,209,102,0.10)';
    ctx.beginPath(); ctx.ellipse(280, 420, 250, 34, 0, 0, Math.PI * 2); ctx.fill();
  } else {
    // workshop: beams, window, workbench, pegboard
    ctx.fillStyle = theme.trim;
    ctx.fillRect(0, 0, W, 16); ctx.fillRect(60, 0, 14, 120); ctx.fillRect(486, 0, 14, 120);
    ctx.fillStyle = '#eaf2e2'; rr(ctx, 386, 28, 104, 96, 8); ctx.fill();
    ctx.strokeStyle = theme.trim; ctx.lineWidth = 6; rr(ctx, 386, 28, 104, 96, 8); ctx.stroke();
    line(ctx, 438, 30, 438, 122, theme.trim, 4); line(ctx, 388, 76, 488, 76, theme.trim, 4);
    circle(ctx, 414, 54, 12, '#f2c14e');
    // pegboard with tool silhouettes
    ctx.fillStyle = '#a98a5f'; rr(ctx, 24, 226, 120, 96, 8); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    for (let x = 38; x < 136; x += 16) for (let y = 240; y < 314; y += 16) circle(ctx, x, y, 2, 'rgba(0,0,0,0.25)');
    ctx.fillStyle = '#4a4238';
    ctx.fillRect(46, 246, 8, 44); ctx.fillRect(38, 240, 24, 12);      // hammer
    ctx.beginPath(); ctx.arc(96, 258, 13, 0, Math.PI * 2); ctx.fill(); // wrench head
    ctx.fillRect(92, 266, 8, 34);
    // workbench
    ctx.fillStyle = '#7a5c3e'; rr(ctx, 150, 322, 392, 20, 6); ctx.fill();
    ctx.fillStyle = '#8f6f4b'; ctx.fillRect(164, 342, 364, 58);
    ctx.fillStyle = 'rgba(0,0,0,0.14)';
    for (let x = 200; x < 520; x += 60) ctx.fillRect(x, 350, 44, 42);
    ctx.fillStyle = theme.trim; ctx.fillRect(24, 316, 120, 8);
    // shelf right
    ctx.fillStyle = theme.trim; ctx.fillRect(340, 316, 196, 8);
  }
}

// ---- props ----
const DRAW = {
  cat(ctx, p) {
    const s = p.s, c = p.color, dark = shade(c, 0.72);
    ctx.save(); ctx.translate(p.x, p.y); ctx.scale(p.flip, 1);
    // tail (detail: raised flicking tail vs curled)
    ctx.strokeStyle = dark; ctx.lineWidth = s * 0.16; ctx.lineCap = 'round';
    ctx.beginPath();
    if (p.detail) { ctx.moveTo(-s * 0.55, s * 0.3); ctx.quadraticCurveTo(-s * 1.05, -s * 0.1, -s * 0.8, -s * 0.75); }
    else { ctx.moveTo(-s * 0.55, s * 0.42); ctx.quadraticCurveTo(-s * 1.0, s * 0.55, -s * 0.95, s * 0.05); }
    ctx.stroke();
    // body + head
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.ellipse(0, s * 0.22, s * 0.62, s * 0.5, 0, 0, Math.PI * 2); ctx.fill();
    circle(ctx, s * 0.34, -s * 0.34, s * 0.42, c);
    // ears
    for (const e of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 0.34 + e * s * 0.34, -s * 0.58);
      ctx.lineTo(s * 0.34 + e * s * 0.4, -s * 0.98);
      ctx.lineTo(s * 0.34 + e * s * 0.05, -s * 0.72);
      ctx.closePath(); ctx.fillStyle = c; ctx.fill();
      ctx.beginPath();
      ctx.moveTo(s * 0.34 + e * s * 0.28, -s * 0.62);
      ctx.lineTo(s * 0.34 + e * s * 0.33, -s * 0.86);
      ctx.lineTo(s * 0.34 + e * s * 0.12, -s * 0.68);
      ctx.closePath(); ctx.fillStyle = '#f2a7bb'; ctx.fill();
    }
    // stripes
    ctx.strokeStyle = dark; ctx.lineWidth = s * 0.09;
    for (let i = 0; i < 3; i++) line(ctx, -s * 0.3 + i * s * 0.22, -s * 0.18, -s * 0.36 + i * s * 0.22, s * 0.08, dark, s * 0.09);
    // face: detail = eyes open vs asleep
    const ex = s * 0.34, ey = -s * 0.36;
    if (p.detail) { circle(ctx, ex - s * 0.15, ey, s * 0.055, '#22222b'); circle(ctx, ex + s * 0.15, ey, s * 0.055, '#22222b'); }
    else {
      ctx.strokeStyle = '#22222b'; ctx.lineWidth = s * 0.045;
      for (const e of [-1, 1]) { ctx.beginPath(); ctx.arc(ex + e * s * 0.15, ey - s * 0.03, s * 0.08, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }
    }
    ctx.fillStyle = '#e56b8c';
    ctx.beginPath(); ctx.moveTo(ex - s * 0.05, ey + s * 0.1); ctx.lineTo(ex + s * 0.05, ey + s * 0.1); ctx.lineTo(ex, ey + s * 0.18); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(34,34,43,0.55)'; ctx.lineWidth = 1.4;
    for (const e of [-1, 1]) for (let i = 0; i < 2; i++)
      line(ctx, ex + e * s * 0.2, ey + s * (0.08 + i * 0.09), ex + e * s * 0.52, ey + s * (0.02 + i * 0.14), 'rgba(34,34,43,0.55)', 1.4);
    // paws
    ctx.fillStyle = shade(c, 1.12);
    ctx.beginPath(); ctx.ellipse(s * 0.3, s * 0.66, s * 0.2, s * 0.11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-s * 0.22, s * 0.66, s * 0.2, s * 0.11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  },
  lamp(ctx, p) {
    const s = p.s;
    line(ctx, p.x, 0, p.x, p.y - s * 0.5, 'rgba(40,36,30,0.7)', 3);
    if (p.detail) {
      const g = ctx.createRadialGradient(p.x, p.y + s * 0.3, 4, p.x, p.y + s * 0.3, s * 2.1);
      g.addColorStop(0, 'rgba(255,214,120,0.55)'); g.addColorStop(1, 'rgba(255,214,120,0)');
      ctx.fillStyle = g; circle(ctx, p.x, p.y + s * 0.3, s * 2.1, g);
    }
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.moveTo(p.x - s * 0.24, p.y - s * 0.55); ctx.lineTo(p.x + s * 0.24, p.y - s * 0.55);
    ctx.lineTo(p.x + s * 0.72, p.y + s * 0.28); ctx.lineTo(p.x - s * 0.72, p.y + s * 0.28);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = shade(p.color, 0.75); ctx.fillRect(p.x - s * 0.72, p.y + s * 0.2, s * 1.44, s * 0.1);
    circle(ctx, p.x, p.y + s * 0.42, s * 0.2, p.detail ? '#ffe9a8' : '#9a948a');
  },
  lantern(ctx, p) {
    const s = p.s;
    line(ctx, p.x, p.y - s * 1.5, p.x, p.y - s * 0.62, 'rgba(244,241,222,0.6)', 2);
    if (p.detail) {
      const g = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, s * 2.2);
      g.addColorStop(0, 'rgba(255,190,90,0.6)'); g.addColorStop(1, 'rgba(255,190,90,0)');
      circle(ctx, p.x, p.y, s * 2.2, g);
    }
    ctx.fillStyle = p.detail ? p.color : shade(p.color, 0.45);
    ctx.beginPath(); ctx.ellipse(p.x, p.y, s * 0.62, s * 0.78, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.28)'; ctx.lineWidth = 2;
    for (const f of [-0.62, -0.3, 0, 0.3, 0.62]) {
      ctx.beginPath(); ctx.ellipse(p.x, p.y, Math.abs(f) * s + 2, s * 0.78, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(p.x - s * 0.24, p.y - s * 0.88, s * 0.48, s * 0.16);
    ctx.fillRect(p.x - s * 0.24, p.y + s * 0.72, s * 0.48, s * 0.16);
    line(ctx, p.x, p.y + s * 0.88, p.x, p.y + s * 1.25, '#e9c46a', 3);
  },
  clock(ctx, p) {
    const s = p.s;
    circle(ctx, p.x, p.y, s * 0.92, shade(p.color, 0.8));
    circle(ctx, p.x, p.y, s * 0.78, '#fbf6e9');
    ctx.fillStyle = '#3d405b';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      circle(ctx, p.x + Math.sin(a) * s * 0.64, p.y - Math.cos(a) * s * 0.64, i % 3 ? 2 : 3.4, '#3d405b');
    }
    const base = p.detail ? 2.4 : 0.7; // hands jump ahead
    line(ctx, p.x, p.y, p.x + Math.sin(base) * s * 0.42, p.y - Math.cos(base) * s * 0.42, '#22222b', 5);
    line(ctx, p.x, p.y, p.x + Math.sin(base * 2.7) * s * 0.62, p.y - Math.cos(base * 2.7) * s * 0.62, '#22222b', 3.4);
    circle(ctx, p.x, p.y, 4, '#bc4749');
  },
  sign(ctx, p) {
    const s = p.s;
    line(ctx, p.x - s * 0.6, p.y - s * 0.95, p.x - s * 0.6, p.y - s * 0.45, 'rgba(40,36,30,0.7)', 3);
    line(ctx, p.x + s * 0.6, p.y - s * 0.95, p.x + s * 0.6, p.y - s * 0.45, 'rgba(40,36,30,0.7)', 3);
    ctx.fillStyle = p.color; rr(ctx, p.x - s * 0.95, p.y - s * 0.48, s * 1.9, s * 0.96, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3;
    rr(ctx, p.x - s * 0.84, p.y - s * 0.38, s * 1.68, s * 0.76, 7); ctx.stroke();
    const light = ['#f4f1de', '#ffd166', '#e9c46a', '#f2c14e'].includes(p.color);
    ctx.fillStyle = light ? '#3a2c14' : '#fff8ea';
    ctx.font = `800 ${Math.round(s * 0.42)}px Georgia, serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(p.detail ? 'OPEN' : 'CLOSED', p.x, p.y + 2);
  },
  menu(ctx, p) {
    const s = p.s;
    ctx.fillStyle = '#33413a'; rr(ctx, p.x - s * 0.95, p.y - s * 0.8, s * 1.9, s * 1.6, 8); ctx.fill();
    ctx.strokeStyle = '#8a6f4d'; ctx.lineWidth = 6; rr(ctx, p.x - s * 0.95, p.y - s * 0.8, s * 1.9, s * 1.6, 8); ctx.stroke();
    ctx.fillStyle = '#ffd166';
    ctx.font = `700 ${Math.round(s * 0.34)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillText(p.detail ? 'TODAY' : 'SPECIAL', p.x, p.y - s * 0.42);
    ctx.strokeStyle = 'rgba(244,241,222,0.85)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    const rows = p.detail ? [0.95, 0.7, 0.85] : [0.6, 0.95, 0.55];
    rows.forEach((f, i) => line(ctx, p.x - s * 0.68, p.y - s * 0.08 + i * s * 0.34, p.x - s * 0.68 + s * 1.36 * f, p.y - s * 0.08 + i * s * 0.34, 'rgba(244,241,222,0.85)', 3));
  },
  poster(ctx, p) {
    const s = p.s;
    ctx.fillStyle = '#fbf6e9'; rr(ctx, p.x - s * 0.72, p.y - s * 0.92, s * 1.44, s * 1.84, 5); ctx.fill();
    ctx.strokeStyle = shade(p.color, 0.8); ctx.lineWidth = 4; rr(ctx, p.x - s * 0.72, p.y - s * 0.92, s * 1.44, s * 1.84, 5); ctx.stroke();
    ctx.fillStyle = p.color; ctx.fillRect(p.x - s * 0.56, p.y - s * 0.76, s * 1.12, s * 1.05);
    // poster cat face; detail = eyes open/closed
    circle(ctx, p.x, p.y - s * 0.22, s * 0.34, '#f4f1de');
    for (const e of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(p.x + e * s * 0.28, p.y - s * 0.42); ctx.lineTo(p.x + e * s * 0.32, p.y - s * 0.72); ctx.lineTo(p.x + e * s * 0.04, p.y - s * 0.5);
      ctx.closePath(); ctx.fillStyle = '#f4f1de'; ctx.fill();
    }
    if (p.detail) { circle(ctx, p.x - s * 0.13, p.y - s * 0.24, 3.4, '#22222b'); circle(ctx, p.x + s * 0.13, p.y - s * 0.24, 3.4, '#22222b'); }
    else { line(ctx, p.x - s * 0.2, p.y - s * 0.24, p.x - s * 0.06, p.y - s * 0.24, '#22222b', 3); line(ctx, p.x + s * 0.06, p.y - s * 0.24, p.x + s * 0.2, p.y - s * 0.24, '#22222b', 3); }
    ctx.fillStyle = shade(p.color, 0.75);
    ctx.fillRect(p.x - s * 0.44, p.y + s * 0.48, s * 0.88, 6);
    ctx.fillRect(p.x - s * 0.3, p.y + s * 0.66, s * 0.6, 6);
  },
  books(ctx, p) {
    const s = p.s, cols = [p.color, '#bc4749', '#2a9d8f', '#e9c46a', '#5b3a8e', '#e76f51'];
    let x = p.x - s * 1.05;
    cols.forEach((c, i) => {
      const h = s * (1.25 + ((i * 37) % 3) * 0.16), w = s * 0.3;
      const lift = p.detail && i === 2 ? s * 0.3 : 0; // one book slid out
      ctx.save(); ctx.translate(x + w / 2, p.y + s * 0.72); ctx.rotate(p.detail && i === 5 ? 0.16 : 0);
      ctx.fillStyle = c; rr(ctx, -w / 2, -h - lift, w, h + lift, 3); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.65)'; ctx.fillRect(-w / 2 + 3, -h - lift + 8, w - 6, 5);
      ctx.restore();
      x += w + 3;
    });
    ctx.fillStyle = 'rgba(60,44,28,0.9)'; ctx.fillRect(p.x - s * 1.15, p.y + s * 0.72, s * 2.3, 7);
  },
  plant(ctx, p) {
    const s = p.s;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.moveTo(p.x - s * 0.52, p.y + s * 0.1); ctx.lineTo(p.x + s * 0.52, p.y + s * 0.1);
    ctx.lineTo(p.x + s * 0.38, p.y + s * 0.85); ctx.lineTo(p.x - s * 0.38, p.y + s * 0.85);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = shade(p.color, 0.78); ctx.fillRect(p.x - s * 0.58, p.y - s * 0.02, s * 1.16, s * 0.18);
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * 0.42;
      const ex = p.x + Math.cos(a) * s * 0.85, ey = p.y - s * 0.05 + Math.sin(a) * s * 0.85;
      line(ctx, p.x, p.y, ex, ey, '#386641', 4);
      ctx.save(); ctx.translate(ex, ey); ctx.rotate(a + Math.PI / 2);
      ctx.fillStyle = i % 2 ? '#5a9367' : '#74b57f';
      ctx.beginPath(); ctx.ellipse(0, -s * 0.16, s * 0.15, s * 0.3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    if (p.detail) { // flowered
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        circle(ctx, p.x + Math.cos(a) * s * 0.17, p.y - s * 0.78 + Math.sin(a) * s * 0.17, s * 0.15, '#ef476f');
      }
      circle(ctx, p.x, p.y - s * 0.78, s * 0.13, '#ffd166');
    }
  },
  cake(ctx, p) {
    const s = p.s;
    line(ctx, p.x, p.y + s * 0.35, p.x, p.y + s * 0.78, '#8a8f98', 6);
    ctx.beginPath(); ctx.ellipse(p.x, p.y + s * 0.82, s * 0.55, s * 0.13, 0, 0, Math.PI * 2); ctx.fillStyle = '#c9ced6'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(p.x, p.y + s * 0.34, s * 0.95, s * 0.2, 0, 0, Math.PI * 2); ctx.fillStyle = '#e6e9ee'; ctx.fill();
    // cake body; detail = a slice taken
    ctx.fillStyle = p.color;
    if (p.detail) {
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - s * 0.42);
      ctx.arc(p.x, p.y - s * 0.05, s * 0.78, -0.5, Math.PI * 1.72);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fff3e0';
      ctx.beginPath(); ctx.moveTo(p.x, p.y - s * 0.05);
      ctx.lineTo(p.x + Math.cos(-0.5) * s * 0.78, p.y - s * 0.05 + Math.sin(-0.5) * s * 0.78);
      ctx.lineTo(p.x + Math.cos(Math.PI * 1.72) * s * 0.78, p.y - s * 0.05 + Math.sin(Math.PI * 1.72) * s * 0.78);
      ctx.closePath(); ctx.globalAlpha = 0.0; ctx.fill(); ctx.globalAlpha = 1;
    } else {
      rr(ctx, p.x - s * 0.78, p.y - s * 0.42, s * 1.56, s * 0.72, 10); ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    rr(ctx, p.x - s * 0.78, p.y - s * 0.46, s * 1.56, s * 0.2, 9); ctx.fill();
    for (let i = 0; i < 4; i++) circle(ctx, p.x - s * 0.55 + i * s * 0.37, p.y - s * 0.56, s * 0.13, '#c9184a');
    // glass dome hint
    ctx.strokeStyle = 'rgba(160,200,220,0.55)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(p.x, p.y + s * 0.3, s * 1.02, Math.PI, 0); ctx.stroke();
    circle(ctx, p.x, p.y - s * 0.78, 5, '#a8c8dc');
  },
  teapot(ctx, p) {
    const s = p.s;
    if (p.detail) steam(ctx, p.x + s * 0.55, p.y - s * 0.55, s);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.ellipse(p.x, p.y + s * 0.12, s * 0.68, s * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); // spout
    ctx.moveTo(p.x + s * 0.55, p.y - s * 0.05); ctx.lineTo(p.x + s * 1.05, p.y - s * 0.48);
    ctx.lineTo(p.x + s * 0.95, p.y + s * 0.08); ctx.lineTo(p.x + s * 0.6, p.y + s * 0.3);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = shade(p.color, 0.75); ctx.lineWidth = s * 0.14;
    ctx.beginPath(); ctx.arc(p.x - s * 0.72, p.y + s * 0.05, s * 0.34, Math.PI * 0.6, Math.PI * 1.55); ctx.stroke();
    ctx.fillStyle = shade(p.color, 0.8);
    ctx.beginPath(); ctx.ellipse(p.x, p.y - s * 0.42, s * 0.34, s * 0.14, 0, 0, Math.PI * 2); ctx.fill();
    circle(ctx, p.x, p.y - s * 0.56, s * 0.12, shade(p.color, 0.65));
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.ellipse(p.x - s * 0.3, p.y - s * 0.12, s * 0.16, s * 0.3, -0.5, 0, Math.PI * 2); ctx.fill();
  },
  kettle(ctx, p) {
    const s = p.s;
    if (p.detail) steam(ctx, p.x + s * 0.6, p.y - s * 0.6, s);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.moveTo(p.x - s * 0.6, p.y + s * 0.62); ctx.lineTo(p.x - s * 0.44, p.y - s * 0.3);
    ctx.lineTo(p.x + s * 0.44, p.y - s * 0.3); ctx.lineTo(p.x + s * 0.6, p.y + s * 0.62);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(p.x + s * 0.42, p.y - s * 0.18); ctx.lineTo(p.x + s * 0.95, p.y - s * 0.62);
    ctx.lineTo(p.x + s * 0.82, p.y + s * 0.05); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#3a3630'; ctx.lineWidth = s * 0.13;
    ctx.beginPath(); ctx.arc(p.x, p.y - s * 0.3, s * 0.5, Math.PI, 0); ctx.stroke();
    circle(ctx, p.x, p.y - s * 0.42, s * 0.13, '#3a3630');
  },
  jars(ctx, p) {
    const s = p.s, cols = [p.color, '#e9c46a', '#2a9d8f'];
    cols.forEach((c, i) => {
      const x = p.x + (i - 1) * s * 0.72, h = s * (1.05 - Math.abs(i - 1) * 0.18);
      ctx.fillStyle = 'rgba(220,235,240,0.75)'; rr(ctx, x - s * 0.3, p.y + s * 0.62 - h, s * 0.6, h, 8); ctx.fill();
      ctx.fillStyle = c; rr(ctx, x - s * 0.24, p.y + s * 0.56 - h * 0.62, s * 0.48, h * 0.56, 6); ctx.fill();
      if (!(p.detail && i === 1)) { // middle lid off when detail
        ctx.fillStyle = '#8a5a2b'; rr(ctx, x - s * 0.33, p.y + s * 0.62 - h - s * 0.16, s * 0.66, s * 0.18, 4); ctx.fill();
      } else {
        ctx.fillStyle = '#8a5a2b'; rr(ctx, x + s * 0.3, p.y + s * 0.5, s * 0.55, s * 0.16, 4); ctx.fill();
      }
    });
  },
  cup(ctx, p) {
    const s = p.s;
    if (p.detail) steam(ctx, p.x, p.y - s * 0.7, s * 0.8);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.moveTo(p.x - s * 0.62, p.y - s * 0.42); ctx.lineTo(p.x + s * 0.62, p.y - s * 0.42);
    ctx.lineTo(p.x + s * 0.46, p.y + s * 0.5); ctx.lineTo(p.x - s * 0.46, p.y + s * 0.5);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = shade(p.color, 0.8); ctx.lineWidth = s * 0.14;
    ctx.beginPath(); ctx.arc(p.x + s * 0.72, p.y, s * 0.3, -Math.PI / 2.4, Math.PI / 2.4); ctx.stroke();
    ctx.fillStyle = '#5c3a21';
    ctx.beginPath(); ctx.ellipse(p.x, p.y - s * 0.42, s * 0.58, s * 0.14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath(); ctx.ellipse(p.x, p.y + s * 0.66, s * 0.8, s * 0.16, 0, 0, Math.PI * 2); ctx.fill();
  },
  fishbowl(ctx, p) {
    const s = p.s;
    ctx.fillStyle = p.detail ? 'rgba(140,210,230,0.5)' : 'rgba(90,160,210,0.55)';
    ctx.beginPath(); ctx.arc(p.x, p.y, s * 0.82, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(230,245,250,0.9)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(p.x, p.y, s * 0.82, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#d9c9a3';
    ctx.beginPath(); ctx.ellipse(p.x, p.y + s * 0.62, s * 0.6, s * 0.2, 0, 0, Math.PI); ctx.fill();
    // goldfish; detail = facing left vs right
    const dir = p.detail ? -1 : 1, fx = p.x + dir * s * 0.1, fy = p.y - s * 0.05;
    ctx.fillStyle = '#f4842c';
    ctx.beginPath(); ctx.ellipse(fx, fy, s * 0.36, s * 0.22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(fx - dir * s * 0.3, fy); ctx.lineTo(fx - dir * s * 0.62, fy - s * 0.26); ctx.lineTo(fx - dir * s * 0.62, fy + s * 0.26);
    ctx.closePath(); ctx.fill();
    circle(ctx, fx + dir * s * 0.2, fy - s * 0.05, 3.4, '#22222b');
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    circle(ctx, fx + dir * s * 0.45, fy - s * 0.3, 3, 'rgba(255,255,255,0.8)');
    circle(ctx, fx + dir * s * 0.55, fy - s * 0.48, 2.2, 'rgba(255,255,255,0.8)');
    ctx.fillStyle = p.color; ctx.fillRect(p.x - s * 0.4, p.y + s * 0.8, s * 0.8, s * 0.14);
  },
  balloon(ctx, p) {
    const s = p.s;
    ctx.strokeStyle = 'rgba(60,55,50,0.65)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(p.x, p.y + s * 0.72);
    ctx.quadraticCurveTo(p.x + s * 0.3, p.y + s * 1.25, p.x - s * 0.1, p.y + s * 1.8); ctx.stroke();
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.ellipse(p.x, p.y, s * 0.62, s * 0.76, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath(); ctx.ellipse(p.x - s * 0.24, p.y - s * 0.3, s * 0.16, s * 0.3, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = shade(p.color, 0.8);
    ctx.beginPath(); ctx.moveTo(p.x - 6, p.y + s * 0.72); ctx.lineTo(p.x + 6, p.y + s * 0.72); ctx.lineTo(p.x, p.y + s * 0.9); ctx.closePath(); ctx.fill();
  },
  candle(ctx, p) {
    const s = p.s;
    if (p.detail) {
      const g = ctx.createRadialGradient(p.x, p.y - s * 0.7, 3, p.x, p.y - s * 0.7, s * 1.7);
      g.addColorStop(0, 'rgba(255,200,90,0.65)'); g.addColorStop(1, 'rgba(255,200,90,0)');
      circle(ctx, p.x, p.y - s * 0.7, s * 1.7, g);
      ctx.fillStyle = '#ffb703';
      ctx.beginPath(); ctx.ellipse(p.x, p.y - s * 0.72, s * 0.17, s * 0.36, 0.12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff3b0';
      ctx.beginPath(); ctx.ellipse(p.x, p.y - s * 0.62, s * 0.08, s * 0.18, 0.12, 0, Math.PI * 2); ctx.fill();
    }
    line(ctx, p.x, p.y - s * 0.42, p.x, p.y - s * 0.55, '#3a3630', 3);
    ctx.fillStyle = p.color; rr(ctx, p.x - s * 0.3, p.y - s * 0.42, s * 0.6, s * 1.15, 6); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.beginPath(); ctx.ellipse(p.x - s * 0.3, p.y - s * 0.2, s * 0.1, s * 0.3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a8f98';
    ctx.beginPath(); ctx.ellipse(p.x, p.y + s * 0.78, s * 0.55, s * 0.14, 0, 0, Math.PI * 2); ctx.fill();
  },
  bunting(ctx, p) {
    const s = p.s, cols = [p.color, '#f2c14e', '#ef476f', '#2a9d8f', '#f4f1de'];
    ctx.strokeStyle = 'rgba(50,45,40,0.65)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(p.x - s * 2.2, p.y - s * 0.5);
    ctx.quadraticCurveTo(p.x, p.y + s * 0.35, p.x + s * 2.2, p.y - s * 0.5); ctx.stroke();
    for (let i = 0; i < 7; i++) {
      const t = 0.08 + i * 0.14;
      const x = p.x - s * 2.2 + t * s * 4.4;
      const y = (p.y - s * 0.5) * (1 - t) * (1 - t) + (p.y + s * 0.35) * 2 * t * (1 - t) + (p.y - s * 0.5) * t * t;
      const flip = p.detail && i === 3; // one flag flipped up
      ctx.fillStyle = cols[i % cols.length];
      ctx.beginPath();
      ctx.moveTo(x - s * 0.26, y); ctx.lineTo(x + s * 0.26, y);
      ctx.lineTo(x, y + (flip ? -s * 0.62 : s * 0.62));
      ctx.closePath(); ctx.fill();
    }
  },
  moon(ctx, p) {
    const s = p.s;
    const g = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, s * 2);
    g.addColorStop(0, 'rgba(250,240,200,0.4)'); g.addColorStop(1, 'rgba(250,240,200,0)');
    circle(ctx, p.x, p.y, s * 2, g);
    circle(ctx, p.x, p.y, s * 0.8, p.color === '#111111' ? '#f2c14e' : '#f6ead0');
    circle(ctx, p.x - s * 0.28, p.y - s * 0.18, s * 0.14, 'rgba(190,170,130,0.6)');
    circle(ctx, p.x + s * 0.3, p.y + s * 0.28, s * 0.11, 'rgba(190,170,130,0.6)');
    if (p.detail) { // cloud crossing
      ctx.fillStyle = 'rgba(70,80,120,0.92)';
      ctx.beginPath(); ctx.ellipse(p.x - s * 0.1, p.y + s * 0.25, s * 0.95, s * 0.34, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(p.x + s * 0.45, p.y + s * 0.05, s * 0.55, s * 0.3, 0, 0, Math.PI * 2); ctx.fill();
    }
  },
  crate(ctx, p) {
    const s = p.s;
    const fruit = p.detail ? 5 : 8;
    for (let i = 0; i < fruit; i++) {
      const x = p.x - s * 0.62 + (i % 4) * s * 0.42, y = p.y - s * 0.42 + Math.floor(i / 4) * s * 0.4;
      circle(ctx, x, y, s * 0.24, p.color);
      circle(ctx, x - s * 0.08, y - s * 0.08, s * 0.07, 'rgba(255,255,255,0.55)');
    }
    ctx.fillStyle = '#9a6b43';
    ctx.beginPath();
    ctx.moveTo(p.x - s * 0.95, p.y - s * 0.28); ctx.lineTo(p.x + s * 0.95, p.y - s * 0.28);
    ctx.lineTo(p.x + s * 0.78, p.y + s * 0.78); ctx.lineTo(p.x - s * 0.78, p.y + s * 0.78);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(60,40,20,0.55)'; ctx.lineWidth = 3;
    for (const f of [-0.05, 0.28, 0.58]) line(ctx, p.x - s * 0.9, p.y + s * f, p.x + s * 0.9, p.y + s * f, 'rgba(60,40,20,0.55)', 3);
    for (const f of [-0.45, 0, 0.45]) line(ctx, p.x + s * f, p.y - s * 0.28, p.x + s * f * 0.85, p.y + s * 0.78, 'rgba(60,40,20,0.55)', 3);
  },
  steamer(ctx, p) {
    const s = p.s;
    if (p.detail) steam(ctx, p.x, p.y - s * 0.95, s);
    for (let i = 0; i < 3; i++) {
      const y = p.y + s * 0.55 - i * s * 0.42;
      ctx.fillStyle = i === 2 ? shade(p.color, 1.15) : p.color;
      rr(ctx, p.x - s * 0.85, y - s * 0.4, s * 1.7, s * 0.42, 12); ctx.fill();
      ctx.strokeStyle = 'rgba(90,60,30,0.5)'; ctx.lineWidth = 2.4;
      for (let x = -0.6; x <= 0.61; x += 0.3) line(ctx, p.x + s * x, y - s * 0.36, p.x + s * x, y - s * 0.04, 'rgba(90,60,30,0.45)', 2.4);
    }
    ctx.fillStyle = shade(p.color, 0.8);
    ctx.beginPath(); ctx.ellipse(p.x, p.y - s * 0.72, s * 0.5, s * 0.16, 0, 0, Math.PI * 2); ctx.fill();
    circle(ctx, p.x, p.y - s * 0.86, s * 0.11, shade(p.color, 0.7));
  },
  drum(ctx, p) {
    const s = p.s;
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.ellipse(p.x, p.y - s * 0.42, s * 0.82, s * 0.3, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(p.x - s * 0.82, p.y - s * 0.42, s * 1.64, s * 0.95);
    ctx.beginPath(); ctx.ellipse(p.x, p.y + s * 0.53, s * 0.82, s * 0.3, 0, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#f6ead0';
    ctx.beginPath(); ctx.ellipse(p.x, p.y - s * 0.42, s * 0.72, s * 0.24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,240,210,0.85)'; ctx.lineWidth = 3;
    for (let i = 0; i < 5; i++) {
      const x = p.x - s * 0.64 + i * s * 0.32;
      line(ctx, x, p.y - s * 0.34, x + s * 0.16, p.y + s * 0.45, 'rgba(255,240,210,0.85)', 3);
      line(ctx, x + s * 0.16, p.y - s * 0.34, x, p.y + s * 0.45, 'rgba(255,240,210,0.6)', 3);
    }
    if (p.detail) { // sticks resting on top
      line(ctx, p.x - s * 0.55, p.y - s * 0.78, p.x + s * 0.1, p.y - s * 0.44, '#c9a86a', 6);
      line(ctx, p.x + s * 0.55, p.y - s * 0.78, p.x - s * 0.05, p.y - s * 0.44, '#c9a86a', 6);
      circle(ctx, p.x - s * 0.58, p.y - s * 0.8, 6, '#bc4749');
      circle(ctx, p.x + s * 0.58, p.y - s * 0.8, 6, '#bc4749');
    }
  },
  umbrella(ctx, p) {
    const s = p.s;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.detail ? 0.18 : -0.05);
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? '#f4f1de' : p.color;
      ctx.beginPath(); ctx.moveTo(0, -s * 0.55);
      ctx.arc(0, -s * 0.1, s * 1.15, Math.PI + (i / 6) * Math.PI, Math.PI + ((i + 1) / 6) * Math.PI);
      ctx.closePath(); ctx.fill();
    }
    line(ctx, 0, -s * 0.85, 0, s * 1.15, '#5c4a33', 5);
    ctx.restore();
  },
  bowls(ctx, p) {
    const s = p.s, n = p.detail ? 3 : 5;
    for (let i = 0; i < n; i++) {
      const y = p.y + s * 0.62 - i * s * 0.3;
      ctx.fillStyle = i % 2 ? shade(p.color, 1.18) : p.color;
      ctx.beginPath(); ctx.ellipse(p.x, y, s * 0.78, s * 0.3, 0, 0, Math.PI); ctx.fill();
      ctx.beginPath(); ctx.ellipse(p.x, y, s * 0.78, s * 0.16, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.fill();
    }
  },
  gear(ctx, p) {
    const s = p.s, rot = p.detail ? Math.PI / 6 : 0;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(rot + p.angle * 0);
    ctx.fillStyle = p.color;
    for (let i = 0; i < 8; i++) {
      ctx.save(); ctx.rotate((i / 8) * Math.PI * 2);
      rr(ctx, -s * 0.16, -s * 0.98, s * 0.32, s * 0.42, 4); ctx.fill();
      ctx.restore();
    }
    circle(ctx, 0, 0, s * 0.72, p.color);
    circle(ctx, 0, 0, s * 0.5, shade(p.color, 0.78));
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4;
      circle(ctx, Math.cos(a) * s * 0.36, Math.sin(a) * s * 0.36, s * 0.13, 'rgba(0,0,0,0.35)');
    }
    circle(ctx, 0, 0, s * 0.18, '#e8e2d2');
    ctx.restore();
  },
  pendulum(ctx, p) {
    const s = p.s, swing = p.detail ? 0.42 : -0.42;
    const ex = p.x + Math.sin(swing) * s * 1.5, ey = p.y + Math.cos(swing) * s * 1.5;
    line(ctx, p.x, p.y - s * 1.1, ex, ey, '#6b5a43', 5);
    circle(ctx, ex, ey, s * 0.52, p.color);
    circle(ctx, ex - s * 0.16, ey - s * 0.16, s * 0.16, 'rgba(255,255,255,0.55)');
    circle(ctx, p.x, p.y - s * 1.1, 6, '#6b5a43');
  },
  owl(ctx, p) {
    const s = p.s, c = p.color;
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.ellipse(p.x, p.y + s * 0.1, s * 0.58, s * 0.78, 0, 0, Math.PI * 2); ctx.fill();
    for (const e of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(p.x + e * s * 0.5, p.y - s * 0.45); ctx.lineTo(p.x + e * s * 0.62, p.y - s * 0.95); ctx.lineTo(p.x + e * s * 0.12, p.y - s * 0.62);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = shade(c, 0.8);
      ctx.beginPath(); ctx.ellipse(p.x + e * s * 0.55, p.y + s * 0.25, s * 0.2, s * 0.5, e * 0.25, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c;
    }
    ctx.fillStyle = '#f6ead0';
    ctx.beginPath(); ctx.ellipse(p.x, p.y + s * 0.38, s * 0.36, s * 0.46, 0, 0, Math.PI * 2); ctx.fill();
    circle(ctx, p.x - s * 0.24, p.y - s * 0.3, s * 0.24, '#fbf6e9');
    circle(ctx, p.x + s * 0.24, p.y - s * 0.3, s * 0.24, '#fbf6e9');
    if (p.detail) { // blinked shut
      line(ctx, p.x - s * 0.38, p.y - s * 0.3, p.x - s * 0.1, p.y - s * 0.3, '#22222b', 4);
      line(ctx, p.x + s * 0.1, p.y - s * 0.3, p.x + s * 0.38, p.y - s * 0.3, '#22222b', 4);
    } else {
      circle(ctx, p.x - s * 0.24, p.y - s * 0.3, s * 0.11, '#22222b');
      circle(ctx, p.x + s * 0.24, p.y - s * 0.3, s * 0.11, '#22222b');
    }
    ctx.fillStyle = '#e9a13b';
    ctx.beginPath(); ctx.moveTo(p.x - s * 0.1, p.y - s * 0.08); ctx.lineTo(p.x + s * 0.1, p.y - s * 0.08); ctx.lineTo(p.x, p.y + s * 0.08); ctx.closePath(); ctx.fill();
    line(ctx, p.x - s * 0.3, p.y + s * 0.92, p.x + s * 0.3, p.y + s * 0.92, '#6b5a43', 6);
  },
  key(ctx, p) {
    const s = p.s;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.detail ? 0.5 : -0.15);
    ctx.strokeStyle = p.color; ctx.lineWidth = s * 0.2;
    ctx.beginPath(); ctx.arc(-s * 0.55, 0, s * 0.42, 0, Math.PI * 2); ctx.stroke();
    line(ctx, -s * 0.15, 0, s * 0.95, 0, p.color, s * 0.2);
    ctx.fillStyle = p.color;
    ctx.fillRect(s * 0.55, 0, s * 0.18, s * 0.45);
    ctx.fillRect(s * 0.85, 0, s * 0.18, s * 0.62);
    ctx.restore();
  },
};

function steam(ctx, x, y, s) {
  ctx.strokeStyle = 'rgba(140,150,160,0.75)'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  for (const off of [-0.22, 0.18]) {
    ctx.beginPath();
    ctx.moveTo(x + off * s, y);
    ctx.bezierCurveTo(x + off * s - 7, y - s * 0.3, x + off * s + 7, y - s * 0.5, x + off * s, y - s * 0.82);
    ctx.stroke();
  }
}

// Draw one panel: background, then present props back-to-front (by y).
export function drawPanel(ctx, puzzle, side, ox, oy, W = 560, H = 460) {
  ctx.save();
  ctx.beginPath(); ctx.rect(ox, oy, W, H); ctx.clip();
  ctx.translate(ox, oy);
  background(ctx, puzzle.theme, W, H);
  const props = Object.values(side === 'a' ? puzzle.a : puzzle.b)
    .filter((p) => p.present)
    .sort((p, q) => p.y - q.y);
  for (const p of props) {
    ctx.fillStyle = 'rgba(0,0,0,0.14)';
    ctx.beginPath(); ctx.ellipse(p.x, p.y + p.s * 0.92, p.s * 0.72, p.s * 0.16, 0, 0, Math.PI * 2); ctx.fill();
    (DRAW[p.kind] || DRAW.cat)(ctx, p);
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(30,26,22,0.85)'; ctx.lineWidth = 3;
  rr(ctx, ox, oy, W, H, 14); ctx.stroke();
}
