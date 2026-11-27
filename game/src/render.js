// Gobble Run — all drawing. Canvas 2D, no image assets: the turkey, the farmer,
// ovens, knives, hay, fences, corn, pies and the Freedom Gate are drawn from
// shapes every frame. Parallax scenery is a deterministic function of scroll,
// so a staged screenshot frame is exactly what the game renders in play.
import { FIELD, PLAYER, GOAL_METRES, PX_PER_METRE, FONT } from './config.js';
import { zoneFor } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';
export const SCREEN_PAUSED = 'paused';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function text(ctx, str, x, y, size, colour, align = 'left', weight = 700) {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function drawTurkey(ctx, s, x, groundY) {
  const duck = s.ducking;
  const bodyH = duck ? 34 : 46;
  const bodyW = duck ? 92 : 78;
  const baseY = groundY - s.playerH;
  const bob = s.playerH === 0 && !duck ? Math.sin(s.animT * 18) * 3 : 0;
  const cy = baseY - bodyH / 2 - 8 + bob;
  const blink = s.invulnT > 0 && Math.floor(s.animT * 14) % 2 === 0;
  ctx.save();
  if (blink) ctx.globalAlpha = 0.35;
  // tail feathers (fan behind the body)
  const tailCols = ['#8a4b1d', '#c96a1e', '#e8a33c', '#a03d1e', '#e8a33c'];
  for (let i = 0; i < 5; i++) {
    const a = (-0.9 + i * 0.38) - (duck ? 0.25 : 0);
    ctx.save();
    ctx.translate(x - bodyW / 2 + 8, cy + 4);
    ctx.rotate(a);
    ctx.fillStyle = tailCols[i];
    ctx.beginPath(); ctx.ellipse(-22, 0, 26, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // legs
  ctx.strokeStyle = '#e8a33c'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  const legSwing = s.playerH > 0 ? 0.5 : Math.sin(s.animT * 18) * 12;
  for (const off of [-10, 12]) {
    ctx.beginPath();
    ctx.moveTo(x + off, baseY - 8 + bob);
    ctx.lineTo(x + off + (off < 0 ? legSwing : -legSwing), baseY + (s.playerH > 0 ? 6 : 2));
    ctx.stroke();
  }
  // body
  ctx.fillStyle = '#7a4416';
  ctx.beginPath(); ctx.ellipse(x, cy, bodyW / 2, bodyH / 2, duck ? -0.12 : 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#96601f';
  ctx.beginPath(); ctx.ellipse(x + 6, cy + 4, bodyW / 2 - 10, bodyH / 2 - 8, 0, 0, Math.PI * 2); ctx.fill();
  // wing
  ctx.fillStyle = s.dashT > 0 ? '#5d3410' : '#6b3d13';
  ctx.beginPath(); ctx.ellipse(x - 2, cy + 2, 20, 12, s.dashT > 0 ? -0.7 : 0.3, 0, Math.PI * 2); ctx.fill();
  // head + neck
  const hx = x + bodyW / 2 - 2, hy = cy - bodyH / 2 - (duck ? 2 : 12);
  ctx.strokeStyle = '#7a4416'; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(x + bodyW / 2 - 14, cy - 4); ctx.lineTo(hx, hy + 8); ctx.stroke();
  ctx.fillStyle = '#8a5a20';
  ctx.beginPath(); ctx.arc(hx, hy, 15, 0, Math.PI * 2); ctx.fill();
  // beak + wattle + eye
  ctx.fillStyle = '#f2b234';
  ctx.beginPath(); ctx.moveTo(hx + 12, hy - 3); ctx.lineTo(hx + 28, hy + 2); ctx.lineTo(hx + 12, hy + 7); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d63a2f';
  ctx.beginPath(); ctx.ellipse(hx + 10, hy + 10, 5, 9, 0.3, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(hx + 5, hy - 4, 5.5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#14100a'; ctx.beginPath(); ctx.arc(hx + 7, hy - 4, 2.8, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // dash speed lines
  if (s.dashT > 0) {
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      const ly = baseY - 18 - i * 16;
      ctx.beginPath(); ctx.moveTo(x - bodyW / 2 - 16, ly); ctx.lineTo(x - bodyW / 2 - 58, ly); ctx.stroke();
    }
  }
}

function drawFarmer(ctx, s, groundY) {
  const gap = s.gap;
  const x = PLAYER.x - 74 - gap * 2.35;   // gap 100 -> far left off-screen; gap 10 -> right at your tail
  if (x < -110) return 0;
  const baseY = groundY;
  const run = Math.sin(s.animT * 15);
  ctx.save();
  // legs (overalls blue)
  ctx.strokeStyle = '#2c4a7c'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, baseY - 62); ctx.lineTo(x - 6 + run * 13, baseY - 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 4, baseY - 62); ctx.lineTo(x + 10 - run * 13, baseY - 2); ctx.stroke();
  // boots
  ctx.fillStyle = '#3a2410';
  ctx.fillRect(x - 14 + run * 13, baseY - 8, 17, 8); ctx.fillRect(x + 4 - run * 13, baseY - 8, 17, 8);
  // body: plaid shirt + overalls
  ctx.fillStyle = '#2c4a7c'; rr(ctx, x - 21, baseY - 118, 46, 60, 7); ctx.fill();
  ctx.fillStyle = '#b3372a'; rr(ctx, x - 23, baseY - 148, 50, 36, 7); ctx.fill();
  ctx.strokeStyle = '#8f2a20'; ctx.lineWidth = 3;
  for (let i = -1; i < 2; i++) { ctx.beginPath(); ctx.moveTo(x - 23, baseY - 132 + i * 0 + (i + 1) * 0); ctx.lineTo(x + 27, baseY - 132); ctx.stroke(); }
  // arms: one pumping, one reaching with a carving fork
  ctx.strokeStyle = '#b3372a'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(x - 16, baseY - 140); ctx.lineTo(x - 30, baseY - 108 + run * 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 20, baseY - 140); ctx.lineTo(x + 44, baseY - 122); ctx.stroke();
  // carving fork in the reaching hand
  ctx.strokeStyle = '#c9ced6'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x + 44, baseY - 122); ctx.lineTo(x + 66, baseY - 130); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 66, baseY - 130); ctx.lineTo(x + 76, baseY - 140); ctx.moveTo(x + 66, baseY - 130); ctx.lineTo(x + 78, baseY - 128); ctx.stroke();
  // head + straw hat + angry face
  ctx.fillStyle = '#e8b08a'; ctx.beginPath(); ctx.arc(x + 2, baseY - 162, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c85a'; ctx.beginPath(); ctx.ellipse(x + 2, baseY - 176, 30, 8, 0, 0, Math.PI * 2); ctx.fill();
  rr(ctx, x - 11, baseY - 192, 26, 15, 4); ctx.fill();
  ctx.fillStyle = '#14100a';
  ctx.beginPath(); ctx.arc(x - 3, baseY - 164, 2.6, 0, Math.PI * 2); ctx.arc(x + 9, baseY - 164, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#14100a'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(x - 8, baseY - 172); ctx.lineTo(x - 1, baseY - 169); ctx.moveTo(x + 13, baseY - 172); ctx.lineTo(x + 6, baseY - 169); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 3, baseY - 150, 6, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  ctx.restore();
  return x;
}

function drawEntity(ctx, e, s, groundY) {
  const x = e.x - s.scroll;
  const top = groundY - e.alt - e.h;
  ctx.save();
  if (e.kind === 'oven') {
    ctx.fillStyle = '#23252c'; rr(ctx, x, top, e.w, e.h, 8); ctx.fill();
    ctx.fillStyle = '#31343e'; rr(ctx, x + 8, top + 10, e.w - 16, 30, 5); ctx.fill();
    const flick = 0.75 + Math.sin(s.animT * 21 + e.spin) * 0.25;
    ctx.fillStyle = `rgba(255,${Math.floor(110 * flick)},30,0.95)`;
    rr(ctx, x + 14, top + 48, e.w - 28, e.h - 60, 6); ctx.fill();
    ctx.fillStyle = '#ffd23c';
    ctx.beginPath(); ctx.ellipse(x + e.w / 2, top + e.h - 22, 13, 16 * flick, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#454a58'; ctx.fillRect(x + e.w / 2 - 7, top - 20, 14, 22);
    ctx.fillStyle = 'rgba(200,200,210,0.5)';
    ctx.beginPath(); ctx.arc(x + e.w / 2 + Math.sin(s.animT * 2 + e.spin) * 4, top - 30, 8, 0, Math.PI * 2); ctx.fill();
    text(ctx, 'OVEN', x + e.w / 2, top + 32, 17, '#ffb03a', 'center', 800);
  } else if (e.kind === 'knife') {
    ctx.translate(x + e.w / 2, top + e.h / 2);
    ctx.rotate(Math.sin(s.animT * 9 + e.spin) * 0.16);
    ctx.fillStyle = '#d7dde6';
    ctx.beginPath(); ctx.moveTo(-e.w / 2, 0); ctx.lineTo(-6, -e.h / 2); ctx.lineTo(26, -4); ctx.lineTo(26, 5); ctx.lineTo(-6, e.h / 2); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7a4a26'; rr(ctx, 26, -6, e.w / 2 - 24, 12, 5); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.moveTo(-e.w / 2 + 6, -2); ctx.lineTo(18, -5); ctx.lineTo(18, -1); ctx.lineTo(-e.w / 2 + 6, 2); ctx.closePath(); ctx.fill();
  } else if (e.kind === 'hay') {
    ctx.fillStyle = '#d9a83c'; rr(ctx, x, top, e.w, e.h, 16); ctx.fill();
    ctx.strokeStyle = '#a87c22'; ctx.lineWidth = 5;
    for (const fx of [0.3, 0.62]) { ctx.beginPath(); ctx.moveTo(x + e.w * fx, top + 3); ctx.lineTo(x + e.w * fx, top + e.h - 3); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(168,124,34,0.6)'; ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x + 8, top + 10 + i * 11); ctx.lineTo(x + e.w - 8, top + 7 + i * 11); ctx.stroke(); }
  } else if (e.kind === 'fence') {
    ctx.fillStyle = '#8a6238';
    for (const fx of [4, e.w / 2 - 5, e.w - 14]) ctx.fillRect(x + fx, top, 10, e.h);
    ctx.fillStyle = '#a3763f';
    ctx.fillRect(x, top + 10, e.w, 11); ctx.fillRect(x, top + 36, e.w, 11);
    ctx.fillStyle = '#e8dcc2'; rr(ctx, x + 12, top + 16, e.w - 24, 20, 3); ctx.fill();
    text(ctx, 'KEEP OUT', x + e.w / 2, top + 31, 12, '#7a2a1a', 'center', 800);
  } else if (e.kind === 'corn') {
    const cy = top + e.h / 2;
    ctx.fillStyle = '#f2c94c';
    ctx.beginPath(); ctx.ellipse(x + e.w / 2, cy, 11, e.h / 2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#d9a83c'; ctx.lineWidth = 2;
    for (let i = -1; i < 2; i++) { ctx.beginPath(); ctx.moveTo(x + e.w / 2 + i * 7, top + 5); ctx.lineTo(x + e.w / 2 + i * 7, top + e.h - 5); ctx.stroke(); }
    ctx.fillStyle = '#4d7c2e';
    ctx.beginPath(); ctx.ellipse(x + 6, cy + 12, 9, 4, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + e.w - 6, cy + 12, 9, 4, 0.6, 0, Math.PI * 2); ctx.fill();
  } else if (e.kind === 'pie') {
    ctx.fillStyle = '#c0c6cf'; ctx.beginPath(); ctx.ellipse(x + e.w / 2, top + e.h - 4, e.w / 2, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d98a3c'; ctx.beginPath(); ctx.ellipse(x + e.w / 2, top + e.h - 9, e.w / 2 - 5, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#b56f27'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x + 10, top + e.h - 13); ctx.lineTo(x + e.w - 10, top + e.h - 6); ctx.moveTo(x + 10, top + e.h - 6); ctx.lineTo(x + e.w - 10, top + e.h - 13); ctx.stroke();
    text(ctx, 'PIE!', x + e.w / 2, top - 4, 13, '#ffb03a', 'center', 800);
  }
  ctx.restore();
}

function drawScenery(ctx, s, zone) {
  const W = FIELD.width, H = FIELD.height;
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, zone.skyTop); grad.addColorStop(0.72, zone.skyBot); grad.addColorStop(0.721, zone.ground); grad.addColorStop(1, zone.dirt);
  ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
  // sun (kept below the HUD bars so it never washes out HUD text)
  ctx.fillStyle = 'rgba(255,214,120,0.9)';
  ctx.beginPath(); ctx.arc(1146, 242, 36, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,214,120,0.22)';
  ctx.beginPath(); ctx.arc(1146, 242, 58, 0, Math.PI * 2); ctx.fill();
  // far hills / pines (slow parallax)
  ctx.fillStyle = 'rgba(20,26,20,0.35)';
  ctx.beginPath(); ctx.moveTo(0, FIELD.groundY);
  for (let x = 0; x <= W; x += 40) {
    const off = (x + (s.scroll * 0.18) % 160);
    const y = FIELD.groundY - 120 - Math.sin((x + s.scroll * 0.18) * 0.008) * 46 - ((off % 160) < 80 ? 26 : 0);
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, FIELD.groundY); ctx.closePath(); ctx.fill();
  // pine trees (mid parallax)
  for (let i = 0; i < 9; i++) {
    const tx = ((i * 340 - (s.scroll * 0.45) % 3060) + 3060) % 3060 - 200;
    if (tx < -80 || tx > W + 80) continue;
    const th = 92 + (i % 3) * 26;
    ctx.fillStyle = '#4a2f16'; ctx.fillRect(tx - 5, FIELD.groundY - 22, 10, 22);
    ctx.fillStyle = 'rgba(24,52,28,0.85)';
    ctx.beginPath(); ctx.moveTo(tx, FIELD.groundY - 22 - th); ctx.lineTo(tx - 30, FIELD.groundY - 22); ctx.lineTo(tx + 30, FIELD.groundY - 22); ctx.closePath(); ctx.fill();
  }
  // barn silhouette early in zone 1 feel: a barn passes every 900px of near parallax in zone 1
  // ground: dirt track with scrolling dashes
  ctx.fillStyle = zone.dirt; ctx.fillRect(0, FIELD.groundY, W, H - FIELD.groundY);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  for (let i = 0; i < 16; i++) {
    const dx = ((i * 130 - s.scroll % 2080) + 2080) % 2080 - 200;
    ctx.fillRect(dx, FIELD.groundY + 34 + (i % 3) * 22, 62, 7);
  }
  ctx.fillStyle = 'rgba(255,255,255,0.20)'; ctx.fillRect(0, FIELD.groundY, W, 4);
  // distance markers every 100 m
  ctx.textAlign = 'center';
  const firstMark = Math.floor(s.metres / 100) * 100;
  for (let m = firstMark; m < firstMark + 300; m += 100) {
    if (m <= 0 || m > GOAL_METRES) continue;
    const mx = PLAYER.x + (m - s.metres) * PX_PER_METRE;
    if (mx < -60 || mx > W + 60) continue;
    ctx.fillStyle = '#e8dcc2'; ctx.fillRect(mx - 3, FIELD.groundY - 44, 6, 44);
    text(ctx, `${m}m`, mx, FIELD.groundY - 52, 14, '#fff2cf', 'center', 800);
  }
}

function drawGate(ctx, s) {
  // Screen x of the gate: the player sits at PLAYER.x and the gate is
  // (GOAL - metres) ahead, at PX_PER_METRE pixels per metre.
  const gx = typeof s.gateX === 'number' ? s.gateX : PLAYER.x + (GOAL_METRES - s.metres) * PX_PER_METRE;
  if (gx < -220 || gx > FIELD.width + 220) return;
  const gy = FIELD.groundY;
  ctx.save();
  ctx.fillStyle = '#5d4020'; ctx.fillRect(gx - 10, gy - 240, 16, 240); ctx.fillRect(gx + 150, gy - 240, 16, 240);
  ctx.fillStyle = '#2e7d46'; rr(ctx, gx - 30, gy - 278, 226, 46, 9); ctx.fill();
  text(ctx, 'FREEDOM GATE', gx + 83, gy - 248, 21, '#eaffea', 'center', 800);
  // bunting
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = ['#e5534b', '#f2c94c', '#4caf6d', '#4a90d9'][i % 4];
    const bx = gx + 2 + i * 28;
    ctx.beginPath(); ctx.moveTo(bx, gy - 232); ctx.lineTo(bx + 24, gy - 232); ctx.lineTo(bx + 12, gy - 212); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

function drawHUD(ctx, s, muted) {
  ctx.save();
  ctx.fillStyle = 'rgba(16,10,6,0.72)'; rr(ctx, 14, 12, 1252, 74, 12); ctx.fill();
  text(ctx, `SCORE ${s.score}`, 34, 58, 30, '#ffe9b0', 'left', 800);
  text(ctx, `${Math.floor(s.metres)} m / ${GOAL_METRES} m`, 356, 58, 30, '#ffffff', 'left', 800);
  // progress bar
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; rr(ctx, 640, 34, 220, 16, 8); ctx.fill();
  ctx.fillStyle = '#4caf6d'; rr(ctx, 640, 34, Math.max(8, 220 * Math.min(1, s.metres / GOAL_METRES)), 16, 8); ctx.fill();
  // lives
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < s.lives ? '#e5534b' : 'rgba(255,255,255,0.22)';
    const hx = 906 + i * 36, hy = 42;
    ctx.beginPath(); ctx.moveTo(hx, hy + 14);
    ctx.bezierCurveTo(hx - 15, hy - 2, hx - 6, hy - 13, hx, hy - 4);
    ctx.bezierCurveTo(hx + 6, hy - 13, hx + 15, hy - 2, hx, hy + 14); ctx.fill();
  }
  text(ctx, `🌽 × ${s.corn}`, 1032, 58, 26, '#f2c94c', 'left', 800);
  text(ctx, muted ? 'MUTED (M)' : '♪ ON (M)', 1252, 58, 16, '#cbbfa8', 'right', 700);
  // farmer gap bar (second row)
  ctx.fillStyle = 'rgba(16,10,6,0.72)'; rr(ctx, 14, 94, 640, 40, 10); ctx.fill();
  text(ctx, 'FARMER', 30, 121, 19, '#ffb0a0', 'left', 800);
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; rr(ctx, 138, 104, 380, 19, 9); ctx.fill();
  const gapW = Math.max(6, 380 * s.gap / 100);
  ctx.fillStyle = s.gap < 28 ? '#e5534b' : s.gap < 55 ? '#f2a33c' : '#4caf6d';
  rr(ctx, 138, 104, gapW, 19, 9); ctx.fill();
  text(ctx, s.gap < 28 ? 'HE IS RIGHT BEHIND YOU!' : s.gap < 55 ? 'He is gaining…' : 'Comfortable lead', 532, 121, 16, '#ffe9b0', 'left', 700);
  // dash indicator
  text(ctx, s.dashCd <= 0 ? 'DASH READY (Shift)' : 'dash…', 1252, 121, 16, s.dashCd <= 0 ? '#9fe8a9' : '#8b8172', 'right', 700);
  ctx.restore();
}

function panel(ctx, w, h) {
  ctx.fillStyle = 'rgba(14,9,5,0.78)';
  rr(ctx, (FIELD.width - w) / 2, (FIELD.height - h) / 2 - 10, w, h, 18); ctx.fill();
  ctx.strokeStyle = 'rgba(255,220,150,0.5)'; ctx.lineWidth = 2;
  rr(ctx, (FIELD.width - w) / 2, (FIELD.height - h) / 2 - 10, w, h, 18); ctx.stroke();
}

export function render(ctx, s, screen, opts = {}) {
  const zone = zoneFor(Math.min(s.metres, GOAL_METRES - 1));
  ctx.save();
  if (s.shake > 0) ctx.translate((Math.random() - 0.5) * s.shake, (Math.random() - 0.5) * s.shake);
  drawScenery(ctx, s, zone);
  drawGate(ctx, s);
  for (const e of s.entities) {
    const ex = e.x - s.scroll;
    if (ex > -140 && ex < FIELD.width + 140) drawEntity(ctx, e, s, FIELD.groundY);
  }
  drawFarmer(ctx, s, FIELD.groundY);
  drawTurkey(ctx, s, PLAYER.x + PLAYER.width / 2, FIELD.groundY);
  ctx.restore();

  if (s.flash > 0) { ctx.fillStyle = `rgba(229,60,40,${s.flash * 0.55})`; ctx.fillRect(0, 0, FIELD.width, FIELD.height); }

  if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) {
    drawHUD(ctx, s, opts.muted);
    text(ctx, zone.name, 640, 168, 17, 'rgba(255,255,255,0.85)', 'center', 700);
    if (screen === SCREEN_PAUSED) {
      ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      panel(ctx, 520, 190);
      text(ctx, 'PAUSED', 640, 330, 52, '#ffe9b0', 'center', 800);
      text(ctx, 'P to resume · M sound · R restart', 640, 380, 21, '#e8dcc2', 'center', 600);
    }
    return;
  }

  if (screen === SCREEN_TITLE) {
    drawHUD(ctx, { ...s, score: 0, metres: 0, corn: 0, lives: 3 }, opts.muted);
    panel(ctx, 900, 356);
    text(ctx, 'GOBBLE RUN', 640, 268, 84, '#ffd23c', 'center', 900);
    text(ctx, 'TURKEY ESCAPE — 1,200 m TO THE FREEDOM GATE', 640, 312, 25, '#ffffff', 'center', 800);
    text(ctx, 'Outrun Farmer Brown before Thanksgiving! Jump the OVENS, HAY and FENCES,', 640, 356, 20, '#e8dcc2', 'center', 600);
    text(ctx, 'duck the flying CARVING KNIVES, smash hay with a DASH, eat CORN to stay ahead.', 640, 384, 20, '#e8dcc2', 'center', 600);
    text(ctx, '3 ZONES · 3 LIVES · 1 VERY DETERMINED FARMER', 640, 424, 19, '#9fe8a9', 'center', 800);
    text(ctx, 'SPACE jump ×2 · ↓ duck · SHIFT dash · P pause · M sound · click = jump', 640, 462, 18, '#cbbfa8', 'center', 600);
    text(ctx, '▶  PRESS ENTER OR CLICK TO RUN  ◀', 640, 502, 24, '#ffb03a', 'center', 800);
    return;
  }

  if (screen === SCREEN_OVER) {
    drawHUD(ctx, s, opts.muted);
    panel(ctx, 860, 380);
    if (s.escaped) {
      text(ctx, '🦃  ESCAPED!  🦃', 640, 262, 62, '#9fe8a9', 'center', 900);
      text(ctx, 'Through the Freedom Gate — no Thanksgiving table for you!', 640, 306, 22, '#ffffff', 'center', 700);
    } else {
      text(ctx, 'CAUGHT!', 640, 262, 66, '#ff9a8a', 'center', 900);
      text(ctx, s.reason || 'The farmer caught up.', 640, 306, 22, '#ffffff', 'center', 700);
    }
    text(ctx, `DISTANCE  ${Math.floor(s.metres)} m   ·   SCORE  ${s.score}   ·   CORN  ${s.corn}   ·   DODGES  ${s.dodges}`, 640, 356, 23, '#ffe9b0', 'center', 800);
    text(ctx, `BEST  ${Math.max(opts.best || 0, s.score)}`, 640, 394, 20, '#cbbfa8', 'center', 700);
    text(ctx, s.escaped ? 'Run again and beat your score — ENTER / R / click' : 'PRESS ENTER / R OR CLICK TO RUN AGAIN', 640, 448, 23, '#ffb03a', 'center', 800);
  }
}
