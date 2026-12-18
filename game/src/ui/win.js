// VESPER & SABLE - win screen drawing (result left, guild boon panel right)
import { getBoons, getActiveBoon } from '../rules.js';
import { PALETTE, FONT_FAMILY, FONT_UI, RIVALS, TIMINGS } from '../config.js';
import * as art from '../art.js';
import { drawConfetti } from '../fx/particles.js';
import { drawButton, drawCenteredText } from './widgets.js';
import { BUTTONS, BOON_CARDS } from './view.js';

function drawBoonCard(ctx, rect, boon, { hovered = false, taken = false }) {
  ctx.save();
  art.roundRectPath(ctx, rect.x, rect.y, rect.w, rect.h, 14);
  if (taken) {
    ctx.shadowColor = art.rgba(PALETTE.gold, 0.45);
    ctx.shadowBlur = 18;
    ctx.fillStyle = 'rgba(42,35,44,0.95)';
  } else if (hovered) {
    ctx.shadowColor = art.rgba(PALETTE.gold, 0.35);
    ctx.shadowBlur = 14;
    ctx.fillStyle = 'rgba(26,40,78,0.96)';
  } else {
    ctx.fillStyle = 'rgba(14,22,48,0.92)';
  }
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;

  ctx.strokeStyle = taken ? PALETTE.gold : (hovered ? PALETTE.goldLight : art.rgba(PALETTE.gold, 0.28));
  ctx.lineWidth = taken ? 2.4 : (hovered ? 2 : 1.4);
  ctx.stroke();

  if (taken || hovered) {
    art.roundRectPath(ctx, rect.x + 3, rect.y + 3, rect.w - 6, rect.h - 6, 11);
    ctx.strokeStyle = art.rgba(PALETTE.goldLight, taken ? 0.32 : 0.2);
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // icon medallion
  const iconCx = rect.x + 54;
  const iconCy = rect.y + rect.h / 2;
  ctx.beginPath();
  ctx.arc(iconCx, iconCy, 32, 0, art.TAU);
  ctx.fillStyle = 'rgba(8,13,30,0.88)';
  ctx.fill();
  ctx.strokeStyle = (taken || hovered) ? PALETTE.gold : art.rgba(PALETTE.gold, 0.38);
  ctx.lineWidth = 1.5;
  ctx.stroke();
  art.drawBoonGlyph(ctx, boon.glyph, iconCx, iconCy, 40);

  // boon name and one-line description
  const textX = rect.x + 104;
  ctx.font = `bold 20px ${FONT_FAMILY}`;
  ctx.fillStyle = taken ? PALETTE.goldLight : PALETTE.cream;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(boon.name, textX, rect.y + 48);

  ctx.font = `15px ${FONT_UI}`;
  ctx.fillStyle = art.rgba(PALETTE.cream, 0.84);
  ctx.fillText(boon.description, textX, rect.y + 88);

  if (taken) {
    const tagW = 104;
    const tagH = 24;
    const tagX = rect.x + rect.w - tagW - 16;
    const tagY = rect.y + 14;
    art.drawRoundRect(ctx, tagX, tagY, tagW, tagH, 12, PALETTE.gold, PALETTE.goldLight, 1);
    drawCenteredText(ctx, 'BOON TAKEN', tagX + tagW / 2, tagY + tagH / 2 + 0.5, `bold 11px ${FONT_UI}`, PALETTE.ink);
  }
  ctx.restore();
}

export function drawWinScreen(ctx, state, view, time = 0) {
  const rival = RIVALS[view.rivalIndex] || RIVALS[0];
  const bg = ctx.createLinearGradient(0, 0, 0, 800);
  bg.addColorStop(0, '#080d1e');
  bg.addColorStop(0.55, '#142044');
  bg.addColorStop(1, '#1d2a52');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1280, 800);

  const leftCx = 330;
  art.drawGlow(ctx, leftCx, 210, 380, PALETTE.gold, 0.22);
  art.drawRadialRays(ctx, leftCx, 210, 24, 1100, time * TIMINGS.raySpin, PALETTE.gold, 0.14);
  if (view.confetti) drawConfetti(ctx, view.confetti, time);

  // left: DUEL WON result + seals + NEXT RIVAL button
  art.drawGuildCrest(ctx, leftCx, 200, 102);

  ctx.save();
  ctx.font = `bold 64px ${FONT_FAMILY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#141024';
  ctx.lineWidth = 4;
  ctx.strokeText('DUEL WON', leftCx, 398);
  const tg = ctx.createLinearGradient(0, 344, 0, 404);
  tg.addColorStop(0, '#f8dc86');
  tg.addColorStop(0.55, PALETTE.gold);
  tg.addColorStop(1, PALETTE.goldDark);
  ctx.shadowColor = art.rgba(PALETTE.gold, 0.5);
  ctx.shadowBlur = 20;
  ctx.fillStyle = tg;
  ctx.fillText('DUEL WON', leftCx, 398);
  ctx.restore();

  drawCenteredText(ctx, `${rival.name} has been defeated`, leftCx, 452, `22px ${FONT_FAMILY}`, PALETTE.cream);
  drawCenteredText(
    ctx,
    `Seals left ${Math.max(0, state.playerSeals)} \u00b7 Turns ${state.turn}`,
    leftCx, 492, `16px ${FONT_UI}`, art.rgba(PALETTE.cream, 0.68)
  );

  const hasNext = view.rivalIndex + 1 < RIVALS.length;
  const nextLabel = hasNext ? `NEXT RIVAL: ${RIVALS[view.rivalIndex + 1].name}` : 'Return to Title';
  drawButton(ctx, BUTTONS.nextRival, nextLabel, {
    hovered: view.hoverButton === 'nextRival',
    font: `bold 19px ${FONT_FAMILY}`,
    radius: 16
  });

  // right: CHOOSE A GUILD BOON panel with 3 boon cards
  art.drawRoundRect(ctx, 650, 96, 560, 608, 20, 'rgba(8,14,32,0.82)', art.rgba(PALETTE.gold, 0.36), 1.6);
  drawCenteredText(ctx, 'CHOOSE A GUILD BOON', 930, 142, `bold 24px ${FONT_FAMILY}`, PALETTE.goldLight);
  drawCenteredText(
    ctx,
    'Pick one boon to carry into your next duel',
    930, 174, `13px ${FONT_UI}`, art.rgba(PALETTE.cream, 0.62)
  );

  const boons = getBoons();
  const activeBoon = getActiveBoon();
  for (let i = 0; i < boons.length && i < BOON_CARDS.length; i++) {
    const boon = boons[i];
    drawBoonCard(ctx, BOON_CARDS[i], boon, {
      hovered: view.hoverButton === `boon:${i}`,
      taken: Boolean(activeBoon && activeBoon.id === boon.id)
    });
  }
}
