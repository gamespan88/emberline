// input.js — keyboard flight controls: WASD and arrows thrust and turn,
// F fires the Glide Cell, R restarts. Mouse is not needed to fly; the whole
// game is on the keys, as the brief asks.

export function makeInput() {
  const keys = new Set();
  const input = {
    turn: 0, fwd: false, back: false, left: false, right: false,
    glidePressed: false, restartPressed: false, chartPressed: false,
  };
  const down = (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    if (e.key === 'f' || e.key === 'F') input.glidePressed = true;
    if (e.key === 'r' || e.key === 'R') input.restartPressed = true;
    if ((e.key === 'c' || e.key === 'C') && !e.repeat) input.chartPressed = true;
    keys.add(e.key.toLowerCase());
    sync();
  };
  const up = (e) => {
    keys.delete(e.key.toLowerCase());
    sync();
  };
  function sync() {
    input.turn = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
    input.fwd = keys.has('w') || keys.has('arrowup');
    input.back = keys.has('s') || keys.has('arrowdown');
    input.left = keys.has('q');
    input.right = keys.has('e');
  }
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  window.addEventListener('blur', () => { keys.clear(); sync(); });
  return input;
}
