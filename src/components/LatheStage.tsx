import { Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { LiveLatheAudio } from '../lathe/audio';
import { LatheSimulation, RenderOptions } from '../lathe/engine';

interface LatheStageProps {
  renderOptions: RenderOptions;
  speed: 1 | 1.5 | 2;
  onSpeedChange: (s: 1 | 1.5 | 2) => void;
  restartNonce: number;
  onRestart: () => void;
}

export function LatheStage({
  renderOptions,
  speed,
  onSpeedChange,
  restartNonce,
  onRestart,
}: LatheStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const simRef = useRef<LatheSimulation | null>(null);
  const audioRef = useRef<LiveLatheAudio | null>(null);
  const optsRef = useRef<RenderOptions>(renderOptions);
  const speedRef = useRef<number>(speed);

  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const [soundOn, setSoundOn] = useState(false);
  const [hudState, setHudState] = useState({ pct: 0, elapsed: 0, done: false });

  optsRef.current = renderOptions;
  speedRef.current = speed;
  pausedRef.current = paused;

  // Initialize simulation and audio once
  useEffect(() => {
    simRef.current = new LatheSimulation(renderOptions.model, renderOptions.outerTexture);
    audioRef.current = new LiveLatheAudio();

    return () => {
      audioRef.current?.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update model when changed
  useEffect(() => {
    if (simRef.current) {
      simRef.current.setModel(renderOptions.model);
      setHudState({ pct: 0, elapsed: 0, done: false });
    }
  }, [renderOptions.model]);

  // Update outer texture when changed
  useEffect(() => {
    simRef.current?.setOuterTexture(renderOptions.outerTexture);
  }, [renderOptions.outerTexture]);

  // Handle external restart trigger
  useEffect(() => {
    if (restartNonce > 0 && simRef.current) {
      simRef.current.reset();
      setPaused(false);
      setHudState({ pct: 0, elapsed: 0, done: false });
    }
  }, [restartNonce]);

  // Toggle sound
  useEffect(() => {
    audioRef.current?.setEnabled(soundOn);
  }, [soundOn]);

  // Main animation loop + crisp canvas sizing
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextW = Math.max(1, Math.round(rect.width * dpr));
      const nextH = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== nextW || canvas.height !== nextH) {
        canvas.width = nextW;
        canvas.height = nextH;
      }
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    let rafId = 0;
    let lastTs = performance.now();
    let lastHudUpdate = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000 || 0.016);
      lastTs = now;

      const sim = simRef.current;
      if (sim) {
        if (!pausedRef.current) {
          const { justFinished, carvedAmount } = sim.step(dt * speedRef.current, true);
          audioRef.current?.updateCarving(sim.done ? 0 : carvedAmount);
          if (justFinished) {
            audioRef.current?.playFinishChime();
          }
        } else {
          audioRef.current?.updateCarving(0);
        }

        const logicalW = optsRef.current.aspect === '16:9' ? 854 : 480;
        const logicalH = optsRef.current.aspect === '16:9' ? 480 : 854;
        const scaleX = canvas.width / logicalW;
        const scaleY = canvas.height / logicalH;
        ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0);
        sim.render(ctx, logicalW, logicalH, optsRef.current);

        if (now - lastHudUpdate > 100) {
          lastHudUpdate = now;
          setHudState({
            pct: Math.round(sim.prog * 100),
            elapsed: sim.t / speedRef.current,
            done: sim.done,
          });
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [renderOptions.aspect]);

  const isPortrait = renderOptions.aspect === '9:16';

  return (
    <div className="flex flex-col items-center w-full">
      {/* Studio Video Viewport */}
      <div className="w-full flex items-center justify-center bg-[#F4EFE4] rounded-2xl border border-[#E5DEC9] p-4 sm:p-6">
        <div
          className={`relative overflow-hidden rounded-xl border border-[#D8CEB8] shadow-sm bg-white transition-all duration-200 ${
            isPortrait
              ? 'w-full max-w-[330px] aspect-[9/16]'
              : 'w-full max-w-[740px] aspect-[16/9]'
          }`}
        >
          <canvas
            ref={canvasRef}
            className="w-full h-full block"
            aria-label={`Pré-visualização da animação infantil: ${renderOptions.model.name}`}
          />
        </div>
      </div>

      {/* Studio Playback & Transport Bar */}
      <div className="w-full mt-3 flex flex-wrap items-center justify-between gap-3 px-1">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-[#E2DAC8] text-slate-800 text-sm font-semibold hover:bg-[#FAF6EC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {paused ? <Play className="w-4 h-4 text-sky-600" /> : <Pause className="w-4 h-4 text-sky-600" />}
            {paused ? 'Continuar' : 'Pausar'}
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-[#E2DAC8] text-slate-700 text-sm font-semibold hover:bg-[#FAF6EC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-amber-600" />
            Recomeçar
          </button>

          <button
            type="button"
            onClick={() => setSoundOn((s) => !s)}
            aria-pressed={soundOn}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              soundOn
                ? 'bg-sky-50 border-sky-300 text-sky-800'
                : 'bg-white border-[#E2DAC8] text-slate-600 hover:bg-[#FAF6EC]'
            }`}
          >
            {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            {soundOn ? 'Som ativo' : 'Sem som'}
          </button>
        </div>

        <div className="flex items-center gap-4">
          {/* Speed Segmented Control */}
          <div className="inline-flex items-center p-1 rounded-lg bg-[#EFE8D8] border border-[#E2DAC8]">
            {([1, 1.5, 2] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onSpeedChange(s)}
                aria-pressed={speed === s}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold font-mono-tabular transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  speed === s
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {s}×
              </button>
            ))}
          </div>

          {/* Clean unboxed tabular progress readout */}
          <div className="text-xs text-slate-600 font-mono-tabular whitespace-nowrap">
            <span>{hudState.done ? 'Finalizado' : `${hudState.pct}%`}</span>
            <span className="mx-1.5 text-slate-400" aria-hidden="true">·</span>
            <span>{hudState.elapsed.toFixed(1)}s</span>
          </div>
        </div>
      </div>
    </div>
  );
}
