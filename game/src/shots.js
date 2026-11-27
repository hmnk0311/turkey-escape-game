// Screenshot scenes behind ?shot=cover|title|chase|escaped.
// Each scene builds a real world, sets its state the way a real run reaches
// that state (distance, score, lives, gap, entities in flight), and lets the
// normal renderer draw it — so a screenshot is the game itself, never a mock-up.
import { FIELD, PLAYER, GOAL_METRES, PX_PER_METRE } from './config.js';
import { createWorld, SIZE } from './world.js';
import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_OVER } from './render.js';

function place(world, kind, screenX, alt) {
  const size = SIZE[kind];
  const e = { kind, x: world.state.scroll + screenX, w: size.w, h: size.h, alt: alt ?? (kind === 'knife' ? 52 : kind === 'corn' ? 6 : 0), hit: false, passed: false, spin: 1.3 };
  world.state.entities.push(e);
  return e;
}
function setRun(world, metres, fields) {
  const s = world.state;
  s.metres = metres;
  s.scroll = metres * PX_PER_METRE;
  Object.assign(s, fields);
  s.score = Math.floor(metres) + s.corn * 25 + s.dodges * 10;
  return s;
}

export function stageShot(name) {
  const world = createWorld(1);
  const s = world.state;
  s.animT = 2.4;

  if (name === 'title') {
    setRun(world, 26, { corn: 0, dodges: 0, lives: 3, gap: 58, playerH: 0 });
    place(world, 'oven', 880);
    place(world, 'corn', 700);
    place(world, 'hay', 1080);
    return { world, screen: SCREEN_TITLE, best: 0 };
  }

  if (name === 'chase') {
    // Zone 3: ducking under a carving knife, farmer mid-distance, gate in sight soon.
    setRun(world, 1018, { corn: 14, dodges: 33, lives: 3, gap: 47, playerH: 0, ducking: true });
    place(world, 'knife', PLAYER.x + 168);
    place(world, 'corn', 760);
    place(world, 'fence', 980);
    return { world, screen: SCREEN_PLAY, best: 0 };
  }

  if (name === 'escaped') {
    setRun(world, GOAL_METRES, { corn: 17, dodges: 41, lives: 2, gap: 66, playerH: 0, over: true, escaped: true, reason: '' });
    s.gateX = 1090; // the gate the turkey just ran through, visible beside the end panel
    return { world, screen: SCREEN_OVER, best: s.score };
  }

  // cover (default): zone 2 climax — mid-jump over a flaming oven, the farmer
  // right behind with his fork out, a knife and corn ahead, HUD showing
  // score / distance / lives / farmer gap all at once.
  setRun(world, 642, { corn: 9, dodges: 21, lives: 2, gap: 23, playerH: 128, vy: -240, jumps: 1 });
  place(world, 'oven', PLAYER.x + 118);
  place(world, 'knife', PLAYER.x + 470);
  place(world, 'corn', PLAYER.x + 620, 104);
  place(world, 'hay', PLAYER.x + 800);
  return { world, screen: SCREEN_PLAY, best: 0 };
}
