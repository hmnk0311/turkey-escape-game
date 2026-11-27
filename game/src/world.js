// Gobble Run — the simulation. The turkey auto-runs to the right; the world
// scrolls past. Jump the ovens, hay bales and fences, duck the flying carving
// knives, grab corn to keep ahead of the farmer, and reach the Freedom Gate
// at 1,200 m. The farmer's gap drains over time and collapses when you
// stumble; dodging and corn open it up again. Gap 0 or 3 hits = caught.
import { FIELD, PLAYER, RUN, FARMER, LIVES, GOAL_METRES, PX_PER_METRE, ZONES } from './config.js';
import { makeRandom, range } from './random.js';

export const EV = { JUMP: 1, DOUBLE: 2, CORN: 4, STUMBLE: 8, NEAR: 16, DASH: 32, GOBBLE: 64, OVER: 128, WIN: 256 };

export const KIND = { OVEN: 'oven', HAY: 'hay', FENCE: 'fence', KNIFE: 'knife', CORN: 'corn', PIE: 'pie' };
const OBSTACLES = [KIND.OVEN, KIND.HAY, KIND.FENCE, KIND.KNIFE, KIND.PIE];

export const SIZE = {
  oven:  { w: 96, h: 108 },
  hay:   { w: 86, h: 54 },
  fence: { w: 100, h: 66 },
  knife: { w: 92, h: 26 },
  corn:  { w: 30, h: 46 },
  pie:   { w: 56, h: 22 },
};

export function zoneFor(metres) {
  for (const z of ZONES) if (metres < z.until) return z;
  return ZONES[ZONES.length - 1];
}

export function createWorld(seed = 1) {
  const rng = makeRandom(seed * 7919 + 13);
  const s = {
    scroll: 0, metres: 0, score: 0, corn: 0, dodges: 0,
    lives: LIVES, gap: FARMER.startGap,
    playerH: 0, vy: 0, jumps: 0, ducking: false, dashT: 0, dashCd: 0,
    invulnT: 0, slowT: 0, runTime: 0, animT: 0,
    entities: [], nextSpawnIn: 420, over: false, escaped: false, reason: '',
    shake: 0, flash: 0, lastDodgeAt: -9,
  };

  function spawn(kind, aheadPx) {
    const size = SIZE[kind];
    const e = { kind, x: s.scroll + FIELD.width + aheadPx, w: size.w, h: size.h, hit: false, passed: false, spin: range(rng, 0, 6) };
    if (kind === KIND.KNIFE) e.alt = 52;                    // flies at standing-head height: duck (top 46) slips under, standing (top 74) is hit
    else if (kind === KIND.CORN) e.alt = rng() < 0.4 ? 104 : 6; // some corn needs a jump
    else e.alt = 0;
    s.entities.push(e);
    return e;
  }

  function playerBox() {
    const h = s.ducking ? PLAYER.duckHeight : PLAYER.height;
    return { x: PLAYER.x, w: PLAYER.width, bottom: s.playerH, height: h };
  }

  function hitEntity(e, events) {
    e.hit = true;
    if (e.kind === KIND.HAY && s.dashT > 0) {          // dashing smashes through hay
      s.score += 15; s.dodges += 1; return events;
    }
    if (e.kind === KIND.PIE) {                          // pie trap: no life lost, but you slow down
      s.gap = Math.max(0, s.gap - 10); s.slowT = 0.9; s.shake = 6;
      return events | EV.STUMBLE;
    }
    if (s.invulnT > 0) return events;
    s.lives -= 1; s.gap = Math.max(0, s.gap - FARMER.stumbleLoss);
    s.invulnT = 1.3; s.slowT = 0.7; s.shake = 10; s.flash = 0.25;
    if (s.lives <= 0) { s.over = true; s.escaped = false; s.reason = 'Three hits — plucked, stuffed and on the table.'; return events | EV.STUMBLE | EV.OVER; }
    return events | EV.STUMBLE;
  }

  function step(dt, act) {
    if (s.over) return 0;
    let events = 0;
    s.runTime += dt; s.animT += dt;
    if (s.invulnT > 0) s.invulnT -= dt;
    if (s.slowT > 0) s.slowT -= dt;
    if (s.dashCd > 0) s.dashCd -= dt;
    if (s.shake > 0) s.shake = Math.max(0, s.shake - dt * 26);
    if (s.flash > 0) s.flash -= dt;

    // --- player vertical / duck / dash
    s.ducking = !!act.duck && s.playerH === 0;
    if (act.jump) {
      if (s.playerH === 0) { s.vy = PLAYER.jumpVelocity; s.jumps = 1; events |= EV.JUMP; }
      else if (s.jumps === 1) { s.vy = PLAYER.doubleJumpVelocity; s.jumps = 2; events |= EV.DOUBLE | EV.GOBBLE; }
    }
    if (act.dash && s.dashCd <= 0 && s.dashT <= 0) { s.dashT = RUN.dashSeconds; s.dashCd = RUN.dashCooldown; events |= EV.DASH; }
    if (s.dashT > 0) s.dashT -= dt;
    if (s.playerH > 0 || s.vy !== 0) {
      s.vy += PLAYER.gravity * dt;          // gravity pulls vy back toward positive (falling)
      s.playerH -= s.vy * dt;               // vy is negative on the way up, so height grows
      if (s.playerH <= 0) { s.playerH = 0; s.vy = 0; s.jumps = 0; }
    }

    // --- speed & scroll
    const ramp = Math.min(1, s.metres / RUN.rampMetres);
    let speed = RUN.baseSpeed + (RUN.maxSpeed - RUN.baseSpeed) * ramp;
    if (s.dashT > 0) speed += RUN.dashSpeed;
    if (s.slowT > 0) speed *= 0.55;
    if (s.ducking) speed *= 0.82;
    s.scroll += speed * dt;
    s.metres = s.scroll / PX_PER_METRE;
    s.score = Math.floor(s.metres) + s.corn * 25 + s.dodges * 10;

    // --- farmer pressure
    s.gap -= 1.35 * dt;
    if (s.gap <= 0) { s.gap = 0; s.over = true; s.escaped = false; s.reason = 'The farmer caught up — Thanksgiving is back on.'; return events | EV.OVER; }

    // --- spawning (never spawn an impossible wall: one obstacle at a time,
    //     with a fair gap that shrinks only slightly as speed rises)
    s.nextSpawnIn -= speed * dt;
    if (s.nextSpawnIn <= 0 && s.metres < GOAL_METRES - 30) {
      const roll = rng();
      if (roll < 0.22) { spawn(KIND.CORN, 0); if (rng() < 0.6) spawn(KIND.CORN, 64); }
      else spawn(OBSTACLES[Math.floor(rng() * OBSTACLES.length)], 0);
      const fair = Math.max(300, 560 - s.metres * 0.18);
      s.nextSpawnIn = fair + range(rng, 0, 260);
    }
    // the Freedom Gate itself
    if (s.metres >= GOAL_METRES && !s.over) { s.over = true; s.escaped = true; return events | EV.WIN; }

    // --- entities: collide / collect / pass
    const pb = playerBox();
    for (const e of s.entities) {
      const ex = e.x - s.scroll;
      if (ex + e.w < -80 || e.hit) continue;
      const overlapX = ex < pb.x + pb.w - 14 && ex + e.w > pb.x + 12;
      if (e.kind === KIND.CORN) {
        const cornBottom = e.alt, cornTop = e.alt + e.h;
        if (overlapX && cornBottom < pb.bottom + pb.height && cornTop > pb.bottom) {
          e.hit = true; s.corn += 1; s.gap = Math.min(100, s.gap + FARMER.cornGain); events |= EV.CORN;
        }
      } else if (overlapX && !e.passed) {
        const eBottom = e.alt, eTop = e.alt + e.h;
        const overlapY = eBottom < pb.bottom + pb.height - 6 && eTop > pb.bottom + 4;
        if (overlapY) events = hitEntity(e, events);
      }
      if (!e.passed && ex + e.w < pb.x) {
        e.passed = true;
        if (!e.hit && e.kind !== KIND.CORN) { s.dodges += 1; s.gap = Math.min(100, s.gap + 3); if (s.runTime - s.lastDodgeAt > 0.4) events |= EV.NEAR; s.lastDodgeAt = s.runTime; }
      }
    }
    s.entities = s.entities.filter((e) => e.x - s.scroll + e.w > -120 && !e.hit);
    return events;
  }

  // Note: main.js starts each run with a fresh createWorld(seed) rather than
  // resetting in place, so the RNG and entity list always start clean.
  return { state: s, spawn, step };
}
