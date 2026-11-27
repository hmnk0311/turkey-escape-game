// Keyboard + mouse input. Keys: jump (Space / W / ArrowUp), duck (S / ArrowDown),
// dash (Shift / J), pause (P), mute (M), restart / start (Enter / R).
// Mouse: click = jump, hold = duck, double-click = dash.
export function createInput() {
  const held = { jump: false, duck: false, dash: false };
  const pressed = { jump: false, duck: false, dash: false, confirm: false, pause: false, mute: false };
  let mouseDownAt = 0;

  function down(code) {
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') { if (!held.jump) pressed.jump = true; held.jump = true; }
    else if (code === 'ArrowDown' || code === 'KeyS') { if (!held.duck) pressed.duck = true; held.duck = true; }
    else if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyJ') { if (!held.dash) pressed.dash = true; held.dash = true; }
    else if (code === 'Enter' || code === 'KeyR') pressed.confirm = true;
    else if (code === 'KeyP') pressed.pause = true;
    else if (code === 'KeyM') pressed.mute = true;
  }
  function up(code) {
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') held.jump = false;
    else if (code === 'ArrowDown' || code === 'KeyS') held.duck = false;
    else if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyJ') held.dash = false;
  }
  window.addEventListener('keydown', (e) => {
    if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
    down(e.code);
  });
  window.addEventListener('keyup', (e) => up(e.code));
  window.addEventListener('mousedown', (e) => {
    const now = performance.now();
    if (now - mouseDownAt < 280) { pressed.dash = true; }
    else { pressed.jump = true; }
    mouseDownAt = now;
    held.duck = false;
    pressed.confirm = true;
  });
  window.addEventListener('mouseup', () => { held.jump = false; });

  return {
    held, pressed,
    consume(name) { const v = pressed[name]; pressed[name] = false; return v; },
    clearPressed() { for (const k of Object.keys(pressed)) pressed[k] = false; },
  };
}
