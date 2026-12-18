// VESPER & SABLE - boot, game loop and ?shot= scenes
import { initUI, setScreen } from './ui.js';
import { createRenderer } from './render.js';
import { runShot } from './shots.js';

function boot() {
  const canvas = document.getElementById('canvas');
  initUI(canvas);
  const renderer = createRenderer(canvas);

  const screen = runShot();
  setScreen(screen);
  renderer.draw();
  window.__shotReady = true;

  function frame() {
    renderer.draw();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
