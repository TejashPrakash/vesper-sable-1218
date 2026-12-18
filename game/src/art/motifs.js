// VESPER & SABLE - one distinct vector motif per card, drawn in a 52x52 box
import { PALETTE } from '../config.js';
import { TAU, rgba, roundRectPath } from './primitives.js';

const C = PALETTE.cream;
const G = PALETTE.gold;
const GD = PALETTE.goldDark;

function fill(ctx, color) {
  ctx.fillStyle = color;
  ctx.fill();
}

function stroke(ctx, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function starPath(ctx, cx, cy, r, points = 4, inner = 0.4) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / points;
    const rr = i % 2 ? r * inner : r;
    const x = cx + Math.cos(a) * rr;
    const y = cy + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function spark(ctx, x, y, r, color = G) {
  starPath(ctx, x, y, r, 4, 0.32);
  fill(ctx, color);
}

// appends a pointed leaf from base (bx,by) to tip (tx,ty) onto the current path
function leafInto(ctx, bx, by, tx, ty, w) {
  const dx = tx - bx;
  const dy = ty - by;
  const mx = (bx + tx) / 2;
  const my = (by + ty) / 2;
  const len = Math.hypot(dx, dy) || 1;
  const ox = (-dy / len) * w;
  const oy = (dx / len) * w;
  ctx.moveTo(bx, by);
  ctx.quadraticCurveTo(mx + ox, my + oy, tx, ty);
  ctx.quadraticCurveTo(mx - ox, my - oy, bx, by);
  ctx.closePath();
}

const MOTIFS = {
  // ---- WAX ----
  seal(ctx, c) {
    // ribbon tails
    ctx.beginPath();
    ctx.moveTo(-9, 8); ctx.lineTo(-15, 25); ctx.lineTo(-8, 21); ctx.lineTo(-3, 26); ctx.lineTo(0, 10); ctx.closePath();
    fill(ctx, GD);
    ctx.beginPath();
    ctx.moveTo(9, 8); ctx.lineTo(15, 25); ctx.lineTo(8, 21); ctx.lineTo(3, 26); ctx.lineTo(0, 10); ctx.closePath();
    fill(ctx, GD);
    // scalloped wax disc
    ctx.beginPath();
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * TAU;
      const r = 17 + Math.cos(a * 10) * 2.2;
      const x = Math.cos(a) * r;
      const y = -3 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    fill(ctx, c);
    // gold ring
    ctx.beginPath();
    ctx.arc(0, -3, 10.5, 0, TAU);
    stroke(ctx, G, 2.5);
    // cream star
    starPath(ctx, 0, -3, 7, 5, 0.45);
    fill(ctx, C);
    // cream highlight arc
    ctx.beginPath();
    ctx.arc(0, -3, 13.8, -2.5, -1.6);
    stroke(ctx, rgba(C, 0.7), 1.8);
    spark(ctx, 18, -18, 5, G);
  },

  crown(ctx, c) {
    // crown body
    ctx.beginPath();
    ctx.moveTo(-20, 9); ctx.lineTo(-23, -10); ctx.lineTo(-11, 0); ctx.lineTo(0, -16);
    ctx.lineTo(11, 0); ctx.lineTo(23, -10); ctx.lineTo(20, 9); ctx.closePath();
    fill(ctx, c);
    // gold band
    roundRectPath(ctx, -19, 6, 38, 10, 3);
    fill(ctx, G); stroke(ctx, GD, 1.3);
    // cream band jewels
    ctx.beginPath();
    ctx.arc(-10, 11, 2.1, 0, TAU);
    ctx.moveTo(12.1, 11); ctx.arc(10, 11, 2.1, 0, TAU);
    ctx.moveTo(2.4, 11); ctx.arc(0, 11, 2.4, 0, TAU);
    fill(ctx, C);
    // gold pearls on peaks
    ctx.beginPath();
    ctx.arc(-23, -11, 3.1, 0, TAU);
    ctx.moveTo(3.2, -17); ctx.arc(0, -17, 3.2, 0, TAU);
    ctx.moveTo(26.1, -11); ctx.arc(23, -11, 3.1, 0, TAU);
    fill(ctx, G);
    ctx.strokeStyle = GD; ctx.lineWidth = 1.2; ctx.stroke();
    // cream inner highlight
    ctx.beginPath();
    ctx.moveTo(-16, -4); ctx.lineTo(-15, 3);
    stroke(ctx, C, 2);
    spark(ctx, 19, 20, 4.5, G);
  },

  scroll(ctx, c) {
    // parchment body
    roundRectPath(ctx, -16, -12, 32, 24, 2);
    fill(ctx, c);
    // top gold roll
    roundRectPath(ctx, -21, -18, 42, 9, 4.5);
    fill(ctx, G); stroke(ctx, GD, 1.4);
    // bottom gold roll
    roundRectPath(ctx, -21, 9, 42, 9, 4.5);
    fill(ctx, G); stroke(ctx, GD, 1.4);
    // rolled end curls
    ctx.beginPath();
    ctx.arc(-17, -13.5, 2.2, 0, TAU);
    ctx.moveTo(19.2, 13.5); ctx.arc(17, 13.5, 2.2, 0, TAU);
    fill(ctx, GD);
    // cream writing lines
    ctx.beginPath();
    ctx.moveTo(-10, -4); ctx.lineTo(10, -4);
    ctx.moveTo(-10, 0); ctx.lineTo(10, 0);
    ctx.moveTo(-10, 4); ctx.lineTo(4, 4);
    stroke(ctx, C, 2);
    // cream roll shine
    ctx.beginPath();
    ctx.moveTo(-13, -15.5); ctx.lineTo(8, -15.5);
    stroke(ctx, rgba(C, 0.65), 1.3);
  },

  ring(ctx, c) {
    // ring band with hole
    ctx.beginPath();
    ctx.arc(0, 4, 18, 0, TAU);
    ctx.arc(0, 4, 11, 0, TAU, true);
    ctx.fillStyle = c;
    ctx.fill('evenodd');
    // gold bevel arc
    ctx.beginPath();
    ctx.arc(0, 4, 14.5, 0.15 * Math.PI, 0.85 * Math.PI);
    stroke(ctx, G, 2.6);
    // signet face
    ctx.beginPath();
    ctx.moveTo(-9, -24); ctx.lineTo(9, -24); ctx.lineTo(13, -19); ctx.lineTo(12, -11);
    ctx.lineTo(7, -7); ctx.lineTo(-7, -7); ctx.lineTo(-12, -11); ctx.lineTo(-13, -19); ctx.closePath();
    fill(ctx, c); stroke(ctx, G, 2);
    // gold inner oval
    ctx.beginPath();
    ctx.ellipse(0, -15.5, 7, 5, 0, 0, TAU);
    stroke(ctx, G, 1.8);
    // cream gem
    starPath(ctx, 0, -15.5, 4, 4, 0.4);
    fill(ctx, C);
    spark(ctx, 17, -19, 5, G);
  },

  scepter(ctx, c) {
    // staff
    ctx.beginPath();
    ctx.moveTo(-15, 23); ctx.lineTo(9, -9);
    stroke(ctx, c, 5);
    // gold wrap bands
    ctx.beginPath();
    ctx.moveTo(-9.4, 9.7); ctx.lineTo(-3.8, 13.9);
    ctx.moveTo(-0.5, -2.1); ctx.lineTo(5.1, 2.1);
    stroke(ctx, G, 2.8);
    // crown finial
    ctx.beginPath();
    ctx.moveTo(3, -7); ctx.lineTo(0, -17); ctx.lineTo(7, -12); ctx.lineTo(12, -24);
    ctx.lineTo(16, -11); ctx.lineTo(22, -17); ctx.lineTo(21, -6); ctx.closePath();
    fill(ctx, G); stroke(ctx, GD, 1.3);
    // gem on head
    ctx.beginPath();
    ctx.arc(12, -12, 3, 0, TAU);
    fill(ctx, C);
    // gold pommel
    ctx.beginPath();
    ctx.arc(-17, 24, 3.2, 0, TAU);
    fill(ctx, G); stroke(ctx, GD, 1.2);
    spark(ctx, -19, -19, 5, G);
  },

  bell(ctx, c) {
    // top loop
    ctx.beginPath();
    ctx.arc(0, -19, 4.5, 0, TAU);
    stroke(ctx, G, 3);
    // bell body
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.bezierCurveTo(9, -22, 14, -15, 14, -5);
    ctx.bezierCurveTo(14, 4, 17, 9, 21, 12);
    ctx.lineTo(-21, 12);
    ctx.bezierCurveTo(-17, 9, -14, 4, -14, -5);
    ctx.bezierCurveTo(-14, -15, -9, -22, 0, -22);
    ctx.closePath();
    fill(ctx, c);
    // gold rim band
    roundRectPath(ctx, -22, 10, 44, 6.5, 3);
    fill(ctx, G); stroke(ctx, GD, 1.4);
    // gold clapper
    ctx.beginPath();
    ctx.arc(0, 20, 4.5, 0, TAU);
    fill(ctx, G); stroke(ctx, GD, 1.2);
    // cream highlight
    ctx.beginPath();
    ctx.moveTo(-8, -14); ctx.bezierCurveTo(-10, -9, -10, -2, -9, 4);
    stroke(ctx, rgba(C, 0.65), 2.5);
    // cream star on bell
    starPath(ctx, 0, -3, 5.5, 4, 0.42);
    fill(ctx, C);
    spark(ctx, 18, -19, 5, G);
  },

  // ---- INK ----
  drop(ctx, c) {
    // gold ripple ring behind
    ctx.beginPath();
    ctx.ellipse(0, 9, 23, 8, 0, 0, TAU);
    stroke(ctx, G, 2.4);
    // side droplets
    ctx.beginPath();
    ctx.arc(-21, 3, 2.6, 0, TAU);
    ctx.moveTo(23.6, 3); ctx.arc(21, 3, 2.6, 0, TAU);
    fill(ctx, c);
    // main ink drop
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.bezierCurveTo(7, -12, 18, -2, 18, 7);
    ctx.bezierCurveTo(18, 18, 9, 23, 0, 23);
    ctx.bezierCurveTo(-9, 23, -18, 18, -18, 7);
    ctx.bezierCurveTo(-18, -2, -7, -12, 0, -24);
    ctx.closePath();
    fill(ctx, c);
    // cream highlight
    ctx.beginPath();
    ctx.moveTo(-9, 9); ctx.bezierCurveTo(-9, 3, -5, -2, -2, -6);
    stroke(ctx, C, 3);
    // cream shine dot
    ctx.beginPath();
    ctx.arc(-9, 14, 2.2, 0, TAU);
    fill(ctx, C);
    // gold star inside drop
    spark(ctx, 6, 9, 5.5, G);
  },

  quill(ctx, c) {
    ctx.save();
    ctx.rotate(0.55);
    // vane
    ctx.beginPath();
    ctx.moveTo(0, -25);
    ctx.bezierCurveTo(13, -17, 16, -1, 8, 10);
    ctx.bezierCurveTo(5, 14, 2, 16, 0, 17);
    ctx.bezierCurveTo(-2, 16, -8, 13, -12, 4);
    ctx.bezierCurveTo(-16, -6, -10, -18, 0, -25);
    ctx.closePath();
    fill(ctx, c);
    // cream spine
    ctx.beginPath();
    ctx.moveTo(0, -24); ctx.lineTo(0, 18);
    stroke(ctx, C, 2);
    // cream barbs
    ctx.beginPath();
    ctx.moveTo(0, -11); ctx.lineTo(9, -16);
    ctx.moveTo(0, -2); ctx.lineTo(10, -7);
    ctx.moveTo(0, 6); ctx.lineTo(7, 2);
    stroke(ctx, rgba(C, 0.75), 1.4);
    // gold nib
    ctx.beginPath();
    ctx.moveTo(-3, 17); ctx.lineTo(0, 25); ctx.lineTo(3, 17); ctx.closePath();
    fill(ctx, G); stroke(ctx, GD, 1);
    // gold collar
    ctx.beginPath();
    ctx.moveTo(-4.5, 15.5); ctx.lineTo(4.5, 15.5);
    stroke(ctx, G, 3);
    spark(ctx, -11, -14, 4.5, G);
    ctx.restore();
  },

  inkwell(ctx, c) {
    // pot body
    ctx.beginPath();
    ctx.moveTo(-8, -8); ctx.lineTo(8, -8); ctx.lineTo(9, -1);
    ctx.bezierCurveTo(19, 3, 21, 16, 15, 21);
    ctx.bezierCurveTo(10, 24, -10, 24, -15, 21);
    ctx.bezierCurveTo(-21, 16, -19, 3, -9, -1);
    ctx.closePath();
    fill(ctx, c);
    // gold neck rim
    roundRectPath(ctx, -11, -13, 22, 6, 2.5);
    fill(ctx, G); stroke(ctx, GD, 1.2);
    // gold pen sticking out
    ctx.beginPath();
    ctx.moveTo(1, -13); ctx.quadraticCurveTo(7, -20, 13, -23);
    stroke(ctx, GD, 2.4);
    // gold pen nib leaf
    ctx.beginPath();
    ctx.moveTo(11, -22); ctx.quadraticCurveTo(18, -25, 20, -24); ctx.quadraticCurveTo(17, -19, 12, -20); ctx.closePath();
    fill(ctx, G);
    // cream label
    ctx.beginPath();
    ctx.arc(0, 9, 7.5, 0, TAU);
    fill(ctx, C);
    // gold star on label
    starPath(ctx, 0, 9, 4, 5, 0.45);
    fill(ctx, G);
    // cream pot highlight
    ctx.beginPath();
    ctx.moveTo(-13, 6); ctx.bezierCurveTo(-15, 11, -14, 16, -11, 19);
    stroke(ctx, rgba(C, 0.55), 2);
    spark(ctx, -18, -17, 5, G);
  },

  book(ctx, c) {
    // cover
    roundRectPath(ctx, -21, -17, 39, 36, 4);
    fill(ctx, c);
    // spine gold lines
    ctx.beginPath();
    ctx.moveTo(-12, -15); ctx.lineTo(-12, 17);
    ctx.moveTo(-16, -15); ctx.lineTo(-16, 17);
    stroke(ctx, G, 1.6);
    // cream page block
    roundRectPath(ctx, 16, -13, 5.5, 28, 1.5);
    fill(ctx, C); stroke(ctx, GD, 0.9);
    // gold corners
    ctx.beginPath();
    ctx.moveTo(18, -17); ctx.lineTo(10, -17); ctx.lineTo(18, -9); ctx.closePath();
    ctx.moveTo(-21, 19); ctx.lineTo(-13, 19); ctx.lineTo(-21, 11); ctx.closePath();
    fill(ctx, G);
    // gold emblem ring
    ctx.beginPath();
    ctx.arc(3, 0, 7.5, 0, TAU);
    stroke(ctx, G, 2);
    // cream star
    starPath(ctx, 3, 0, 4.4, 4, 0.4);
    fill(ctx, C);
    // gold ribbon bookmark
    ctx.beginPath();
    ctx.moveTo(7, 16); ctx.lineTo(7, 25); ctx.lineTo(10, 22); ctx.lineTo(13, 25); ctx.lineTo(13, 16); ctx.closePath();
    fill(ctx, G); stroke(ctx, GD, 1);
  },

  nib(ctx, c) {
    // holder
    roundRectPath(ctx, -7, -25, 14, 12, 3);
    fill(ctx, c);
    // gold band
    roundRectPath(ctx, -9, -16, 18, 5, 2);
    fill(ctx, G); stroke(ctx, GD, 1);
    // nib body
    ctx.beginPath();
    ctx.moveTo(-12, -11);
    ctx.quadraticCurveTo(0, -13, 12, -11);
    ctx.bezierCurveTo(12, -2, 8, 6, 0, 24);
    ctx.bezierCurveTo(-8, 6, -12, -2, -12, -11);
    ctx.closePath();
    fill(ctx, c); stroke(ctx, GD, 1.4);
    // gold shoulders
    ctx.beginPath();
    ctx.moveTo(-9, -9); ctx.bezierCurveTo(-8, -2, -4, 4, 0, 8);
    ctx.moveTo(9, -9); ctx.bezierCurveTo(8, -2, 4, 4, 0, 8);
    stroke(ctx, G, 2);
    // cream slit
    ctx.beginPath();
    ctx.moveTo(0, 2); ctx.lineTo(0, 23);
    stroke(ctx, C, 2);
    // cream breather hole
    ctx.beginPath();
    ctx.arc(0, -1, 2.8, 0, TAU);
    fill(ctx, C);
    spark(ctx, 17, -18, 5, G);
  },

  // ---- KEY ----
  keyhole(ctx, c) {
    // escutcheon plate
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.bezierCurveTo(13, -24, 21, -15, 21, -4);
    ctx.bezierCurveTo(21, 7, 10, 15, 0, 24);
    ctx.bezierCurveTo(-10, 15, -21, 7, -21, -4);
    ctx.bezierCurveTo(-21, -15, -13, -24, 0, -24);
    ctx.closePath();
    fill(ctx, c);
    // inner gold rim
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.bezierCurveTo(10, -20, 17, -13, 17, -4);
    ctx.bezierCurveTo(17, 5, 8, 12, 0, 20);
    ctx.bezierCurveTo(-8, 12, -17, 5, -17, -4);
    ctx.bezierCurveTo(-17, -13, -10, -20, 0, -20);
    ctx.closePath();
    stroke(ctx, G, 2);
    // cream keyhole cut-out
    ctx.beginPath();
    ctx.arc(0, -5, 8, 0, TAU);
    ctx.moveTo(-3.5, 0); ctx.lineTo(-6.5, 14); ctx.lineTo(6.5, 14); ctx.lineTo(3.5, 0); ctx.closePath();
    fill(ctx, C);
    // gold ring around cut-out
    ctx.beginPath();
    ctx.arc(0, -5, 10.5, 0, TAU);
    stroke(ctx, G, 1.8);
    // dark gold rivets
    ctx.beginPath();
    ctx.arc(-12, -13, 1.8, 0, TAU);
    ctx.moveTo(13.8, -13); ctx.arc(12, -13, 1.8, 0, TAU);
    ctx.moveTo(-10.2, 5); ctx.arc(-12, 5, 1.8, 0, TAU);
    ctx.moveTo(13.8, 5); ctx.arc(12, 5, 1.8, 0, TAU);
    fill(ctx, GD);
    spark(ctx, 19, -20, 5, G);
  },

  watch(ctx, c) {
    // bow ring
    ctx.beginPath();
    ctx.arc(0, -20, 5, 0, TAU);
    ctx.arc(0, -20, 2.2, 0, TAU, true);
    ctx.fillStyle = c;
    ctx.fill('evenodd');
    // gold crown
    roundRectPath(ctx, -4.5, -17, 9, 5, 1.5);
    fill(ctx, G); stroke(ctx, GD, 1);
    // case
    ctx.beginPath();
    ctx.arc(0, 4, 19, 0, TAU);
    fill(ctx, c);
    // cream face + gold bezel
    ctx.beginPath();
    ctx.arc(0, 4, 14.5, 0, TAU);
    fill(ctx, C); stroke(ctx, G, 2.4);
    // gold hour ticks
    ctx.beginPath();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      ctx.moveTo(Math.cos(a) * 11.4, 4 + Math.sin(a) * 11.4);
      ctx.lineTo(Math.cos(a) * 13.2, 4 + Math.sin(a) * 13.2);
    }
    stroke(ctx, GD, 1.5);
    // hands
    ctx.beginPath();
    ctx.moveTo(0, 4); ctx.lineTo(0, -7);
    ctx.moveTo(0, 4); ctx.lineTo(6.5, 7);
    stroke(ctx, GD, 2.6);
    // centre pin
    ctx.beginPath();
    ctx.arc(0, 4, 2.6, 0, TAU);
    fill(ctx, GD);
    // gold chain links
    ctx.beginPath();
    ctx.arc(13, -19, 2.2, 0, TAU);
    ctx.moveTo(20.5, -16); ctx.arc(18.5, -16, 2.2, 0, TAU);
    ctx.moveTo(23, -10.5); ctx.arc(21.5, -11.5, 2.2, 0, TAU);
    fill(ctx, G);
  },

  key(ctx, c) {
    // bow ring
    ctx.beginPath();
    ctx.arc(0, -13, 12, 0, TAU);
    ctx.arc(0, -13, 5.5, 0, TAU, true);
    ctx.fillStyle = c;
    ctx.fill('evenodd');
    // gold bow ring accent
    ctx.beginPath();
    ctx.arc(0, -13, 8.2, 0, TAU);
    stroke(ctx, G, 1.8);
    // shaft
    roundRectPath(ctx, -3, -3, 6, 26, 2.5);
    fill(ctx, c);
    // teeth bit
    ctx.beginPath();
    ctx.moveTo(2, 7); ctx.lineTo(14, 7); ctx.lineTo(14, 11); ctx.lineTo(9, 11);
    ctx.lineTo(9, 14); ctx.lineTo(14, 14); ctx.lineTo(14, 20); ctx.lineTo(2, 20); ctx.closePath();
    fill(ctx, c);
    // gold collar
    roundRectPath(ctx, -6, -4.5, 12, 4.5, 2);
    fill(ctx, G); stroke(ctx, GD, 1);
    // cream highlight on bow
    ctx.beginPath();
    ctx.arc(0, -13, 9, -2.7, -1.9);
    stroke(ctx, C, 2);
    // gold tip ball
    ctx.beginPath();
    ctx.arc(0, 23, 3, 0, TAU);
    fill(ctx, G); stroke(ctx, GD, 1);
    spark(ctx, 18, -19, 5, G);
  },

  ferry(ctx, c) {
    // smoke puffs
    ctx.beginPath();
    ctx.arc(-9, -18, 2.6, 0, TAU);
    ctx.moveTo(-11.4, -21); ctx.arc(-15, -21, 3.4, 0, TAU);
    fill(ctx, G);
    // funnel
    ctx.beginPath();
    ctx.moveTo(-8, -14); ctx.lineTo(-3, -14); ctx.lineTo(-2, -2); ctx.lineTo(-9, -2); ctx.closePath();
    fill(ctx, c);
    // gold pennant
    ctx.beginPath();
    ctx.moveTo(-4, -21); ctx.lineTo(6, -18); ctx.lineTo(-4, -15); ctx.closePath();
    fill(ctx, G);
    // cabin
    roundRectPath(ctx, -13, -4, 26, 9, 2);
    fill(ctx, c);
    // cream portholes
    ctx.beginPath();
    ctx.arc(-7, 0.5, 1.8, 0, TAU);
    ctx.moveTo(1.8, 0.5); ctx.arc(0, 0.5, 1.8, 0, TAU);
    ctx.moveTo(8.8, 0.5); ctx.arc(7, 0.5, 1.8, 0, TAU);
    fill(ctx, C);
    // hull
    ctx.beginPath();
    ctx.moveTo(-24, 6); ctx.lineTo(24, 6); ctx.lineTo(17, 16); ctx.lineTo(-18, 16); ctx.closePath();
    fill(ctx, c);
    // gold stripe
    ctx.beginPath();
    ctx.moveTo(-21, 9.5); ctx.lineTo(21, 9.5);
    stroke(ctx, G, 2.2);
    // gold waves
    ctx.beginPath();
    ctx.moveTo(-22, 20); ctx.quadraticCurveTo(-16, 16.5, -10, 20); ctx.quadraticCurveTo(-4, 23.5, 2, 20);
    ctx.quadraticCurveTo(8, 16.5, 14, 20); ctx.quadraticCurveTo(19, 23, 24, 20);
    stroke(ctx, G, 2);
  },

  owl(ctx, c) {
    // body with ear tufts
    ctx.beginPath();
    ctx.moveTo(-16, -8); ctx.lineTo(-13, -22); ctx.lineTo(-6, -14);
    ctx.quadraticCurveTo(0, -16, 6, -14);
    ctx.lineTo(13, -22); ctx.lineTo(16, -8);
    ctx.bezierCurveTo(20, -2, 20, 4, 17, 8);
    ctx.bezierCurveTo(15, 15, 9, 21, 0, 21);
    ctx.bezierCurveTo(-9, 21, -15, 15, -17, 8);
    ctx.bezierCurveTo(-20, 4, -20, -2, -16, -8);
    ctx.closePath();
    fill(ctx, c);
    // cream eye discs
    ctx.beginPath();
    ctx.arc(-7, -3, 6.4, 0, TAU);
    ctx.moveTo(13.4, -3); ctx.arc(7, -3, 6.4, 0, TAU);
    fill(ctx, C);
    // pupils
    ctx.beginPath();
    ctx.arc(-7, -3, 2.9, 0, TAU);
    ctx.moveTo(9.9, -3); ctx.arc(7, -3, 2.9, 0, TAU);
    fill(ctx, c);
    // cream beak
    ctx.beginPath();
    ctx.moveTo(0, -2); ctx.lineTo(-4, 4); ctx.lineTo(4, 4); ctx.closePath();
    fill(ctx, C); stroke(ctx, c, 1.2);
    // cream chest feathers and wing lines
    ctx.beginPath();
    ctx.moveTo(-8, 10); ctx.quadraticCurveTo(0, 14, 8, 10);
    ctx.moveTo(-6, 15); ctx.quadraticCurveTo(0, 18, 6, 15);
    ctx.moveTo(-13, 2); ctx.quadraticCurveTo(-14, 9, -9, 14);
    ctx.moveTo(13, 2); ctx.quadraticCurveTo(14, 9, 9, 14);
    stroke(ctx, C, 2.1);
    // dark gold branch
    ctx.beginPath();
    ctx.moveTo(-20, 23); ctx.quadraticCurveTo(0, 20, 20, 23);
    stroke(ctx, GD, 2.6);
  },

  map(ctx, c) {
    // folded map sheet
    ctx.beginPath();
    ctx.moveTo(-22, -13); ctx.lineTo(-8, -17); ctx.lineTo(8, -13); ctx.lineTo(22, -17);
    ctx.lineTo(22, 13); ctx.lineTo(8, 17); ctx.lineTo(-8, 13); ctx.lineTo(-22, 17); ctx.closePath();
    fill(ctx, c);
    // gold fold lines
    ctx.beginPath();
    ctx.moveTo(-8, -17); ctx.lineTo(-8, 13);
    ctx.moveTo(8, -13); ctx.lineTo(8, 17);
    stroke(ctx, G, 2);
    // dashed cream route
    ctx.save();
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(-17, 9);
    ctx.bezierCurveTo(-9, 4, -5, -8, 3, -2);
    ctx.bezierCurveTo(8, 2, 12, -7, 18, -9);
    stroke(ctx, C, 2);
    ctx.restore();
    // gold X mark
    ctx.beginPath();
    ctx.moveTo(15, -12); ctx.lineTo(21, -6);
    ctx.moveTo(21, -12); ctx.lineTo(15, -6);
    stroke(ctx, G, 2.6);
    // cream compass star
    starPath(ctx, -14, -6, 5, 4, 0.4);
    fill(ctx, C);
    spark(ctx, 15, 10, 4.5, G);
  },

  // ---- THORN ----
  sprig(ctx, c) {
    // stem
    ctx.beginPath();
    ctx.moveTo(-19, 21);
    ctx.bezierCurveTo(-10, 14, -4, 8, 2, 0);
    ctx.bezierCurveTo(7, -7, 12, -14, 18, -22);
    stroke(ctx, c, 3.4);
    // leaves
    ctx.beginPath();
    leafInto(ctx, -12, 15, -22, 9, 3.6);
    leafInto(ctx, -5, 7, 4, 13, 4);
    leafInto(ctx, 2, 0, -9, -5, 4);
    leafInto(ctx, 8, -9, 17, -7, 3.6);
    leafInto(ctx, 12, -14, 17, -25, 3.6);
    fill(ctx, c);
    // gold thorns
    ctx.beginPath();
    ctx.moveTo(-10, 12); ctx.lineTo(-13, 18); ctx.lineTo(-7, 14); ctx.closePath();
    ctx.moveTo(4, -4); ctx.lineTo(10, -2); ctx.lineTo(7, -7); ctx.closePath();
    ctx.moveTo(13, -16); ctx.lineTo(8, -21); ctx.lineTo(13, -20); ctx.closePath();
    fill(ctx, G);
    // gold berries
    ctx.beginPath();
    ctx.arc(-18, 21, 2.6, 0, TAU);
    ctx.moveTo(-12, 24); ctx.arc(-14, 23, 2.2, 0, TAU);
    fill(ctx, G);
    spark(ctx, 18, 9, 5, G);
  },

  rose(ctx, c) {
    // stem
    ctx.beginPath();
    ctx.moveTo(0, 9); ctx.bezierCurveTo(2, 14, -2, 18, 1, 24);
    stroke(ctx, c, 3.4);
    // gold thorns
    ctx.beginPath();
    ctx.moveTo(-1, 14); ctx.lineTo(-7, 12); ctx.lineTo(-1, 17); ctx.closePath();
    ctx.moveTo(2, 19); ctx.lineTo(8, 18); ctx.lineTo(2, 22); ctx.closePath();
    fill(ctx, G);
    // leaves
    ctx.beginPath();
    leafInto(ctx, -1, 17, -13, 15, 3.8);
    leafInto(ctx, 2, 21, 13, 21, 3.6);
    fill(ctx, c);
    // rose bloom: five outer petals plus core
    ctx.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU - Math.PI / 2;
      const px = Math.cos(a) * 8.2;
      const py = -7 + Math.sin(a) * 8.2;
      ctx.moveTo(px + 8, py);
      ctx.arc(px, py, 8, 0, TAU);
    }
    ctx.moveTo(10, -7);
    ctx.arc(0, -7, 10, 0, TAU);
    fill(ctx, c);
    // cream spiral petals
    ctx.beginPath();
    ctx.arc(0, -7, 9.5, -0.3, 2.4);
    ctx.arc(1.2, -8, 5.5, 2.0, 5.1);
    ctx.arc(-0.5, -6.5, 2.3, 4.4, 8.2);
    stroke(ctx, C, 2.2);
    // gold centre
    ctx.beginPath();
    ctx.arc(0, -7, 2.6, 0, TAU);
    fill(ctx, G);
    spark(ctx, 17, -19, 5, G);
  },

  shield(ctx, c) {
    // envelope
    roundRectPath(ctx, -22, -15, 44, 30, 3.5);
    fill(ctx, c);
    // cream flap V
    ctx.beginPath();
    ctx.moveTo(-19, -12); ctx.lineTo(0, 2); ctx.lineTo(19, -12);
    stroke(ctx, C, 2);
    // cream lower folds
    ctx.beginPath();
    ctx.moveTo(-21, 12); ctx.lineTo(-7, 1);
    ctx.moveTo(21, 12); ctx.lineTo(7, 1);
    stroke(ctx, rgba(C, 0.7), 1.5);
    // gold shield
    ctx.beginPath();
    ctx.moveTo(0, -11); ctx.lineTo(12, -7); ctx.lineTo(12, 3);
    ctx.bezierCurveTo(12, 11, 6, 15, 0, 18);
    ctx.bezierCurveTo(-6, 15, -12, 11, -12, 3);
    ctx.lineTo(-12, -7); ctx.closePath();
    fill(ctx, G); stroke(ctx, c, 2.2);
    // cream ward star
    starPath(ctx, 0, 3, 5.5, 4, 0.4);
    fill(ctx, C);
    spark(ctx, 19, -19, 5, G);
  },

  moth(ctx, c) {
    // gold crescent moon peeking top-left
    ctx.beginPath();
    ctx.arc(-11, -10, 12.5, 0, TAU);
    fill(ctx, G);
    ctx.beginPath();
    ctx.arc(-5.8, -12.5, 11, 0, TAU);
    fill(ctx, C);
    ctx.save();
    ctx.translate(5, 5);
    ctx.scale(0.86, 0.86);
    // four suit-coloured wings
    ctx.beginPath();
    ctx.moveTo(-1, -4); ctx.bezierCurveTo(-8, -20, -21, -22, -23, -13); ctx.bezierCurveTo(-24, -7, -15, -3, -2, 0); ctx.closePath();
    ctx.moveTo(1, -4); ctx.bezierCurveTo(8, -20, 21, -22, 23, -13); ctx.bezierCurveTo(24, -7, 15, -3, 2, 0); ctx.closePath();
    ctx.moveTo(-1, 1); ctx.bezierCurveTo(-11, 1, -19, 7, -16, 15); ctx.bezierCurveTo(-13, 21, -4, 15, -1, 5); ctx.closePath();
    ctx.moveTo(1, 1); ctx.bezierCurveTo(11, 1, 19, 7, 16, 15); ctx.bezierCurveTo(13, 21, 4, 15, 1, 5); ctx.closePath();
    fill(ctx, c);
    // gold eye spots
    ctx.beginPath();
    ctx.arc(-13, -12, 4.2, 0, TAU);
    ctx.moveTo(17.2, -12); ctx.arc(13, -12, 4.2, 0, TAU);
    ctx.moveTo(-5.4, 9); ctx.arc(-8, 9, 2.6, 0, TAU);
    ctx.moveTo(10.6, 9); ctx.arc(8, 9, 2.6, 0, TAU);
    fill(ctx, G);
    // cream eye dots
    ctx.beginPath();
    ctx.arc(-13, -12, 1.8, 0, TAU);
    ctx.moveTo(14.8, -12); ctx.arc(13, -12, 1.8, 0, TAU);
    fill(ctx, C);
    // cream body and head
    ctx.beginPath();
    ctx.ellipse(0, 3, 4.2, 14, 0, 0, TAU);
    ctx.moveTo(4.5, -13); ctx.arc(0, -13, 4.5, 0, TAU);
    fill(ctx, C); stroke(ctx, c, 2);
    // antennae
    ctx.beginPath();
    ctx.moveTo(-2, -16); ctx.quadraticCurveTo(-8, -23, -14, -23);
    ctx.moveTo(2, -16); ctx.quadraticCurveTo(8, -23, 14, -23);
    stroke(ctx, c, 2.3);
    ctx.restore();
  },

  ribbon(ctx, c) {
    // hanging tails
    ctx.beginPath();
    ctx.moveTo(-8, 8); ctx.lineTo(-15, 25); ctx.lineTo(-8, 21); ctx.lineTo(-4, 25); ctx.lineTo(2, 9); ctx.closePath();
    ctx.moveTo(8, 8); ctx.lineTo(15, 25); ctx.lineTo(8, 21); ctx.lineTo(4, 25); ctx.lineTo(-2, 9); ctx.closePath();
    fill(ctx, c);
    // scalloped rosette
    ctx.beginPath();
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * TAU;
      const r = 14 + Math.cos(a * 10) * 2.5;
      const x = Math.cos(a) * r;
      const y = -7 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    fill(ctx, c);
    // gold inner ring
    ctx.beginPath();
    ctx.arc(0, -7, 8.5, 0, TAU);
    stroke(ctx, G, 2.6);
    // cream star
    starPath(ctx, 0, -7, 5.5, 5, 0.45);
    fill(ctx, C);
    // cream tail folds
    ctx.beginPath();
    ctx.moveTo(-4, 13); ctx.lineTo(-9, 22);
    ctx.moveTo(4, 13); ctx.lineTo(9, 22);
    stroke(ctx, rgba(C, 0.7), 1.8);
    spark(ctx, 19, -20, 5, G);
  },
};

// Draws the card's motif centred at (cx, cy) inside a size x size box.
export function drawMotif(ctx, card, cx, cy, size = 52, color) {
  const key = card && typeof card === 'object' ? card.motif : card;
  const draw = MOTIFS[key];
  if (!draw) return;
  ctx.save();
  ctx.translate(cx, cy);
  const s = size / 52;
  ctx.scale(s, s);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  draw(ctx, color || PALETTE.crimson);
  ctx.restore();
}
