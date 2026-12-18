// VESPER & SABLE - loss screen drawing over the dimmed table
import { PALETTE, FONT_FAMILY } from '../config.js';
import * as art from '../art.js';
import { drawButton, drawCenteredText } from './widgets.js';
import { BUTTONS } from './view.js';
import { drawTableScreen } from './table.js';

export function drawLossScreen(ctx, state, view, time = 0) {
  drawTableScreen(ctx, state, view, time, false);
  // dim the real final board to ~35% brightness with a dark overlay
  ctx.fillStyle = 'rgba(4,8,20,0.58)';
  ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = 'rgba(0,0,0,0.15)';
  ctx.fillRect(0, 0, 1280, 800);

  art.drawEclipse(ctx, 640, 198, 84);

  ctx.save();
  ctx.font = `bold 68px ${FONT_FAMILY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(8,6,14,0.85)';
  ctx.lineWidth = 4;
  ctx.strokeText('THE NIGHT POST CLOSES', 640, 430);
  ctx.shadowColor = art.rgba(PALETTE.crimson, 0.45);
  ctx.shadowBlur = 18;
  ctx.fillStyle = PALETTE.crimson;
  ctx.fillText('THE NIGHT POST CLOSES', 640, 430);
  ctx.restore();

  drawCenteredText(
    ctx,
    'Your seals were broken by the Sable Postmaster',
    640, 485, `22px ${FONT_FAMILY}`, PALETTE.cream
  );

  art.drawRoundRect(ctx, 342, 572, 596, 112, 22, 'rgba(6,10,24,0.88)', art.rgba(PALETTE.gold, 0.28), 1.5);

  drawButton(ctx, BUTTONS.tryAgain, 'Try Again', {
    hovered: view.hoverButton === 'tryAgain',
    font: `bold 23px ${FONT_FAMILY}`,
    radius: 14
  });
  drawButton(ctx, BUTTONS.returnTitle, 'Return to Title', {
    hovered: view.hoverButton === 'returnTitle',
    style: 'outline',
    font: `bold 21px ${FONT_FAMILY}`,
    radius: 14
  });
}
