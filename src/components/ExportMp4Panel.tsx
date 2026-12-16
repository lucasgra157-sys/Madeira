import { AlertCircle, CheckCircle2, Download, Film, Loader2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { RenderOptions } from '../lathe/engine';
import { exportLatheMp4, ExportResult } from '../lathe/mp4Exporter';

interface ExportMp4PanelProps {
  renderOptions: RenderOptions;
  speed: 1 | 1.5 | 2;
  onSpeedChange: (s: 1 | 1.5 | 2) => void;
}

export function ExportMp4Panel({ renderOptions, speed, onSpeedChange }: ExportMp4PanelProps) {
  const [resolution, setResolution] = useState<'720p' | '1080p'>('720p');
  const [fps, setFps] = useState<30 | 60>(30);
  const [includeAudio, setIncludeAudio] = useState(true);

  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [stageLabel, setStageLabel] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [result, setResult] = useState<ExportResult | null>(null);

  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (result?.url) {
        URL.revokeObjectURL(result.url);
      }
    };
  }, [result]);

  const dims =
    renderOptions.aspect === '9:16'
      ? resolution === '1080p'
        ? '1080 × 1920'
        : '720 × 1280'
      : resolution === '1080p'
        ? '1920 × 1080'
        : '1280 × 720';

  const estDuration = (renderOptions.model.carveSeconds / speed + 2.8).toFixed(1);

  const handleStartExport = async () => {
    setErrorMsg(null);
    if (result?.url) {
      URL.revokeObjectURL(result.url);
      setResult(null);
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setExporting(true);
    setProgress(2);
    setStageLabel('Iniciando renderização MP4...');

    try {
      const res = await exportLatheMp4(
        {
          aspect: renderOptions.aspect,
          resolution,
          fps,
          speed,
          includeAudio,
          renderOptions,
        },
        (pct, label) => {
          setProgress(pct);
          setStageLabel(label);
        },
        controller.signal
      );
      setResult(res);
      // Automatically trigger download for convenience
      const a = document.createElement('a');
      a.href = res.url;
      a.download = res.filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setErrorMsg('Exportação cancelada.');
      } else {
        setErrorMsg(
          err instanceof Error
            ? `Não foi possível exportar o vídeo: ${err.message}`
            : 'Erro inesperado ao gerar o vídeo MP4.'
        );
      }
    } finally {
      setExporting(false);
      abortRef.current = null;
    }
  };

  const handleCancel = () => {
    abortRef.current?.abort();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-slate-900">Exportar Vídeo MP4</h2>
        <p className="text-sm text-slate-600 mt-0.5">
          Gere um arquivo MP4 pronto para subir no YouTube ou YouTube Shorts diretamente no navegador.
        </p>
      </div>

      {/* Summary Metadata Line (unboxed, tabular) */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-mono-tabular text-slate-600 py-2.5 px-3.5 rounded-xl bg-[#FAF6EC] border border-[#E5DEC9]">
        <span>Modelo: {renderOptions.model.name}</span>
        <span aria-hidden="true">·</span>
        <span>Formato: {renderOptions.aspect}</span>
        <span aria-hidden="true">·</span>
        <span>Resolução: {dims}</span>
        <span aria-hidden="true">·</span>
        <span>Taxa: {fps} fps</span>
        <span aria-hidden="true">·</span>
        <span>Duração estimada: ~{estDuration}s</span>
      </div>

      {/* Export Options */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <span className="block text-xs font-semibold text-slate-700 mb-1.5">Qualidade</span>
          <div className="grid grid-cols-2 p-1 rounded-lg bg-[#EFE8D8] border border-[#E2DAC8]">
            {(['720p', '1080p'] as const).map((r) => (
              <button
                key={r}
                type="button"
                disabled={exporting}
                onClick={() => setResolution(r)}
                className={`py-1.5 rounded-md text-xs font-semibold font-mono-tabular transition-colors cursor-pointer ${
                  resolution === r ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {r === '720p' ? 'HD 720p' : 'Full HD 1080p'}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="block text-xs font-semibold text-slate-700 mb-1.5">Quadros por segundo</span>
          <div className="grid grid-cols-2 p-1 rounded-lg bg-[#EFE8D8] border border-[#E2DAC8]">
            {([30, 60] as const).map((f) => (
              <button
                key={f}
                type="button"
                disabled={exporting}
                onClick={() => setFps(f)}
                className={`py-1.5 rounded-md text-xs font-semibold font-mono-tabular transition-colors cursor-pointer ${
                  fps === f ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {f} fps
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="block text-xs font-semibold text-slate-700 mb-1.5">Velocidade do vídeo</span>
          <div className="grid grid-cols-3 p-1 rounded-lg bg-[#EFE8D8] border border-[#E2DAC8]">
            {([1, 1.5, 2] as const).map((s) => (
              <button
                key={s}
                type="button"
                disabled={exporting}
                onClick={() => onSpeedChange(s)}
                className={`py-1.5 rounded-md text-xs font-semibold font-mono-tabular transition-colors cursor-pointer ${
                  speed === s ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {s}×
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Audio Toggle */}
      <label className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-white border border-[#E4DCCB] cursor-pointer hover:bg-[#FCF9F2]">
        <div>
          <div className="text-sm font-semibold text-slate-900">Incluir trilha sonora infantil suave</div>
          <div className="text-xs text-slate-500">
            Som leve de raspagem na madeira e sino alegre quando a peça fica pronta.
          </div>
        </div>
        <input
          type="checkbox"
          disabled={exporting}
          checked={includeAudio}
          onChange={(e) => setIncludeAudio(e.target.checked)}
          className="w-4 h-4 accent-sky-600 rounded shrink-0"
        />
      </label>

      {/* Action / Progress */}
      {!exporting ? (
        <button
          type="button"
          onClick={handleStartExport}
          className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm transition-colors cursor-pointer"
        >
          <Film className="w-4 h-4" />
          Gerar e Baixar Vídeo MP4
        </button>
      ) : (
        <div className="p-4 rounded-xl bg-white border border-sky-200 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
              <Loader2 className="w-4 h-4 animate-spin text-sky-600" />
              <span>{stageLabel || 'Renderizando MP4...'}</span>
            </div>
            <span className="text-xs font-mono-tabular font-semibold text-sky-700">{progress}%</span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-sky-600 transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleCancel}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Error Message */}
      {errorMsg && (
        <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Export Result Preview + Re-download */}
      {result && (
        <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-emerald-900 font-semibold text-sm">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                {result.usedFallbackWebm
                  ? 'Vídeo exportado em WebM (codec MP4 nativo indisponível neste navegador)'
                  : 'Vídeo MP4 exportado com sucesso!'}
              </span>
            </div>
            <span className="text-xs font-mono-tabular text-emerald-800">
              {result.width}×{result.height} · {result.durationSec.toFixed(1)}s ·{' '}
              {(result.blob.size / (1024 * 1024)).toFixed(2)} MB
            </span>
          </div>

          <video
            src={result.url}
            controls
            playsInline
            className="w-full max-h-[280px] rounded-lg bg-slate-900 object-contain"
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-emerald-800 font-mono-tabular truncate">{result.filename}</span>
            <a
              href={result.url}
              download={result.filename}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5" />
              Baixar novamente
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
