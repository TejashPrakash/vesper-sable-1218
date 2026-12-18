// VESPER & SABLE - Art and Drawing Functions
import { CARD_DEFS } from './cards.js';
import { getState } from './rules.js';

export function drawCard(ctx, card, x, y, scale = 1) {
  // Draw card envelope
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  
  // Draw envelope shape based on suit
  ctx.beginPath();
  ctx.arc(0, 0, 30 * scale, 0, Math.PI * 2);
  ctx.fillStyle = card.suit === 'WAX' ? '#c41e3a' : 
                  card.suit === 'INK' ? '#1a3a6e' : 
                  card.suit === 'KEY' ? '#c9a83c' : 
                  '#2d6b2d';
  ctx.fill();
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 2;
  ctx.stroke();
  
  // Draw card border
  ctx.beginPath();
  ctx.roundRect(0, 0, 140 * scale, 200 * scale, 8 * scale, 8 * scale);
  ctx.stroke();
  
  // Draw card details
  ctx.fillStyle = '#f5efe8';
  ctx.font = `${16 * scale}px Georgia`;
  ctx.fillText(card.name, 20 * scale, 40 * scale);
  ctx.fillText(`Power: ${card.power}`, 20 * scale, 60 * scale);
  ctx.fillText(`Cost: ${card.cost}`, 20 * scale, 80 * scale);
  
  ctx.restore();
}

export function drawTable(ctx, state) {
  // Draw background
  ctx.fillStyle = '#0a0e1a';
  ctx.fillRect(0, 0, 1280, 800);
  
  // Draw desk
  ctx.fillStyle = '#1a1210';
  ctx.fillRect(100, 400, 1180, 400);
  
  // Draw rival dispatch line
  drawDispatchLine(ctx, state.rivalDispatchLine, true);
  
  // Draw player dispatch line
  drawDispatchLine(ctx, state.dispatchLine, false);
}

export function drawDispatchLine(ctx, line, isRival = false) {
  const y = isRival ? 180 : 460;
  const xOffset = isRival ? 100 : 100;
  
  for (const card of line) {
    const x = xOffset + card.index * 150;
    drawCard(ctx, card, x, y, 1);
  }
}

export function drawUI(ctx, state) {
  // Draw seals
  ctx.fillStyle = '#f5efe8';
  ctx.font = '40px Georgia';
  ctx.textAlign = 'center';
  ctx.fillText(`Your Seals: ${state.playerSeals}`, 640, 620);
  ctx.fillText(`Rival Seals: ${state.rivalSeals}`, 640, 560);
  
  // Draw wax indicator
  ctx.fillStyle = '#f2c94c';
  ctx.fillText('Wax: ', 1150, 620);
  for (let i = 0; i < state.wax; i++) {
    ctx.beginPath();
    ctx.arc(1200 + i * 15, 610, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  
  // Draw turn indicator
  ctx.fillStyle = '#eef1f5';
  ctx.font = '24px Georgia';
  ctx.textAlign = 'center';
  ctx.fillText(`Turn: ${state.turn}`, 640, 660);
}

export function drawScene(ctx, state) {
  drawTable(ctx, state);
  drawUI(ctx, state);
}

// Dust mote particle for title screen
let dustParticles = [];

export function initDustParticles() {
  dustParticles = [];
  for (let i = 0; i < 30; i++) {
    dustParticles.push({
      x: Math.random() * 1280,
      y: Math.random() * 800,
      size: Math.random() * 2 + 0.5,
      speed: Math.random() * 0.3 + 0.1,
      alpha: Math.random() * 0.5 + 0.2
    });
  }
}

export function updateDustParticles() {
  for (const p of dustParticles) {
    p.y -= p.speed;
    p.x += Math.sin(Date.now() * 0.001 + p.x) * 0.2;
    if (p.y < 0) p.y = 800;
  }
}

export function drawDustParticles(ctx) {
  ctx.fillStyle = '#ffd47a';
  for (const p of dustParticles) {
    ctx.globalAlpha = p.alpha;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}