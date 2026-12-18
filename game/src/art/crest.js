// VESPER & SABLE - moth and guild crest vector art
import { PALETTE, FONT_FAMILY } from '../config.js';
import { TAU, rgba, roundRectPath } from './primitives.js';

// ---- Moth: two pairs of wings, eye-spots, feathered antennae, body ----
export function drawMoth(ctx, cx, cy, scale = 1, opts = {}) {
  const wing = opts.wing || PALETTE.cream;
  const wingLower = opts.wingLower || wing;
  const body = opts.body || wing;
  const eye = opts.eye || PALETTE.crimson;
  const line = opts.line || 'rgba(60,40,15,0.35)';
  const antenna = opts.antenna || wing;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (const sign of [-1, 1]) {
    ctx.save();
    ctx.scale(sign, 1);
    // upper wing
    ctx.beginPath();
    ctx.moveTo(3, -16);
    ctx.bezierCurveTo(18, -52, 44, -58, 58, -44);
    ctx.bezierCurveTo(56, -24, 40, -8, 12, -5);
    ctx.closePath();
    ctx.fillStyle = wing;
    ctx.fill();
    ctx.strokeStyle = line;
    ctx.lineWidth = 1.3;
    ctx.stroke();
    // upper wing inner eye-spot
    ctx.beginPath();
    ctx.arc(35, -29, 8.5, 0, TAU);
    ctx.fillStyle = eye;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(35, -29, 4, 0, TAU);
    ctx.fillStyle = opts.eyeInner || PALETTE.cream;
    ctx.fill();
    // veins
    ctx.beginPath();
    ctx.moveTo(8, -16);
    ctx.quadraticCurveTo(28, -38, 52, -44);
    ctx.moveTo(12, -8);
    ctx.quadraticCurveTo(30, -20, 46, -24);
    ctx.strokeStyle = line;
    ctx.lineWidth = 1;
    ctx.stroke();
    // lower wing
    ctx.beginPath();
    ctx.moveTo(3, -4);
    ctx.bezierCurveTo(20, 2, 40, 9, 42, 25);
    ctx.bezierCurveTo(38, 38, 20, 38, 6, 20);
    ctx.closePath();
    ctx.fillStyle = wingLower;
    ctx.fill();
    ctx.strokeStyle = line;
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(23, 18, 5.5, 0, TAU);
    ctx.fillStyle = eye;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(23, 18, 2.4, 0, TAU);
    ctx.fillStyle = opts.eyeInner || PALETTE.cream;
    ctx.fill();
    // feathered antenna
    ctx.beginPath();
    ctx.moveTo(3, -30);
    ctx.quadraticCurveTo(14, -50, 31, -53);
    ctx.strokeStyle = antenna;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.lineWidth = 1.5;
    for (let k = 1; k <= 4; k++) {
      const t = k / 5;
      const bx = 3 + (31 - 3) * t;
      const by = -30 + (-53 + 30) * t - Math.sin(t * Math.PI) * 4;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + 4, by - 4);
      ctx.stroke();
    }
    ctx.restore();
  }

  // body
  ctx.beginPath();
  ctx.ellipse(0, 8, 7, 20, 0, 0, TAU);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.strokeStyle = line;
  ctx.lineWidth = 1.1;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, -14, 8, 13, 0, 0, TAU);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -28, 6, 0, TAU);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = rgba(PALETTE.ink, 0.35);
  ctx.lineWidth = 1;
  for (let y = 2; y <= 22; y += 6) {
    ctx.beginPath();
    ctx.moveTo(-4, y);
    ctx.lineTo(4, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawRingText(ctx, text, cx, cy, radius, font, color, startAngle) {
  const chars = [...text];
  if (!chars.length) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const step = TAU / chars.length;
  const a0 = startAngle - (step * (chars.length - 1)) / 2;
  for (let i = 0; i < chars.length; i++) {
    const a = a0 + i * step;
    ctx.save();
    ctx.rotate(a + Math.PI / 2);
    ctx.fillText(chars[i], 0, -radius);
    ctx.restore();
  }
  ctx.restore();
}

// ---- Guild crest: moth perched on wax-sealed envelope inside a ring ----
export function drawGuildCrest(ctx, cx, cy, radius = 110) {
  const s = radius / 100;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);

  ctx.beginPath();
  ctx.arc(0, 0, 100, 0, TAU);
  ctx.fillStyle = 'rgba(9,15,34,0.88)';
  ctx.fill();
  const field = ctx.createRadialGradient(0, -12, 8, 0, 0, 82);
  field.addColorStop(0, '#22325f');
  field.addColorStop(0.65, '#111b3a');
  field.addColorStop(1, '#090f24');
  ctx.beginPath();
  ctx.arc(0, 0, 80, 0, TAU);
  ctx.fillStyle = field;
  ctx.fill();

  // inner field artwork clipped to the ring
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, 80, 0, TAU);
  ctx.clip();

  // envelope
  roundRectPath(ctx, -48, 4, 96, 58, 5);
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 4;
  const env = ctx.createLinearGradient(0, 4, 0, 62);
  env.addColorStop(0, '#fbf3e0');
  env.addColorStop(0.55, '#ecd7a8');
  env.addColorStop(1, '#d2ab62');
  ctx.fillStyle = env;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = 'rgba(90,62,20,0.55)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-48, 4);
  ctx.lineTo(0, 35);
  ctx.lineTo(48, 4);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-48, 62);
  ctx.lineTo(-17, 40);
  ctx.moveTo(48, 62);
  ctx.lineTo(17, 40);
  ctx.strokeStyle = 'rgba(90,62,20,0.3)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // crimson wax seal
  ctx.beginPath();
  ctx.arc(0, 37, 13, 0, TAU);
  ctx.fillStyle = PALETTE.crimson;
  ctx.fill();
  ctx.strokeStyle = rgba('#6d1711', 0.9);
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 37, 9, 0, TAU);
  ctx.strokeStyle = rgba(PALETTE.cream, 0.45);
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 37, 3, 0, TAU);
  ctx.fillStyle = rgba(PALETTE.cream, 0.7);
  ctx.fill();

  // moth perched on top
  drawMoth(ctx, 0, -22, 0.9, {
    wing: PALETTE.cream,
    wingLower: PALETTE.gold,
    body: PALETTE.goldLight,
    eye: PALETTE.crimson,
    eyeInner: PALETTE.cream,
    line: 'rgba(80,55,20,0.4)',
    antenna: PALETTE.cream
  });
  ctx.restore();

  // rings
  ctx.beginPath();
  ctx.arc(0, 0, 80, 0, TAU);
  ctx.strokeStyle = rgba(PALETTE.gold, 0.55);
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 100, 0, TAU);
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 94.5, 0, TAU);
  ctx.strokeStyle = rgba(PALETTE.gold, 0.5);
  ctx.lineWidth = 1;
  ctx.stroke();

  drawRingText(ctx, 'VESPER & SABLE \u00b7 NIGHT POST', 0, 0, 88.5, `bold 7.5px ${FONT_FAMILY}`, PALETTE.gold, -Math.PI / 2);
  ctx.restore();
}
