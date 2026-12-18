// VESPER & SABLE - Main Game Entry Point
import { initUI, setScreen, draw } from './ui.js';
import { runShot } from './shots.js';

function boot() {
  const canvas = document.getElementById('canvas');
  initUI(canvas);

  const screen = runShot();
  setScreen(screen);
  draw();
  window.__shotReady = true;

  function frame() {
    draw();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
