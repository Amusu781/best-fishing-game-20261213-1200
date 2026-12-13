// One input surface for mouse and keyboard: hold = charge / reel,
// release = cast / ease off, a fresh press = strike. Keys mirror the mouse
// so the whole game plays either way.

export const input = {
  mx: 820, my: 430,        // pointer, in canvas coordinates
  held: false,             // mouse button or Space currently down
  pressedAt: -1,           // frame counter of the latest fresh press
  keys: new Set(),
  frame: 0,
};

export function attachInput(canvas, onKey) {
  const toCanvas = (e) => {
    const r = canvas.getBoundingClientRect();
    input.mx = (e.clientX - r.left) * (canvas.width / r.width);
    input.my = (e.clientY - r.top) * (canvas.height / r.height);
  };
  canvas.addEventListener('pointermove', toCanvas);
  canvas.addEventListener('pointerdown', (e) => {
    toCanvas(e);
    if (!input.held) input.pressedAt = input.frame;
    input.held = true;
  });
  window.addEventListener('pointerup', () => { input.held = false; });
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const k = e.key.toLowerCase();
    input.keys.add(k);
    if (k === ' ' || k === 'enter') {
      e.preventDefault();
      if (!input.held) input.pressedAt = input.frame;
      input.held = true;
    }
    onKey(k);
  });
  window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    input.keys.delete(k);
    if (k === ' ' || k === 'enter') input.held = false;
  });
}

export function freshPress() {
  return input.pressedAt === input.frame;
}
