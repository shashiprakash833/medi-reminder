// Web Audio API Sound Synthesizer for Medicine Reminders

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export type SoundType = 'gentle' | 'chime' | 'pulse' | 'alert' | 'success';

export function playReminderSound(type: SoundType = 'gentle', volumePercent = 80) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const masterGain = ctx.createGain();
    const volume = Math.max(0, Math.min(1, volumePercent / 100));
    masterGain.gain.setValueAtTime(volume * 0.3, ctx.currentTime);
    masterGain.connect(ctx.destination);

    const now = ctx.currentTime;

    if (type === 'alert') {
      // High-priority urgent medical alert sound (double rapid high pitch chime: C6 -> E6 -> G6 -> C7 twice)
      [0, 0.28].forEach((burstOffset) => {
        const frequencies = [1046.50, 1318.51, 1567.98, 2093.00];
        frequencies.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'square'; // sharp alert timbre
          osc.frequency.setValueAtTime(freq, now + burstOffset + i * 0.05);

          gain.gain.setValueAtTime(0, now + burstOffset + i * 0.05);
          gain.gain.linearRampToValueAtTime(0.35, now + burstOffset + i * 0.05 + 0.015);
          gain.gain.exponentialRampToValueAtTime(0.001, now + burstOffset + i * 0.05 + 0.12);

          osc.connect(gain);
          gain.connect(masterGain);

          osc.start(now + burstOffset + i * 0.05);
          osc.stop(now + burstOffset + i * 0.05 + 0.12);
        });
      });
    } else if (type === 'gentle') {
      // Gentle dual-tone healthcare chime (E5 -> B5 -> E6)
      const frequencies = [659.25, 987.77, 1318.51];
      frequencies.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.15);
        
        gain.gain.setValueAtTime(0, now + i * 0.15);
        gain.gain.linearRampToValueAtTime(0.4, now + i * 0.15 + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.15 + 0.6);

        osc.connect(gain);
        gain.connect(masterGain);

        osc.start(now + i * 0.15);
        osc.stop(now + i * 0.15 + 0.6);
      });
    } else if (type === 'chime') {
      // Bright hospital chime (C5, G5, C6 chord)
      [523.25, 783.99, 1046.50].forEach((freq) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.3, now + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);

        osc.connect(gain);
        gain.connect(masterGain);

        osc.start(now);
        osc.stop(now + 0.9);
      });
    } else if (type === 'pulse') {
      // Pulsing attention tone
      [0, 0.25, 0.5].forEach((offset) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, now + offset);

        gain.gain.setValueAtTime(0, now + offset);
        gain.gain.linearRampToValueAtTime(0.3, now + offset + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.18);

        osc.connect(gain);
        gain.connect(masterGain);

        osc.start(now + offset);
        osc.stop(now + offset + 0.2);
      });
    } else if (type === 'success') {
      // Upbeat task completed chime (C5 -> E5 -> G5 -> C6)
      const freqs = [523.25, 659.25, 783.99, 1046.50];
      freqs.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.08);

        gain.gain.setValueAtTime(0, now + i * 0.08);
        gain.gain.linearRampToValueAtTime(0.35, now + i * 0.08 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.4);

        osc.connect(gain);
        gain.connect(masterGain);

        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.4);
      });
    }
  } catch (err) {
    console.warn('Audio play failed:', err);
  }
}

export function playUrgentAlertSound(volumePercent = 90) {
  playReminderSound('alert', volumePercent);
}
