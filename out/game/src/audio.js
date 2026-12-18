// VESPER & SABLE - WebAudio Sound Effects
let audioContext = null;
let initialized = false;

export function initAudio() {
  if (initialized) return;
  audioContext = new (window.AudioContext || window.webkitAudioContext)();
  initialized = true;
}

function playTone(frequency, duration, type = 'sine', volume = 0.3) {
  if (!audioContext) return;
  
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  
  oscillator.frequency.value = frequency;
  oscillator.type = type;
  
  gainNode.gain.setValueAtTime(volume, audioContext.currentTime);
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
  
  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + duration);
}

export function playDeal() {
  playTone(440, 0.1, 'sine', 0.2);
  setTimeout(() => playTone(550, 0.1, 'sine', 0.2), 50);
}

export function playCardPlay() {
  playTone(330, 0.15, 'triangle', 0.3);
}

export function playHit() {
  playTone(220, 0.2, 'square', 0.4);
}

export function playWin() {
  const notes = [523, 659, 784, 1047];
  notes.forEach((freq, i) => {
    setTimeout(() => playTone(freq, 0.3, 'sine', 0.3), i * 150);
  });
}

export function playLoss() {
  playTone(200, 0.5, 'sawtooth', 0.4);
  setTimeout(() => playTone(150, 0.5, 'sawtooth', 0.4), 200);
}

export function playCombo() {
  playTone(880, 0.2, 'sine', 0.4);
  setTimeout(() => playTone(660, 0.2, 'sine', 0.4), 100);
}

export function playShuffle() {
  for (let i = 0; i < 5; i++) {
    setTimeout(() => playTone(200 + i * 50, 0.05, 'noise', 0.15), i * 30);
  }
}