// VESPER & SABLE - win screen drawing
import { PALETTE, FONT_FAMILY, FONT_UI, RIVALS, TIMINGS } from '../config.js';
import * as art from '../art.js';
import { drawConfetti } from '../fx/particles.js';
import { drawButton, drawCenteredText } from './widgets.js';
import { BUTTONS } from './view.js';

export function drawWinScreen(ctx, state, view, time = 0) {
  const rival = RIVALS[view.rivalIndex] || RIVALS[0];
  const bg = ctx.createLinearGradient(0, 0, 0, 800);
  bg.addColorStop(0, '#080d1e');
  bg.addColorStop(0.55, '#142044');
  bg.addColorStop(1, '#1d2a52');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1280, 800);

  art.drawGlow(ctx, 640, 240, 460, PALETTE.gold, 0.22);
  art.drawRadialRays(ctx, 640, 240, 24, 900, time * TIMINGS.raySpin, PALETTE.gold, 0.14);
  if (view.confetti) drawConfetti(ctx, view.confetti, time);

  art.drawGuildCrest(ctx, 640, 230, 128);

  // title gold with dark edge and soft glow
  ctx.save();
  ctx.font = `bold 72px ${FONT_FAMILY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#141024';
  ctx.lineWidth = 4;
  ctx.strokeText('THE LAST POST IS YOURS', 640, 470);
  const tg = ctx.createLinearGradient(0, 410, 0, 478);
  tg.addColorStop(0, '#f8dc86');
  tg.addColorStop(0.55, PALETTE.gold);
  tg.addColorStop(1, PALETTE.goldDark);
  ctx.shadowColor = art.rgba(PALETTE.gold, 0.5);
  ctx.shadowBlur = 20;
  ctx.fillStyle = tg;
  ctx.fillText('THE LAST POST IS YOURS', 640, 470);
  ctx.restore();

  drawCenteredText(ctx, `${rival.name} has been defeated`, 640, 530, `24px ${FONT_FAMILY}`, PALETTE.cream);
  drawCenteredText(
    ctx,
    `Seals left ${Math.max(0, state.playerSeals)} \u00b7 Turns ${state.turn}`,
    640, 566, `16px ${FONT_UI}`, art.rgba(PALETTE.cream, 0.62)
  );

  const hasNext = view.rivalIndex + 1 < RIVALS.length;
  drawButton(ctx, BUTTONS.nextRival, hasNext ? 'Next Rival' : 'Return to Title', {
    hovered: view.hoverButton === 'nextRival',
    font: `bold 24px ${FONT_FAMILY}`,
    radius: 16
  });
}
