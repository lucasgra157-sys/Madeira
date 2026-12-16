import { useState } from 'react';
import { VideoAspect } from '../lathe/engine';
import { buildModelSvgPath, LATHE_MODELS, LatheModel } from '../lathe/models';
import {
  INNER_TEXTURES,
  InnerTexture,
  OUTER_TEXTURES,
  OuterTexture,
  STUDIO_THEMES,
  StudioTheme,
} from '../lathe/textures';

interface StudioCustomizerProps {
  selectedModel: LatheModel;
  onSelectModel: (m: LatheModel) => void;
  selectedOuter: OuterTexture;
  onSelectOuter: (t: OuterTexture) => void;
  selectedInner: InnerTexture;
  onSelectInner: (t: InnerTexture) => void;
  selectedTheme: StudioTheme;
  onSelectTheme: (t: StudioTheme) => void;
  aspect: VideoAspect;
  onAspectChange: (a: VideoAspect) => void;
  showTitleOverlay: boolean;
  onToggleOverlay: (v: boolean) => void;
  channelName: string;
  onChannelNameChange: (name: string) => void;
}

const CATEGORIES = ['Todos', 'Brinquedos', 'Espaço & Aventura', 'Natureza', 'Comidinhas'] as const;

export function StudioCustomizer({
  selectedModel,
  onSelectModel,
  selectedOuter,
  onSelectOuter,
  selectedInner,
  onSelectInner,
  selectedTheme,
  onSelectTheme,
  aspect,
  onAspectChange,
  showTitleOverlay,
  onToggleOverlay,
  channelName,
  onChannelNameChange,
}: StudioCustomizerProps) {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('Todos');

  const filteredModels =
    category === 'Todos' ? LATHE_MODELS : LATHE_MODELS.filter((m) => m.category === category);

  return (
    <div className="space-y-7">
      {/* 1. Format & Channel Banner Settings */}
      <section aria-labelledby="format-heading">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div>
            <h2 id="format-heading" className="text-lg font-semibold text-slate-900">
              Formato do Vídeo &amp; Canal
            </h2>
            <p className="text-sm text-slate-600">
              Escolha entre Shorts vertical ou vídeo horizontal para YouTube Kids.
            </p>
          </div>
          <div className="inline-flex items-center p-1 rounded-lg bg-[#EFE8D8] border border-[#E2DAC8]">
            <button
              type="button"
              onClick={() => onAspectChange('9:16')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                aspect === '9:16' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              9:16 Shorts
            </button>
            <button
              type="button"
              onClick={() => onAspectChange('16:9')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                aspect === '16:9' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              16:9 Vídeo
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div>
            <label htmlFor="channel-name-input" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Nome do seu canal infantil
            </label>
            <input
              id="channel-name-input"
              type="text"
              value={channelName}
              onChange={(e) => onChannelNameChange(e.target.value)}
              placeholder="Ex: Oficina do Léo Kids"
              maxLength={40}
              className="w-full px-3.5 py-2 rounded-lg bg-white border border-[#DED5C3] text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div className="flex items-end">
            <label className="w-full flex items-center justify-between gap-3 px-3.5 py-2 rounded-lg bg-white border border-[#DED5C3] cursor-pointer hover:bg-[#FAF6EC] transition-colors">
              <span className="text-sm font-semibold text-slate-800">Mostrar título infantil no vídeo</span>
              <input
                type="checkbox"
                checked={showTitleOverlay}
                onChange={(e) => onToggleOverlay(e.target.checked)}
                className="w-4 h-4 accent-sky-600 rounded"
              />
            </label>
          </div>
        </div>
      </section>

      <hr className="border-[#EBE3D3]" />

      {/* 2. Models Gallery */}
      <section aria-labelledby="models-heading">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <div>
            <h2 id="models-heading" className="text-lg font-semibold text-slate-900">
              Modelos para Esculpir
            </h2>
            <p className="text-sm text-slate-600">
              9 peças lúdicas desenhadas para prender a atenção das crianças.
            </p>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                category === cat
                  ? 'bg-sky-600 text-white'
                  : 'bg-[#F3EDE0] text-slate-700 hover:bg-[#E8DFCC]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {filteredModels.map((m) => {
            const active = m.id === selectedModel.id;
            const path = buildModelSvgPath(m, 116, 48);
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelectModel(m)}
                className={`text-left p-3 rounded-xl border transition-all cursor-pointer flex flex-col gap-2 ${
                  active
                    ? 'bg-sky-50/70 border-sky-500 ring-1 ring-sky-500'
                    : 'bg-white border-[#E4DCCB] hover:border-sky-300 hover:bg-[#FCF9F2]'
                }`}
              >
                <div className="w-full h-12 rounded-lg bg-[#FAF6EC] flex items-center justify-center px-2">
                  <svg viewBox="0 0 116 48" className="w-full h-10" aria-hidden="true">
                    <path
                      d={path}
                      fill={active ? '#38bdf8' : '#f5b963'}
                      stroke={active ? '#0284c7' : '#b46924'}
                      strokeWidth="1.6"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <div>
                  <div className="text-sm font-bold text-slate-900 leading-tight">{m.name}</div>
                  <div className="text-xs text-slate-500 mt-0.5 font-mono-tabular">
                    {m.category} · {m.carveSeconds}s
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <hr className="border-[#EBE3D3]" />

      {/* 3. Inner Carved Textures */}
      <section aria-labelledby="inner-tex-heading">
        <h2 id="inner-tex-heading" className="text-lg font-semibold text-slate-900 mb-1">
          Texturas &amp; Cores da Peça
        </h2>
        <p className="text-sm text-slate-600 mb-3">
          Visual revelado conforme o formão esculpe a madeira.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {INNER_TEXTURES.map((tex) => {
            const active = tex.id === selectedInner.id;
            return (
              <button
                key={tex.id}
                type="button"
                onClick={() => onSelectInner(tex)}
                className={`flex items-center gap-3 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  active
                    ? 'bg-sky-50/70 border-sky-500 ring-1 ring-sky-500'
                    : 'bg-white border-[#E4DCCB] hover:border-sky-300'
                }`}
              >
                <div className="flex shrink-0 -space-x-1.5">
                  {tex.swatchColors.map((col, idx) => (
                    <span
                      key={idx}
                      className="w-5 h-5 rounded-full border border-white shadow-xs"
                      style={{ backgroundColor: col }}
                    />
                  ))}
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900 truncate">{tex.name}</div>
                  <div className="text-xs text-slate-500 truncate">{tex.shortDesc}</div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <hr className="border-[#EBE3D3]" />

      {/* 4. Outer Raw Block + Studio Backdrop */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <h3 className="text-base font-semibold text-slate-900 mb-2">Bloco Inicial</h3>
          <div className="grid grid-cols-2 gap-2">
            {OUTER_TEXTURES.map((ot) => {
              const active = ot.id === selectedOuter.id;
              return (
                <button
                  key={ot.id}
                  type="button"
                  onClick={() => onSelectOuter(ot)}
                  className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'bg-sky-50/70 border-sky-500 ring-1 ring-sky-500'
                      : 'bg-white border-[#E4DCCB] hover:border-sky-300'
                  }`}
                >
                  <span
                    className="w-6 h-6 rounded-md shrink-0 border border-black/10"
                    style={{
                      background: `linear-gradient(180deg, ${ot.swatchTop}, ${ot.swatchBottom})`,
                    }}
                  />
                  <span className="text-xs font-bold text-slate-800 leading-tight">{ot.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <h3 className="text-base font-semibold text-slate-900 mb-2">Cenário do Estúdio</h3>
          <div className="grid grid-cols-2 gap-2">
            {STUDIO_THEMES.map((th) => {
              const active = th.id === selectedTheme.id;
              return (
                <button
                  key={th.id}
                  type="button"
                  onClick={() => onSelectTheme(th)}
                  className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'bg-sky-50/70 border-sky-500 ring-1 ring-sky-500'
                      : 'bg-white border-[#E4DCCB] hover:border-sky-300'
                  }`}
                >
                  <span
                    className="w-6 h-6 rounded-md shrink-0 border border-black/10"
                    style={{
                      background: `linear-gradient(180deg, ${th.skyTop} 65%, ${th.benchTop} 65%)`,
                    }}
                  />
                  <span className="text-xs font-bold text-slate-800 leading-tight">{th.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
