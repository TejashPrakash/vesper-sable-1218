// VESPER & SABLE - title screen drawing
import { PALETTE, FONT_FAMILY, FONT_UI } from '../config.js';
import { CARD_DEFS } from '../cards.js';
import * as art from '../art.js';
import { drawDust } from '../fx/particles.js';
import { drawButton, drawCenteredText, drawSpacedText } from './widgets.js';
import { BUTTONS } from './view.js';

function drawTitleFan(ctx) {
  const cards = [CARD_DEFS[1], CARD_DEFS[7], CARD_DEFS[20]]; // Wax Crown, Inkwell, Owl Courier
  const w = 130;
  const h = 182;
  const tilt = 12 * Math.PI / 180;
  const fan = [
    { dx: -92, rot: -tilt },
    { dx: 0, rot: 0 },
    { dx: 92, rot: tilt }
  ];
  // Lowest centre that keeps the tilted outer cards' top edge at or below y=660.
  const outerHalfHeight = (h / 2) * Math.cos(tilt) + (w / 2) * Math.sin(tilt);
  const centerY = Math.ceil(660 + outerHalfHeight);
  ctx.save();
  ctx.globalAlpha = 0.82;
  for (const i of [0, 2, 1]) {
    art.drawCardFace(ctx, cards[i], 640 + fan[i].dx - w / 2, centerY - h / 2, w, h, { rotation: fan[i].rot });
  }
  ctx.restore();
}

export function drawTitleScreen(ctx, view, time = 0) {
  art.drawNightBackground(ctx);
  if (view.dust) drawDust(ctx, view.dust, time);

  // corner tag
  ctx.save();
  ctx.font = `13px ${FONT_UI}`;
  ctx.fillStyle = art.rgba(PALETTE.cream, 0.5);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('A card duel for one player against the Sable Postmaster', 28, 34);
  ctx.restore();

  // guild crest
  art.drawGlow(ctx, 640, 190, 190, PALETTE.lamp, 0.16);
  art.drawGuildCrest(ctx, 640, 190, 110);

  // title with dark edge and soft glow
  ctx.save();
  ctx.font = `bold 92px ${FONT_FAMILY}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#141024';
  ctx.lineWidth = 4.5;
  ctx.strokeText('VESPER & SABLE', 640, 390);
  const tg = ctx.createLinearGradient(0, 320, 0, 400);
  tg.addColorStop(0, '#f8dc86');
  tg.addColorStop(0.5, PALETTE.gold);
  tg.addColorStop(1, PALETTE.goldDark);
  ctx.shadowColor = art.rgba(PALETTE.gold, 0.55);
  ctx.shadowBlur = 24;
  ctx.fillStyle = tg;
  ctx.fillText('VESPER & SABLE', 640, 390);
  ctx.restore();

  drawSpacedText(ctx, 'DUEL OF THE NIGHT POST', 640, 446, `22px ${FONT_FAMILY}`, art.rgba(PALETTE.cream, 0.92), 5);

  ctx.save();
  ctx.font = `18px ${FONT_FAMILY}`;
  ctx.fillStyle = art.rgba(PALETTE.cream, 0.88);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Play dispatches to your line. End the turn to deliver.', 640, 496);
  ctx.fillText("First to drop the rival's seals wins.", 640, 520);
  ctx.restore();

  drawTitleFan(ctx);

  // bottom scrim keeps the footer hints clear of the card fan
  const scrim = ctx.createLinearGradient(0, 762, 0, 800);
  scrim.addColorStop(0, 'rgba(5,8,18,0)');
  scrim.addColorStop(0.35, 'rgba(5,8,18,0.82)');
  scrim.addColorStop(1, 'rgba(5,8,18,0.96)');
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 762, 1280, 38);

  drawButton(ctx, BUTTONS.begin, 'Begin the Night Round', {
    hovered: view.hoverButton === 'begin',
    font: `bold 24px ${FONT_FAMILY}`,
    radius: 18
  });

  drawCenteredText(
    ctx,
    'Click a card or press 1-5 to play \u00b7 Space ends the turn \u00b7 R restarts \u00b7 Esc title',
    640, 786, `14px ${FONT_UI}`, art.rgba(PALETTE.cream, 0.62)
  );
}
