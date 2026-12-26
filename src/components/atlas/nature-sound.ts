"use client";

export interface NatureSoundHandle {
  setMuted: (muted: boolean) => void;
  stop: () => void;
}

/**
 * Generates a gentle, cinematic Earth & Nature soundscape using the Web Audio API:
 * - Soft ocean waves / wind breeze (LFO-modulated filtered noise)
 * - Warm ambient Earth chord pad
 * - Occasional distant songbird chirps
 */
export function startNatureSoundscape(): NatureSoundHandle | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;

  let ctx: AudioContext;
  try {
    ctx = new AudioCtx();
    if (ctx.state === "suspended") {
      void ctx.resume();
    }
  } catch {
    return null;
  }

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, ctx.currentTime);
  master.gain.exponentialRampToValueAtTime(0.35, ctx.currentTime + 1.1);
  master.connect(ctx.destination);

  // 1. Soft Ocean Waves / Wind Breeze (brown-ish filtered noise + slow wave LFO)
  const bufferSize = ctx.sampleRate * 4;
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  let lastOut = 0;
  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1;
    lastOut = (lastOut + 0.025 * white) / 1.025;
    data[i] = lastOut * 3.2;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuffer;
  noise.loop = true;

  const waveFilter = ctx.createBiquadFilter();
  waveFilter.type = "lowpass";
  waveFilter.frequency.setValueAtTime(340, ctx.currentTime);

  const waveLfo = ctx.createOscillator();
  waveLfo.type = "sine";
  waveLfo.frequency.setValueAtTime(0.16, ctx.currentTime); // slow rolling wave
  const waveLfoGain = ctx.createGain();
  waveLfoGain.gain.setValueAtTime(190, ctx.currentTime);
  waveLfo.connect(waveLfoGain);
  waveLfoGain.connect(waveFilter.frequency);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.45, ctx.currentTime);

  noise.connect(waveFilter);
  waveFilter.connect(noiseGain);
  noiseGain.connect(master);

  noise.start();
  waveLfo.start();

  // 2. Warm Ambient Earth Pad (C3, G3, E4)
  const padOscs: OscillatorNode[] = [];
  const freqs = [130.81, 196.0, 329.63];
  for (const f of freqs) {
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(f, ctx.currentTime);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.055, ctx.currentTime);
    osc.connect(g);
    g.connect(master);
    osc.start();
    padOscs.push(osc);
  }

  // 3. Occasional Gentle Distant Bird Chirps
  let stopped = false;
  let birdTimer: ReturnType<typeof setTimeout> | null = null;

  const scheduleBird = () => {
    if (stopped) return;
    birdTimer = setTimeout(() => {
      if (stopped || ctx.state === "closed") return;
      const now = ctx.currentTime;
      const base = 1850 + Math.random() * 900;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * 1.32, now + 0.08);
      osc.frequency.exponentialRampToValueAtTime(base * 0.92, now + 0.19);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.04, now + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
      osc.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + 0.24);
      scheduleBird();
    }, 1700 + Math.random() * 2400);
  };
  scheduleBird();

  return {
    setMuted: (muted: boolean) => {
      if (stopped || ctx.state === "closed") return;
      const t = ctx.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setTargetAtTime(muted ? 0.0001 : 0.35, t, 0.08);
    },
    stop: () => {
      if (stopped) return;
      stopped = true;
      if (birdTimer) clearTimeout(birdTimer);
      try {
        const t = ctx.currentTime;
        master.gain.cancelScheduledValues(t);
        master.gain.setTargetAtTime(0.0001, t, 0.15);
        setTimeout(() => {
          try {
            noise.stop();
            waveLfo.stop();
            for (const o of padOscs) o.stop();
            void ctx.close();
          } catch {
            // ignore cleanup errors
          }
        }, 450);
      } catch {
        // ignore
      }
    },
  };
}
