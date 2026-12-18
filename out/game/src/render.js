// VESPER & SABLE - frame orchestration: scale the 1280x800 surface, pick and draw current screen
import { CANVAS } from './config.js';
import { getState } from './rules.js';
import {
  SCREENS,
  getCurrentScreen,
  drawTitleScreen,
  drawTableScreen,
  drawWinScreen,
  drawLossScreen
} from './ui.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const started = performance.now();
  const frozen = new URLSearchParams(window.location.search).has('shot');

  function resize() {
    canvas.width = CANVAS.width;
    canvas.height = CANVAS.height;
    const scale = Math.min(window.innerWidth / CANVAS.width, window.innerHeight / CANVAS.height);
    const w = Math.max(1, Math.floor(CANVAS.width * scale));
    const h = Math.max(1, Math.floor(CANVAS.height * scale));
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
  }

  window.addEventListener('resize', resize);
  resize();

  function draw() {
    const time = frozen ? 0.85 : (performance.now() - started) / 1000;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, CANVAS.width, CANVAS.height);
    const screen = getCurrentScreen();
    const state = getState();
    ctx.save();
    if (screen === SCREENS.TITLE) drawTitleScreen(ctx, time);
    else if (screen === SCREENS.TABLE) drawTableScreen(ctx, state, time);
    else if (screen === SCREENS.WIN) drawWinScreen(ctx, state, time);
    else if (screen === SCREENS.LOSS) drawLossScreen(ctx, state, time);
    ctx.restore();
  }

  return { draw, resize };
}
