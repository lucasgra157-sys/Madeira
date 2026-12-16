/**
 * Gentle procedural audio engine for kids-channel woodworking preview & MP4 audio track.
 * Produces soft wood-shaving rustle during carving and a cheerful marimba chime on completion.
 */

export class LiveLatheAudio {
  private ctx: AudioContext | null = null;
  private noiseNode: AudioNode | null = null;
  private gainNode: GainNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private enabled = false;

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
    if (!enabled && this.gainNode && this.ctx) {
      this.gainNode.gain.setTargetAtTime(0, this.ctx.currentTime, 0.04);
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      this.ctx = new Ctx();
      // Create looped soft pink-ish noise buffer
      const bufSize = this.ctx.sampleRate * 2;
      const buf = this.ctx.createBuffer(1, bufSize, this.ctx.sampleRate);
      const data = buf.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < bufSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + white * 0.099046;
        b1 = 0.96300 * b1 + white * 0.2965164;
        b2 = 0.57000 * b2 + white * 1.0526913;
        data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.08;
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 950;
      filter.Q.value = 1.4;

      const gain = this.ctx.createGain();
      gain.gain.value = 0;

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      src.start();

      this.noiseNode = src;
      this.filterNode = filter;
      this.gainNode = gain;
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public updateCarving(carvedAmount: number) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.gainNode || !this.filterNode) return;
    const targetGain = carvedAmount > 0.05 ? Math.min(0.18, 0.05 + carvedAmount * 0.008) : 0;
    const targetFreq = 780 + Math.min(900, carvedAmount * 30);
    this.gainNode.gain.setTargetAtTime(targetGain, ctx.currentTime, 0.04);
    this.filterNode.frequency.setTargetAtTime(targetFreq, ctx.currentTime, 0.05);
  }

  public playFinishChime() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (this.gainNode) {
      this.gainNode.gain.setTargetAtTime(0, ctx.currentTime, 0.03);
    }
    // Cheerful C5-E5-G5-C6 marimba notes
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const start = ctx.currentTime + idx * 0.095;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.16, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.42);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.45);
    });
  }

  public dispose() {
    if (this.noiseNode && 'stop' in this.noiseNode) {
      try {
        (this.noiseNode as AudioBufferSourceNode).stop();
      } catch {
        // ignore
      }
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

/**
 * Generates mono Float32 PCM audio for offline MP4 export matching carving activity + completion time.
 */
export function synthesizeOfflinePcm(
  sampleRate: number,
  totalDurationSec: number,
  carveActivityByFrame: number[],
  fps: number,
  doneTimeSec: number | null
): Float32Array<ArrayBuffer> {
  const totalSamples = Math.ceil(sampleRate * totalDurationSec);
  const pcm = new Float32Array(new ArrayBuffer(totalSamples * 4));

  // Soft filtered noise during active carving frames
  let lp = 0;
  let seed = 1337;
  for (let i = 0; i < totalSamples; i++) {
    const t = i / sampleRate;
    const frameIdx = Math.min(carveActivityByFrame.length - 1, Math.floor(t * fps));
    const activity = carveActivityByFrame[frameIdx] || 0;

    seed = (seed * 1664525 + 1013904223) >>> 0;
    const white = (seed / 4294967296) * 2 - 1;
    lp = lp * 0.86 + white * 0.14;

    const carveGain = activity > 0.05 ? Math.min(0.14, 0.03 + activity * 0.006) : 0;
    pcm[i] = lp * carveGain;
  }

  // Cheerful marimba chime at doneTimeSec
  if (doneTimeSec !== null) {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const startSec = doneTimeSec + idx * 0.095;
      const startSample = Math.floor(startSec * sampleRate);
      const lenSamples = Math.floor(0.45 * sampleRate);
      for (let k = 0; k < lenSamples; k++) {
        const sIdx = startSample + k;
        if (sIdx >= totalSamples) break;
        const lt = k / sampleRate;
        const env = Math.min(1, lt / 0.015) * Math.exp(-lt * 7.5);
        pcm[sIdx] += Math.sin(2 * Math.PI * freq * lt) * 0.22 * env;
      }
    });
  }

  // Clamp cleanly
  for (let i = 0; i < totalSamples; i++) {
    if (pcm[i] > 0.95) pcm[i] = 0.95;
    else if (pcm[i] < -0.95) pcm[i] = -0.95;
  }

  return pcm;
}
