// VESPER & SABLE - UI Screens and Input Handling
import { CARD_DEFS } from './cards.js';
import { getState, initGame, playCard, endTurn, checkGameOver, playerEndTurn } from './rules.js';
import { PALETTE, FONT_FAMILY, FONT_UI, TIMINGS, CARD, LAYOUT, RIVALS } from './config.js';

const SCREENS = {
  TITLE: 'title',
  TABLE: 'table',
  WIN: 'win',
  LOSS: 'loss'
};

let currentScreen = SCREENS.TITLE;
let canvas = null;
let ctx = null;
let selectedCardIndex = -1;
let hoverCardIndex = -1;
let currentRivalIndex = 0;
let screenTransition = 0;
let transitionTarget = null;

export function initUI(canvasEl) {
  canvas = canvasEl;
  ctx = canvas.getContext('2d');
  canvas.addEventListener('mousemove', handleMouseMove);
  canvas.addEventListener('click', handleClick);
  canvas.addEventListener('contextmenu', handleRightClick);
  window.addEventListener('keydown', handleKeyDown);
}

export function setScreen(screen) {
  currentScreen = screen;
  screenTransition = 1; // Start transition
  selectedCardIndex = -1;
  hoverCardIndex = -1;
}

export function getCurrentScreen() {
  return currentScreen;
}

function handleMouseMove(e) {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  
  if (currentScreen === SCREENS.TABLE) {
    // Check hover over player hand
    const hand = getState().hand;
    hoverCardIndex = -1;
    for (let i = 0; i < hand.length; i++) {
      const cardX = 640 - (hand.length - 1) * CARD.fanOverlap / 2 + i * CARD.fanOverlap;
      const cardY = LAYOUT.playerHandY;
      if (x >= cardX && x <= cardX + CARD.width && y >= cardY && y <= cardY + CARD.height) {
        hoverCardIndex = i;
        break;
      }
    }
  }
}

function handleClick(e) {
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;
  
  if (currentScreen === SCREENS.TITLE) {
    // Check Begin button
    const btnX = 640 - 150;
    const btnY = 500;
    if (x >= btnX && x <= btnX + 300 && y >= btnY && y <= btnY + 60) {
      currentRivalIndex = 0;
      initGame(RIVALS[currentRivalIndex].seals);
      setScreen(SCREENS.TABLE);
    }
  } else if (currentScreen === SCREENS.TABLE) {
    // Check end turn button
    const btnX = 640 - 100;
    const btnY = LAYOUT.endTurnBtnY;
    if (x >= btnX && x <= btnX + 200 && y >= btnY && y <= btnY + 50) {
      playerEndTurn();
      return;
    }
    
    // Check hand cards
    const hand = getState().hand;
    for (let i = 0; i < hand.length; i++) {
      const cardX = 640 - (hand.length - 1) * CARD.fanOverlap / 2 + i * CARD.fanOverlap;
      const cardY = LAYOUT.playerHandY;
      if (x >= cardX && x <= cardX + CARD.width && y >= cardY && y <= cardY + CARD.height) {
        playCard(i);
        return;
      }
    }
  } else if (currentScreen === SCREENS.WIN) {
    // Next Rival button
    const btnX = 640 - 150;
    const btnY = 550;
    if (x >= btnX && x <= btnX + 300 && y >= btnY && y <= btnY + 60) {
      currentRivalIndex++;
      if (currentRivalIndex < RIVALS.length) {
        initGame(RIVALS[currentRivalIndex].seals);
        setScreen(SCREENS.TABLE);
      } else {
        setScreen(SCREENS.TITLE);
      }
    }
  } else if (currentScreen === SCREENS.LOSS) {
    // Try Again button
    const btnX = 640 - 150;
    const btnY = 500;
    if (x >= btnX && x <= btnX + 300 && y >= btnY && y <= btnY + 60) {
      initGame(RIVALS[currentRivalIndex].seals);
      setScreen(SCREENS.TABLE);
    }
    
    // Return to Title button
    const btnX2 = 640 - 150;
    const btnY2 = 580;
    if (x >= btnX2 && x <= btnX2 + 300 && y >= btnY2 && y <= btnY2 + 60) {
      setScreen(SCREENS.TITLE);
    }
  }
}

function handleRightClick(e) {
  e.preventDefault();
  if (currentScreen === SCREENS.TABLE) {
    // Toggle held card (optional feature - simplified)
    const hand = getState().hand;
    for (let i = 0; i < hand.length; i++) {
      const cardX = 640 - (hand.length - 1) * CARD.fanOverlap / 2 + i * CARD.fanOverlap;
      const cardY = LAYOUT.playerHandY;
      if (e.clientX - canvas.getBoundingClientRect().left >= cardX && 
          e.clientX - canvas.getBoundingClientRect().left <= cardX + CARD.width &&
          e.clientY - canvas.getBoundingClientRect().top >= cardY && 
          e.clientY - canvas.getBoundingClientRect().top <= cardY + CARD.height) {
        // Toggle held state - just visual for now
        hand[i].held = !hand[i].held;
        return;
      }
    }
  }
}

function handleKeyDown(e) {
  if (currentScreen === SCREENS.TITLE) {
    if (e.key === 'Enter' || e.key === ' ') {
      currentRivalIndex = 0;
      initGame(RIVALS[currentRivalIndex].seals);
      setScreen(SCREENS.TABLE);
    }
  } else if (currentScreen === SCREENS.TABLE) {
    if (e.key === 'Enter' || e.key === ' ') {
      playerEndTurn();
    } else if (e.key >= '1' && e.key <= '5') {
      const idx = parseInt(e.key) - 1;
      const hand = getState().hand;
      if (idx < hand.length) {
        playCard(idx);
      }
    } else if (e.key === 'r' || e.key === 'R') {
      initGame(RIVALS[currentRivalIndex].seals);
    } else if (e.key === 'Escape') {
      setScreen(SCREENS.TITLE);
    }
  } else if (currentScreen === SCREENS.WIN) {
    if (e.key === 'Enter' || e.key === ' ') {
      currentRivalIndex++;
      if (currentRivalIndex < RIVALS.length) {
        initGame(RIVALS[currentRivalIndex].seals);
        setScreen(SCREENS.TABLE);
      } else {
        setScreen(SCREENS.TITLE);
      }
    } else if (e.key === 'Escape') {
      setScreen(SCREENS.TITLE);
    }
  } else if (currentScreen === SCREENS.LOSS) {
    if (e.key === 'Enter' || e.key === ' ') {
      initGame(RIVALS[currentRivalIndex].seals);
      setScreen(SCREENS.TABLE);
    } else if (e.key === 'Escape') {
      setScreen(SCREENS.TITLE);
    }
  }
}

export function drawTitleScreen() {
  // Background
  ctx.fillStyle = PALETTE.midnightDeep;
  ctx.fillRect(0, 0, 1280, 800);
  
  // Draw moth crest
  ctx.save();
  ctx.translate(640, 250);
  drawMothCrest(ctx);
  ctx.restore();
  
  // Game title
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 64px Georgia';
  ctx.textAlign = 'center';
  ctx.fillText('VESPER & SABLE', 640, 380);
  
  ctx.fillStyle = PALETTE.text;
  ctx.font = '24px Georgia';
  ctx.fillText('Duel of the Night Post', 640, 420);
  
  // How to play
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '18px Georgia';
  ctx.fillText('Play dispatches to your line. End the turn to deliver.', 640, 460);
  ctx.fillText('First to drop the rival\'s seals wins.', 640, 485);
  
  // Begin button
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(640 - 150, 500, 300, 60);
  ctx.fillStyle = PALETTE.midnight;
  ctx.font = 'bold 24px Georgia';
  ctx.fillText('Begin the Night Round', 640, 540);
  
  // Controls hint
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '14px Georgia';
  ctx.fillText('Click or 1-5 to play cards  |  Space/Enter to end turn  |  Esc for title  |  R to restart', 640, 720);
}

function drawMothCrest(ctx) {
  // Draw envelope
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.roundRect(-50, -30, 100, 60, 8);
  ctx.fill();
  
  // Draw moth wings
  ctx.fillStyle = PALETTE.crimson;
  ctx.beginPath();
  ctx.ellipse(-30, -10, 25, 15, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(30, -10, 25, 15, 0.5, 0, Math.PI * 2);
  ctx.fill();
  
  // Moth body
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.ellipse(0, 0, 8, 20, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawTableScreen() {
  const state = getState();
  
  // Background
  ctx.fillStyle = PALETTE.midnightDeep;
  ctx.fillRect(0, 0, 1280, 800);
  
  // Desk surface
  ctx.fillStyle = PALETTE.desk;
  ctx.fillRect(50, 50, 1180, 700);
  
  // Lamp glow
  const gradient = ctx.createRadialGradient(1200, 100, 0, 1200, 100, 300);
  gradient.addColorStop(0, 'rgba(255, 184, 64, 0.3)');
  gradient.addColorStop(1, 'rgba(255, 184, 64, 0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(900, 0, 380, 400);
  
  // Rival info
  const rival = RIVALS[currentRivalIndex];
  ctx.fillStyle = rival.color;
  ctx.font = 'bold 28px Georgia';
  ctx.textAlign = 'left';
  ctx.fillText(rival.name, 60, 60);
  ctx.fillText(`${rival.title}`, 60, 90);
  
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 48px Georgia';
  ctx.fillText(`${state.rivalSeals} 🛡`, 60, 150);
  
  // Rival hand (card backs)
  drawCardBacks(ctx, 640, 180, 5, true);
  
  // Rival dispatch line
  drawDispatchLine(ctx, state.rivalDispatchLine, 640, 250, true);
  
  // Center turn banner
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 24px Georgia';
  ctx.textAlign = 'center';
  ctx.fillText(`Turn ${state.turn + 1}`, 640, 360);
  
  // Player dispatch line
  drawDispatchLine(ctx, state.dispatchLine, 640, 450, false);
  
  // Player info
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 48px Georgia';
  ctx.fillText(`${state.playerSeals} 🛡`, 60, 730);
  
  // Wax indicator
  ctx.fillStyle = PALETTE.gold;
  ctx.font = '24px Georgia';
  ctx.fillText('Wax: ', 640 - 100, 680);
  for (let i = 0; i < state.wax; i++) {
    ctx.beginPath();
    ctx.arc(720 + i * 25, 670, 10, 0, Math.PI * 2);
    ctx.fillStyle = PALETTE.gold;
    ctx.fill();
  }
  
  // Player hand
  drawHand(ctx, state.hand, false);
  
  // End Turn button
  const canEndTurn = state.dispatchLine.length > 0;
  ctx.fillStyle = canEndTurn ? PALETTE.gold : PALETTE.muted;
  ctx.fillRect(640 - 100, LAYOUT.endTurnBtnY, 200, 50);
  ctx.fillStyle = PALETTE.midnight;
  ctx.font = 'bold 20px Georgia';
  ctx.textAlign = 'center';
  ctx.fillText('Send the Round', 640, LAYOUT.endTurnBtnY + 35);
  
  // Deck/Discard counts
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = '16px Georgia';
  ctx.textAlign = 'right';
  ctx.fillText(`Deck: ${state.deck.length}  |  Discard: ${state.discard.length}`, 1230, 780);
}

function drawCardBacks(ctx, centerX, y, count, isRival) {
  const totalWidth = (count - 1) * CARD.fanOverlap + CARD.width;
  const startX = centerX - totalWidth / 2;
  
  for (let i = 0; i < count; i++) {
    const x = startX + i * CARD.fanOverlap;
    // Draw card back
    ctx.fillStyle = isRival ? PALETTE.violet : PALETTE.gold;
    ctx.fillRect(x, y, CARD.width, CARD.height);
    ctx.strokeStyle = PALETTE.textDim;
    ctx.strokeRect(x, y, CARD.width, CARD.height);
    
    // Rival guild emblem
    ctx.fillStyle = isRival ? PALETTE.teal : PALETTE.crimson;
    ctx.font = '24px Georgia';
    ctx.textAlign = 'center';
    ctx.fillText(isRival ? '◆' : '●', x + CARD.width / 2, y + CARD.height / 2 + 8);
  }
}

function drawDispatchLine(ctx, line, centerX, y, isRival) {
  const totalWidth = (line.length - 1) * 150;
  const startX = centerX - totalWidth / 2;
  
  line.forEach((card, i) => {
    const x = startX + i * 150;
    drawCard(ctx, card, x, y, 1, isRival);
  });
}

function drawHand(ctx, hand, isRival) {
  const y = isRival ? 180 : LAYOUT.playerHandY;
  const totalWidth = (hand.length - 1) * CARD.fanOverlap + CARD.width;
  const startX = 640 - totalWidth / 2;
  
  hand.forEach((card, i) => {
    const x = startX + i * CARD.fanOverlap;
    const isHover = i === hoverCardIndex && !isRival;
    drawCard(ctx, card, x, isHover ? y - 20 : y, 1, isRival, isHover);
  });
}

function drawCard(ctx, card, x, y, scale = 1, isRival = false, isHover = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  
  // Card background
  const suitColor = card.suit === 'WAX' ? PALETTE.crimson :
                    card.suit === 'INK' ? PALETTE.textDim :
                    card.suit === 'KEY' ? PALETTE.gold :
                    PALETTE.green;
  
  ctx.fillStyle = PALETTE.parchment;
  ctx.fillRect(0, 0, CARD.width, CARD.height);
  ctx.strokeStyle = suitColor;
  ctx.lineWidth = 3;
  ctx.strokeRect(2, 2, CARD.width - 4, CARD.height - 4);
  
  // Suit emblem
  ctx.fillStyle = suitColor;
  ctx.font = `${CARD.suitSize}px Georgia`;
  ctx.textAlign = 'center';
  ctx.fillText(getSuitSymbol(card.suit), CARD.width / 2, 40);
  
  // Card name
  ctx.fillStyle = PALETTE.midnight;
  ctx.font = `${CARD.nameSize}px Georgia`;
  ctx.fillText(card.name, CARD.width / 2, 70);
  
  // Cost (top-left)
  ctx.fillStyle = PALETTE.gold;
  ctx.font = `bold ${CARD.costSize}px Georgia`;
  ctx.textAlign = 'left';
  ctx.fillText(card.cost, 15, 45);
  
  // Power (bottom-right)
  ctx.fillStyle = suitColor;
  ctx.font = `bold ${CARD.powerSize}px Georgia`;
  ctx.textAlign = 'right';
  ctx.fillText(card.power, CARD.width - 15, CARD.height - 15);
  
  // Rule text
  ctx.fillStyle = PALETTE.textDim;
  ctx.font = `${CARD.ruleSize}px Georgia`;
  ctx.textAlign = 'center';
  wrapText(ctx, card.rule || CARD_DEFS[card.id]?.rule || '', CARD.width / 2, CARD.height - 50, CARD.width - 20, 18);
  
  // Hover effect
  if (isHover) {
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 4;
    ctx.strokeRect(0, 0, CARD.width, CARD.height);
  }
  
  ctx.restore();
}

function getSuitSymbol(suit) {
  switch (suit) {
    case 'WAX': return '●';
    case 'INK': return '◆';
    case 'KEY': return '♦';
    case 'THORN': return '✦';
    default: return '?';
  }
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  for (const word of words) {
    const testLine = line + word + ' ';
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && line !== '') {
      ctx.fillText(line, x, y);
      line = word + ' ';
      y += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line, x, y);
}

export function drawWinScreen() {
  const state = getState();
  const rival = RIVALS[currentRivalIndex];
  
  ctx.fillStyle = PALETTE.midnightDeep;
  ctx.fillRect(0, 0, 1280, 800);
  
  // Gold rays
  ctx.save();
  ctx.translate(640, 300);
  for (let i = 0; i < 12; i++) {
    ctx.rotate(Math.PI / 6);
    const grad = ctx.createLinearGradient(0, 0, 400, 0);
    grad.addColorStop(0, 'rgba(212, 168, 40, 0.3)');
    grad.addColorStop(1, 'rgba(212, 168, 40, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(400, -50);
    ctx.lineTo(400, 50);
    ctx.fill();
  }
  ctx.restore();
  
  // Moth crest
  ctx.save();
  ctx.translate(640, 250);
  drawMothCrest(ctx);
  ctx.restore();
  
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 48px Georgia';
  ctx.textAlign = 'center';
  ctx.fillText('THE LAST POST IS YOURS', 640, 420);
  
  ctx.fillStyle = PALETTE.text;
  ctx.font = '24px Georgia';
  ctx.fillText(`${rival.name} has been defeated`, 640, 470);
  
  // Next Rival button
  const hasNext = currentRivalIndex + 1 < RIVALS.length;
  ctx.fillStyle = hasNext ? PALETTE.gold : PALETTE.muted;
  ctx.fillRect(640 - 150, 550, 300, 60);
  ctx.fillStyle = PALETTE.midnight;
  ctx.font = 'bold 24px Georgia';
  ctx.fillText(hasNext ? 'Next Rival' : 'Return to Title', 640, 590);
}

export function drawLossScreen() {
  ctx.fillStyle = 'rgba(10, 14, 26, 0.9)';
  ctx.fillRect(0, 0, 1280, 800);
  
  // Dimmed table in background
  drawTableScreen();
  
  // Overlay
  ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
  ctx.fillRect(0, 0, 1280, 800);
  
  ctx.fillStyle = PALETTE.crimson;
  ctx.font = 'bold 48px Georgia';
  ctx.textAlign = 'center';
  ctx.fillText('THE NIGHT POST CLOSES', 640, 350);
  
  ctx.fillStyle = PALETTE.text;
  ctx.font = '24px Georgia';
  ctx.fillText('Your seals have been broken by the Sable Postmaster', 640, 400);
  
  // Try Again button
  ctx.fillStyle = PALETTE.gold;
  ctx.fillRect(640 - 150, 500, 300, 60);
  ctx.fillStyle = PALETTE.midnight;
  ctx.font = 'bold 24px Georgia';
  ctx.fillText('Try Again', 640, 540);
  
  // Return to Title button
  ctx.fillStyle = PALETTE.muted;
  ctx.fillRect(640 - 150, 580, 300, 60);
  ctx.fillStyle = PALETTE.midnight;
  ctx.fillText('Return to Title', 640, 620);
}

export function draw() {
  // Smooth screen transition
  if (screenTransition > 0) {
    screenTransition = Math.max(0, screenTransition - 0.02);
  }
  
  switch (currentScreen) {
    case SCREENS.TITLE:
      drawTitleScreen();
      break;
    case SCREENS.TABLE:
      drawTableScreen();
      break;
    case SCREENS.WIN:
      drawWinScreen();
      break;
    case SCREENS.LOSS:
      drawLossScreen();
      break;
  }
}