// VESPER & SABLE - played card slide from hand to dispatch line
import { TIMINGS } from '../config.js';
import { easeOutCubic, tween } from './tween.js';

export function createSlide(card, from, now = performance.now()) {
  return { card, from: { ...from }, started: now };
}

export function sampleSlide(slide, target, now = performance.now()) {
  const elapsed = (now - slide.started) / 1000;
  if (elapsed >= TIMINGS.slide) return { done: true };
  const k = easeOutCubic(Math.max(0, elapsed / TIMINGS.slide));
  return {
    done: false,
    x: tween(slide.from.x, target.x, k),
    y: tween(slide.from.y, target.y, k),
    w: tween(slide.from.w, target.w, k),
    h: tween(slide.from.h, target.h, k),
    rotation: tween(slide.from.rotation || 0, 0, k),
    glow: k < 0.9
  };
}
