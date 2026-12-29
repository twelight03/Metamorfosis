/**
 * Efek suara ringan berbasis Web Audio API (tanpa file audio eksternal, 100% bebas lisensi).
 */

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  frequency: number,
  durationSec: number,
  type: OscillatorType = 'sine',
  gainPeak = 0.08,
  delaySec = 0,
): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  } catch {
    // Abaikan jika browser memblokir autoplay audio sebelum interaksi pengguna.
  }
}

export function playSoftClick(muted: boolean): void {
  if (muted) return;
  playTone(540, 0.06, 'triangle', 0.045);
}

export function playSeedDrop(muted: boolean): void {
  if (muted) return;
  playTone(360, 0.09, 'sine', 0.06, 0);
  playTone(520, 0.11, 'sine', 0.06, 0.08);
}

export function playQuizCorrect(muted: boolean): void {
  if (muted) return;
  playTone(523.25, 0.12, 'triangle', 0.07, 0);
  playTone(659.25, 0.14, 'triangle', 0.07, 0.09);
  playTone(783.99, 0.2, 'triangle', 0.075, 0.18);
}

export function playQuizWrong(muted: boolean): void {
  if (muted) return;
  playTone(290, 0.14, 'sine', 0.06, 0);
  playTone(230, 0.2, 'sine', 0.06, 0.11);
}

export function playQuizComplete(muted: boolean): void {
  if (muted) return;
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, i) => {
    playTone(freq, 0.22, 'triangle', 0.075, i * 0.1);
  });
}
