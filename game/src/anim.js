// VESPER & SABLE - Animation Helpers
export function dealAnimation(ctx, card, targetX, targetY, duration = 0.15) {
  return new Promise(resolve => {
    const startTime = performance.now();
    const startX = card.x || 0;
    const startY = card.y || 0;
    
    function animate() {
      const now = performance.now();
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / (duration * 1000), 1);
      
      // Easing: ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      
      ctx.clearRect(0, 0, 1280, 800);
      drawCard(ctx, card, startX + (targetX - startX) * eased, startY + (targetY - startY) * eased, 1);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        resolve();
      }
    }
    animate();
  });
}

export function flipAnimation(ctx, card, callback) {
  let rotation = 0;
  const start = performance.now();
  
  function animate() {
    const now = performance.now();
    const elapsed = now - start;
    rotation = Math.min(elapsed / (200), 1); // 200ms flip
    
    ctx.save();
    ctx.translate(card.x, card.y);
    ctx.rotate(Math.PI * rotation);
    ctx.translate(-card.x, -card.y);
    drawCard(ctx, card, card.x, card.y, 1);
    ctx.restore();
    
    if (rotation < 1) {
      requestAnimationFrame(animate);
    } else {
      callback();
    }
  }
  animate();
}

export function popAnimation(x, y, duration = 0.5) {
  return new Promise(resolve => {
    const start = performance.now();
    const maxScale = 1.5;
    
    function animate() {
      const now = performance.now();
      const elapsed = now - start;
      const progress = Math.min(elapsed / (duration * 1000), 1);
      
      // Scale grows then shrinks, opacity fades
      const scale = 1 + maxScale * Math.sin(progress * Math.PI);
      const opacity = 1 - progress;
      
      // Draw popup effect
      ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
      ctx.font = `bold ${40 * scale}px Georgia`;
      ctx.fillText('+', x, y);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        resolve();
      }
    }
    animate();
  });
}

export function shakeAnimation(targetEl, duration = 0.4, amplitude = 5) {
  let passed = 0;
  const start = performance.now();
  
  function animate() {
    const now = performance.now();
    passed = now - start;
    const angle = (passed / 50) % 2 * 10 - 5;
    targetEl.style.transform = `translate(${angle}px, 0)`;
    
    if (passed < duration * 1000) {
      requestAnimationFrame(animate);
    } else {
      targetEl.style.transform = '';
    }
  }
  animate();
}