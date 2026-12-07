// Audio feedback & Arabic speech synthesis utilities

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playTone(kind: 'tap' | 'correct' | 'wrong' | 'complete', muted: boolean): void {
  if (muted) return;
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;
  const playNote = (freq: number, startOffset: number, duration: number, type: OscillatorType, gainVal: number) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now + startOffset);
    gain.gain.setValueAtTime(0.0001, now + startOffset);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + startOffset + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + startOffset);
    osc.stop(now + startOffset + duration + 0.02);
  };

  if (kind === 'tap') {
    playNote(520, 0, 0.055, 'sine', 0.06);
  } else if (kind === 'correct') {
    playNote(587.33, 0, 0.12, 'triangle', 0.14);
    playNote(880, 0.09, 0.22, 'triangle', 0.16);
  } else if (kind === 'wrong') {
    playNote(220, 0, 0.14, 'sawtooth', 0.08);
    playNote(174.61, 0.11, 0.24, 'sawtooth', 0.08);
  } else if (kind === 'complete') {
    playNote(523.25, 0, 0.12, 'triangle', 0.14);
    playNote(659.25, 0.1, 0.12, 'triangle', 0.14);
    playNote(783.99, 0.2, 0.14, 'triangle', 0.15);
    playNote(1046.5, 0.32, 0.36, 'triangle', 0.18);
  }
}

export function speakArabic(text: string, muted: boolean, rate = 0.85): void {
  if (muted || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'ar-SA';
    utter.rate = rate;
    const voices = window.speechSynthesis.getVoices();
    const arabicVoice = voices.find((v) => v.lang.toLowerCase().startsWith('ar'));
    if (arabicVoice) {
      utter.voice = arabicVoice;
    }
    window.speechSynthesis.speak(utter);
  } catch {
    // Ignore speech synthesis errors in restricted environments
  }
}
