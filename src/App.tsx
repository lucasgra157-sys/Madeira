import { Film, Palette, Search, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ExportMp4Panel } from './components/ExportMp4Panel';
import { LatheStage } from './components/LatheStage';
import { SeoPanel } from './components/SeoPanel';
import { StudioCustomizer } from './components/StudioCustomizer';
import { RenderOptions, VideoAspect } from './lathe/engine';
import { LATHE_MODELS, LatheModel } from './lathe/models';
import {
  INNER_TEXTURES,
  InnerTexture,
  OUTER_TEXTURES,
  OuterTexture,
  STUDIO_THEMES,
  StudioTheme,
} from './lathe/textures';

type WorkspaceTab = 'customize' | 'export' | 'seo';

export default function App() {
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('customize');
  const [aspect, setAspect] = useState<VideoAspect>('9:16');
  const [speed, setSpeed] = useState<1 | 1.5 | 2>(1);
  const [restartNonce, setRestartNonce] = useState(0);

  const [selectedModel, setSelectedModel] = useState<LatheModel>(LATHE_MODELS[0]);
  const [selectedOuter, setSelectedOuter] = useState<OuterTexture>(OUTER_TEXTURES[0]);
  const [selectedInner, setSelectedInner] = useState<InnerTexture>(INNER_TEXTURES[0]);
  const [selectedTheme, setSelectedTheme] = useState<StudioTheme>(STUDIO_THEMES[0]);
  const [showTitleOverlay, setShowTitleOverlay] = useState(true);
  const [channelName, setChannelName] = useState('Oficina Alegria Kids');

  const renderOptions: RenderOptions = useMemo(
    () => ({
      aspect,
      model: selectedModel,
      outerTexture: selectedOuter,
      innerTexture: selectedInner,
      studioTheme: selectedTheme,
      showTitleOverlay,
      channelName,
    }),
    [
      aspect,
      selectedModel,
      selectedOuter,
      selectedInner,
      selectedTheme,
      showTitleOverlay,
      channelName,
    ]
  );

  const handleSelectModel = (model: LatheModel) => {
    setSelectedModel(model);
    setRestartNonce((n) => n + 1);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFBF2] text-slate-900">
      {/* Top Bar: strict 3-zone single-row contract */}
      <header className="sticky top-0 z-20 bg-[#FFFBF2]/95 backdrop-blur-xs border-b border-[#EAE2D0]">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#studio"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('customize');
            }}
            className="font-display text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Torno Mágico Kids
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600">
            <button
              type="button"
              onClick={() => setActiveTab('customize')}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'customize' ? 'text-sky-700 underline underline-offset-8 decoration-2' : ''
              }`}
            >
              Modelos &amp; Texturas
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('export')}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'export' ? 'text-sky-700 underline underline-offset-8 decoration-2' : ''
              }`}
            >
              Exportar MP4
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('seo')}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'seo' ? 'text-sky-700 underline underline-offset-8 decoration-2' : ''
              }`}
            >
              SEO YouTube
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('export')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Film className="w-4 h-4" />
              Exportar MP4
            </button>
          </div>
        </div>
      </header>

      {/* Main Studio Workspace */}
      <main id="studio" className="flex-1 max-w-[1380px] w-full mx-auto px-4 sm:px-6 py-6">
        <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 text-balance">
              Estúdio de Torno Infantil para YouTube
            </h1>
            <p className="text-sm sm:text-base text-slate-600 mt-1">
              Escolha o brinquedo de madeira, personalize as texturas coloridas, exporte em MP4 e gere o SEO pronto.
            </p>
          </div>
          <div className="text-xs text-slate-500 font-mono-tabular whitespace-nowrap">
            <span>{selectedModel.name}</span>
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span>{selectedInner.name}</span>
            <span className="mx-1.5" aria-hidden="true">·</span>
            <span>{aspect}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Stage Zone */}
          <div className="lg:col-span-5 xl:col-span-5 lg:sticky lg:top-22">
            <LatheStage
              renderOptions={renderOptions}
              speed={speed}
              onSpeedChange={setSpeed}
              restartNonce={restartNonce}
              onRestart={() => setRestartNonce((n) => n + 1)}
            />
          </div>

          {/* Right Studio Control & SEO Zone */}
          <div className="lg:col-span-7 xl:col-span-7 bg-[#FAF6EC]/80 rounded-2xl border border-[#E5DEC9] p-4 sm:p-6">
            {/* Workspace Tabs */}
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#EFE8D8] border border-[#E2DAC8] mb-6">
              <button
                type="button"
                onClick={() => setActiveTab('customize')}
                className={`inline-flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'customize'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Palette className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Personalizar</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('export')}
                className={`inline-flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'export'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Sparkles className="w-4 h-4 text-sky-600 shrink-0" />
                <span>Exportar MP4</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('seo')}
                className={`inline-flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'seo'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Search className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>SEO YouTube</span>
              </button>
            </div>

            {activeTab === 'customize' && (
              <StudioCustomizer
                selectedModel={selectedModel}
                onSelectModel={handleSelectModel}
                selectedOuter={selectedOuter}
                onSelectOuter={setSelectedOuter}
                selectedInner={selectedInner}
                onSelectInner={setSelectedInner}
                selectedTheme={selectedTheme}
                onSelectTheme={setSelectedTheme}
                aspect={aspect}
                onAspectChange={setAspect}
                showTitleOverlay={showTitleOverlay}
                onToggleOverlay={setShowTitleOverlay}
                channelName={channelName}
                onChannelNameChange={setChannelName}
              />
            )}

            {activeTab === 'export' && (
              <ExportMp4Panel
                renderOptions={renderOptions}
                speed={speed}
                onSpeedChange={setSpeed}
              />
            )}

            {activeTab === 'seo' && (
              <SeoPanel renderOptions={renderOptions} speed={speed} />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
