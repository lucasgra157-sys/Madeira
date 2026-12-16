import { ArrayBufferTarget, Muxer } from 'mp4-muxer';
import { synthesizeOfflinePcm } from './audio';
import { LatheSimulation, RenderOptions, VideoAspect } from './engine';

export interface ExportSettings {
  aspect: VideoAspect;
  resolution: '720p' | '1080p';
  fps: 30 | 60;
  speed: 1 | 1.5 | 2;
  includeAudio: boolean;
  renderOptions: RenderOptions;
}

export interface ExportResult {
  blob: Blob;
  url: string;
  filename: string;
  mimeType: string;
  durationSec: number;
  width: number;
  height: number;
  usedFallbackWebm: boolean;
}

function getDimensions(aspect: VideoAspect, resolution: '720p' | '1080p'): { width: number; height: number } {
  if (aspect === '9:16') {
    return resolution === '1080p' ? { width: 1080, height: 1920 } : { width: 720, height: 1280 };
  }
  return resolution === '1080p' ? { width: 1920, height: 1080 } : { width: 1280, height: 720 };
}

async function pickSupportedVideoCodec(width: number, height: number, fps: number): Promise<string | null> {
  if (typeof VideoEncoder === 'undefined') return null;
  const candidates = ['avc1.4d002a', 'avc1.42001f', 'avc1.42E01E', 'avc1.640028'];
  for (const codec of candidates) {
    try {
      const res = await VideoEncoder.isConfigSupported({
        codec,
        width,
        height,
        bitrate: width >= 1080 ? 6_000_000 : 3_500_000,
        framerate: fps,
      });
      if (res.supported) return codec;
    } catch {
      // try next
    }
  }
  return null;
}

async function isAacSupported(sampleRate: number): Promise<boolean> {
  if (typeof AudioEncoder === 'undefined') return false;
  try {
    const res = await AudioEncoder.isConfigSupported({
      codec: 'mp4a.40.2',
      sampleRate,
      numberOfChannels: 1,
      bitrate: 96_000,
    });
    return Boolean(res.supported);
  } catch {
    return false;
  }
}

export async function exportLatheMp4(
  settings: ExportSettings,
  onProgress: (pct: number, stageLabel: string) => void,
  signal?: AbortSignal
): Promise<ExportResult> {
  const { width, height } = getDimensions(settings.aspect, settings.resolution);
  const fps = settings.fps;
  const dtFrame = (1 / fps) * settings.speed;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  const slug = settings.renderOptions.model.id;
  const aspectTag = settings.aspect === '9:16' ? 'shorts' : 'youtube';

  const videoCodec = await pickSupportedVideoCodec(width, height, fps);

  if (videoCodec) {
    // High-speed deterministic offline WebCodecs MP4 render
    const sim = new LatheSimulation(settings.renderOptions.model, settings.renderOptions.outerTexture);

    // Pre-pass: estimate or run exact frame count? Let's step simulation frame-by-frame up to carve + 2.8s hold
    // To encode audio cleanly alongside video, we can pre-simulate carving activity first (fast, ~15ms!), then render frames!
    onProgress(4, 'Preparando sequência de animação...');
    const activityLog: number[] = [];
    let doneFrame: number | null = null;
    const maxFrames = fps * 35;

    for (let f = 0; f < maxFrames; f++) {
      const res = sim.step(dtFrame, false);
      activityLog.push(res.carvedAmount);
      if (sim.done && doneFrame === null) {
        doneFrame = f;
      }
      if (sim.done && f - (doneFrame ?? f) >= Math.round(fps * 2.8)) {
        break;
      }
    }

    const totalFrames = activityLog.length;
    const totalDurationSec = totalFrames / fps;
    const doneTimeSec = doneFrame !== null ? doneFrame / fps : null;

    const sampleRate = 44100;
    const encodeAudio = settings.includeAudio && (await isAacSupported(sampleRate));

    const target = new ArrayBufferTarget();
    const muxer = new Muxer({
      target,
      video: {
        codec: 'avc',
        width,
        height,
      },
      ...(encodeAudio
        ? {
            audio: {
              codec: 'aac',
              numberOfChannels: 1,
              sampleRate,
            },
          }
        : {}),
      fastStart: 'in-memory',
    });

    let encoderError: Error | null = null;
    const videoEncoder = new VideoEncoder({
      output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
      error: (err) => {
        encoderError = err instanceof Error ? err : new Error(String(err));
      },
    });

    videoEncoder.configure({
      codec: videoCodec,
      width,
      height,
      bitrate: width >= 1080 ? 6_000_000 : 3_500_000,
      framerate: fps,
      latencyMode: 'quality',
    });

    let audioEncoder: AudioEncoder | null = null;
    if (encodeAudio) {
      audioEncoder = new AudioEncoder({
        output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
        error: (err) => {
          encoderError = err instanceof Error ? err : new Error(String(err));
        },
      });
      audioEncoder.configure({
        codec: 'mp4a.40.2',
        sampleRate,
        numberOfChannels: 1,
        bitrate: 96_000,
      });

      onProgress(8, 'Gerando áudio infantil suave...');
      const pcm = synthesizeOfflinePcm(sampleRate, totalDurationSec, activityLog, fps, doneTimeSec);
      const chunkSamples = 4096;
      for (let offset = 0; offset < pcm.length; offset += chunkSamples) {
        if (signal?.aborted) throw new DOMException('Export cancelled', 'AbortError');
        const slice = pcm.subarray(offset, Math.min(pcm.length, offset + chunkSamples));
        const audioData = new AudioData({
          format: 'f32',
          sampleRate,
          numberOfFrames: slice.length,
          numberOfChannels: 1,
          timestamp: Math.round((offset / sampleRate) * 1_000_000),
          data: slice,
        });
        audioEncoder.encode(audioData);
        audioData.close();
      }
    }

    // Reset simulation and render frames deterministically
    sim.reset();
    const frameDurationUs = Math.round(1_000_000 / fps);

    for (let f = 0; f < totalFrames; f++) {
      if (signal?.aborted) {
        videoEncoder.close();
        audioEncoder?.close();
        throw new DOMException('Export cancelled', 'AbortError');
      }
      if (encoderError) throw encoderError;

      sim.step(dtFrame, false);
      sim.render(ctx, width, height, settings.renderOptions);

      const videoFrame = new VideoFrame(canvas, {
        timestamp: f * frameDurationUs,
        duration: frameDurationUs,
      });

      const isKeyFrame = f % (fps * 2) === 0;
      videoEncoder.encode(videoFrame, { keyFrame: isKeyFrame });
      videoFrame.close();

      // Throttle queue slightly to avoid memory spikes on 1080p
      if (videoEncoder.encodeQueueSize > 8 || f % 6 === 0) {
        const pct = 10 + Math.round(((f + 1) / totalFrames) * 84);
        onProgress(pct, `Codificando MP4 (${f + 1}/${totalFrames} quadros)...`);
        await new Promise((r) => setTimeout(r, 0));
      }
    }

    onProgress(96, 'Finalizando arquivo MP4...');
    await videoEncoder.flush();
    videoEncoder.close();

    if (audioEncoder) {
      await audioEncoder.flush();
      audioEncoder.close();
    }

    muxer.finalize();
    const blob = new Blob([target.buffer], { type: 'video/mp4' });
    const url = URL.createObjectURL(blob);
    onProgress(100, 'Vídeo MP4 pronto!');

    return {
      blob,
      url,
      filename: `torno-kids-${slug}-${aspectTag}-${settings.resolution}.mp4`,
      mimeType: 'video/mp4',
      durationSec: totalDurationSec,
      width,
      height,
      usedFallbackWebm: false,
    };
  }

  // Fallback path: MediaRecorder (real-time capture)
  const mimeCandidates = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'];
  const supportedMime = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || 'video/webm';
  const isMp4 = supportedMime.includes('mp4');

  const sim = new LatheSimulation(settings.renderOptions.model, settings.renderOptions.outerTexture);
  const stream = canvas.captureStream(fps);
  const recorder = new MediaRecorder(stream, {
    mimeType: supportedMime,
    videoBitsPerSecond: 4_500_000,
  });

  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };

  const stopped = new Promise<void>((resolve) => {
    recorder.onstop = () => resolve();
  });

  recorder.start(250);
  let lastTs = performance.now();
  let holdElapsed = 0;

  while (true) {
    if (signal?.aborted) {
      recorder.stop();
      throw new DOMException('Export cancelled', 'AbortError');
    }
    const now = performance.now();
    const dt = Math.min(0.05, (now - lastTs) / 1000) || 1 / fps;
    lastTs = now;

    sim.step(dt * settings.speed, false);
    sim.render(ctx, width, height, settings.renderOptions);

    if (sim.done) {
      holdElapsed += dt;
      onProgress(92, 'Finalizando gravação...');
      if (holdElapsed >= 2.8) break;
    } else {
      onProgress(Math.min(89, Math.round(sim.prog * 89)), 'Gravando vídeo...');
    }

    await new Promise((r) => requestAnimationFrame(r));
  }

  recorder.stop();
  await stopped;

  const blob = new Blob(chunks, { type: supportedMime });
  const url = URL.createObjectURL(blob);
  onProgress(100, 'Vídeo pronto!');

  return {
    blob,
    url,
    filename: `torno-kids-${slug}-${aspectTag}.${isMp4 ? 'mp4' : 'webm'}`,
    mimeType: supportedMime,
    durationSec: sim.t / settings.speed,
    width,
    height,
    usedFallbackWebm: !isMp4,
  };
}
