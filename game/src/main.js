// Gobble Run — boot, game loop and screen flow.
// Title -> play -> caught / escaped -> restart. Fixed-step simulation so the
// game plays the same at any refresh rate. ?shot=<scene> renders one staged
// frame for screenshots and stops there.
import { FIELD, STEP, BEST_KEY } from './config.js';
import { createWorld, EV } from './world.js';
import { render, SCREEN_TITLE, SCREEN_PLAY, SCREEN_OVER, SCREEN_PAUSED } from './render.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = FIELD.width;
canvas.height = FIELD.height;

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');

let best = 0;
try { best = Number(localStorage.getItem(BEST_KEY) || 0) || 0; } catch { best = 0; }

if (shotName) {
  const staged = stageShot(shotName);
  render(ctx, staged.world.state, staged.screen, { best: staged.best, muted: false });
  window.__shotReady = true;
} else {
  const input = createInput();
  const audio = createAudio();
  let world = createWorld(1);
  // a gentle title backdrop: a fresh world idling at the start line
  let screen = SCREEN_TITLE;
  let paused = false;
  let runSeed = 1;
  let acc = 0;
  let last = performance.now();

  function startRun() {
    runSeed += 1;
    world = createWorld(runSeed * 131 + 7);
    screen = SCREEN_PLAY;
    paused = false;
    audio.gobble();
  }
  function saveBest() {
    if (world.state.score > best) {
      best = world.state.score;
      try { localStorage.setItem(BEST_KEY, String(best)); } catch { /* private mode */ }
    }
  }
  function playEvents(events) {
    if (events & EV.JUMP) audio.jump();
    if (events & EV.DOUBLE) audio.doubleJump();
    if (events & EV.CORN) audio.corn();
    if (events & EV.DASH) audio.dash();
    if (events & EV.STUMBLE) audio.stumble();
    if (events & EV.NEAR) audio.nearMiss();
    if (events & EV.WIN) audio.escaped();
    if ((events & EV.OVER) && !(events & EV.WIN)) audio.caught();
  }

  function frame(now) {
    requestAnimationFrame(frame);
    let dt = (now - last) / 1000;
    last = now;
    if (dt > 0.25) dt = 0.25;

    if (input.consume('mute')) audio.toggleMute();
    if (input.consume('pause') && screen === SCREEN_PLAY) paused = !paused;

    if (screen === SCREEN_TITLE) {
      world.state.animT += dt;
      if (input.consume('confirm') || input.consume('jump')) startRun();
    } else if (screen === SCREEN_OVER) {
      world.state.animT += dt;
      if (input.consume('confirm') || input.consume('jump')) startRun();
    } else if (screen === SCREEN_PLAY && !paused) {
      acc += dt;
      while (acc >= STEP) {
        acc -= STEP;
        const events = world.step(STEP, {
          jump: input.consume('jump'),
          duck: input.held.duck,
          dash: input.consume('dash'),
        });
        playEvents(events);
        if (world.state.over) { saveBest(); screen = SCREEN_OVER; break; }
      }
    }
    input.clearPressed();
    render(ctx, world.state, paused && screen === SCREEN_PLAY ? SCREEN_PAUSED : screen, { best, muted: audio.muted });
  }
  requestAnimationFrame(frame);
}
