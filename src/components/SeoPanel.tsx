import { Check, Copy, Download, Plus, RefreshCw, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { renderFinishedThumbnail, RenderOptions } from '../lathe/engine';
import {
  evaluateSeoChecklist,
  generateDescription,
  generateTagsForInput,
  generateTitleOptions,
  getTagsCharCount,
  SeoLanguage,
  TAG_PACKS,
  TagPackId,
} from '../seo/youtubeSeo';

interface SeoPanelProps {
  renderOptions: RenderOptions;
  speed: number;
}

export function SeoPanel({ renderOptions, speed }: SeoPanelProps) {
  const [language, setLanguage] = useState<SeoLanguage>('pt');
  const [activePacks, setActivePacks] = useState<TagPackId[]>(['infantil', 'satisfatorio', 'educativo', 'shorts']);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [newTagInput, setNewTagInput] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const seoInput = useMemo(
    () => ({
      model: renderOptions.model,
      innerTexture: renderOptions.innerTexture,
      aspect: renderOptions.aspect,
      speed,
      channelName: renderOptions.channelName,
      language,
      activePacks,
    }),
    [
      renderOptions.model,
      renderOptions.innerTexture,
      renderOptions.aspect,
      speed,
      renderOptions.channelName,
      language,
      activePacks,
    ]
  );

  const titleSuggestions = useMemo(() => generateTitleOptions(seoInput), [seoInput]);

  const regenerateAll = () => {
    const firstTitle = titleSuggestions[0]?.title ?? '';
    setTitle(firstTitle);
    setDescription(generateDescription(seoInput, firstTitle));
    setTags(generateTagsForInput(seoInput));
  };

  // Sync automatically whenever model, texture, aspect, or language changes
  useEffect(() => {
    regenerateAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    renderOptions.model.id,
    renderOptions.innerTexture.id,
    renderOptions.aspect,
    language,
    speed,
    renderOptions.channelName,
  ]);

  // Update tags when packs toggle
  useEffect(() => {
    setTags(generateTagsForInput(seoInput));
  }, [activePacks, seoInput]);

  const thumbUrl = useMemo(
    () =>
      renderFinishedThumbnail({
        model: renderOptions.model,
        outerTexture: renderOptions.outerTexture,
        innerTexture: renderOptions.innerTexture,
        studioTheme: renderOptions.studioTheme,
        showTitleOverlay: false,
        channelName: renderOptions.channelName,
      }),
    [
      renderOptions.model,
      renderOptions.outerTexture,
      renderOptions.innerTexture,
      renderOptions.studioTheme,
      renderOptions.channelName,
    ]
  );

  const checklist = useMemo(
    () => evaluateSeoChecklist(title, description, tags, renderOptions.model, renderOptions.aspect),
    [title, description, tags, renderOptions.model, renderOptions.aspect]
  );

  const tagCharCount = getTagsCharCount(tags);
  const hashtagsLine = description.split('\n').find((l) => l.trim().startsWith('#')) || '';

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
    } catch {
      // Fallback ignored
    }
  };

  const handleAddTag = () => {
    const clean = newTagInput.trim().toLowerCase();
    if (!clean) return;
    if (tags.includes(clean)) {
      setNewTagInput('');
      return;
    }
    const next = [...tags, clean];
    if (getTagsCharCount(next) <= 500) {
      setTags(next);
      setNewTagInput('');
    }
  };

  const togglePack = (packId: TagPackId) => {
    setActivePacks((prev) =>
      prev.includes(packId) ? prev.filter((p) => p !== packId) : [...prev, packId]
    );
  };

  const fullPackageText = [
    `TÍTULO:\n${title}`,
    `\nDESCRIÇÃO:\n${description}`,
    `\nTAGS (copiar e colar no YouTube Studio):\n${tags.join(', ')}`,
    `\nCONFIGURAÇÃO RECOMENDADA:\nPúblico: Sim, é conteúdo para crianças (COPPA)\nCategoria: Educação ou Entretenimento`,
  ].join('\n');

  const handleDownloadTxt = () => {
    const blob = new Blob([fullPackageText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `seo-youtube-${renderOptions.model.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header + Language Switch */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">Ferramenta Pronta para SEO YouTube</h2>
          <p className="text-sm text-slate-600">
            Títulos, capítulos sincronizados e tags prontas para copiar no YouTube Studio.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex items-center p-1 rounded-lg bg-[#EFE8D8] border border-[#E2DAC8]">
            <button
              type="button"
              onClick={() => setLanguage('pt')}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                language === 'pt' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Português BR
            </button>
            <button
              type="button"
              onClick={() => setLanguage('bilingue')}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                language === 'bilingue' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Bilíngue PT/EN
            </button>
          </div>

          <button
            type="button"
            onClick={regenerateAll}
            title="Regerar textos a partir do modelo atual"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#DED5C3] text-xs font-semibold text-slate-700 hover:bg-[#FAF6EC] transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Regerar
          </button>
        </div>
      </div>

      {/* Live YouTube Search Preview Card */}
      <div className="p-3.5 rounded-xl bg-white border border-[#E4DCCB] flex flex-col sm:flex-row gap-3.5 items-start">
        <div className="w-full sm:w-44 aspect-video rounded-lg overflow-hidden bg-slate-100 shrink-0 relative border border-slate-200">
          <img
            src={thumbUrl}
            alt={`Miniatura do modelo ${renderOptions.model.name}`}
            className="w-full h-full object-cover"
          />
          <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-black/80 text-white text-[11px] font-mono-tabular">
            0:{String(Math.round(renderOptions.model.carveSeconds / speed + 2.8)).padStart(2, '0')}
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-xs text-slate-500 mb-1">
            Prévia na busca do YouTube · {renderOptions.aspect === '9:16' ? 'Shorts Infantil' : 'Vídeo Padrão'}
          </div>
          <div className="text-sm font-bold text-slate-900 line-clamp-2 leading-snug">
            {title || 'Digite um título...'}
          </div>
          <div className="text-xs text-slate-600 mt-1">
            {renderOptions.channelName.trim() || 'Torno Mágico Kids'} · Conteúdo para crianças
          </div>
          <div className="text-xs text-slate-500 mt-1.5 line-clamp-2">{description}</div>
        </div>
      </div>

      {/* Title Suggestions + Input */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="seo-title-input" className="text-sm font-semibold text-slate-900">
            1. Título do Vídeo
          </label>
          <div className="flex items-center gap-3">
            <span
              className={`text-xs font-mono-tabular ${
                title.length > 70 ? 'text-amber-700 font-semibold' : 'text-slate-500'
              }`}
            >
              {title.length} / 100 chars
            </span>
            <button
              type="button"
              onClick={() => copyText('title', title)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:text-sky-800 cursor-pointer"
            >
              {copiedKey === 'title' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedKey === 'title' ? 'Copiado' : 'Copiar'}
            </button>
          </div>
        </div>

        <input
          id="seo-title-input"
          type="text"
          maxLength={100}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DED5C3] text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {titleSuggestions.map((opt) => (
            <button
              key={opt.style}
              type="button"
              onClick={() => setTitle(opt.title)}
              className={`text-left p-2.5 rounded-lg border text-xs transition-colors cursor-pointer ${
                title === opt.title
                  ? 'bg-sky-50 border-sky-400 text-sky-900'
                  : 'bg-[#FAF6EC] border-[#E5DEC9] text-slate-700 hover:bg-white'
              }`}
            >
              <div className="font-bold text-[11px] text-slate-500 mb-0.5">{opt.style}</div>
              <div className="font-semibold line-clamp-1">{opt.title}</div>
            </button>
          ))}
        </div>
      </section>

      {/* Description with Timestamps */}
      <section className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="seo-desc-input" className="text-sm font-semibold text-slate-900">
            2. Descrição com Capítulos &amp; Hashtags
          </label>
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono-tabular text-slate-500">{description.length} chars</span>
            <button
              type="button"
              onClick={() => copyText('desc', description)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:text-sky-800 cursor-pointer"
            >
              {copiedKey === 'desc' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedKey === 'desc' ? 'Copiado' : 'Copiar'}
            </button>
          </div>
        </div>

        <textarea
          id="seo-desc-input"
          rows={7}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#DED5C3] text-xs sm:text-sm text-slate-800 leading-relaxed focus:outline-none focus:ring-2 focus:ring-sky-500"
        />

        {hashtagsLine && (
          <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
            <span className="truncate font-mono-tabular">{hashtagsLine}</span>
            <button
              type="button"
              onClick={() => copyText('hash', hashtagsLine)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:text-sky-800 shrink-0 cursor-pointer"
            >
              {copiedKey === 'hash' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedKey === 'hash' ? 'Hashtags copiadas' : 'Copiar hashtags'}
            </button>
          </div>
        )}
      </section>

      {/* Tags Generator & Interactive Editor */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-semibold text-slate-900">3. Tags do YouTube</span>
          <div className="flex items-center gap-3">
            <span
              className={`text-xs font-mono-tabular ${
                tagCharCount > 475 ? 'text-amber-700 font-semibold' : 'text-slate-500'
              }`}
            >
              {tagCharCount} / 500 caracteres
            </span>
            <button
              type="button"
              onClick={() => copyText('tags', tags.join(', '))}
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-700 hover:text-sky-800 cursor-pointer"
            >
              {copiedKey === 'tags' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedKey === 'tags' ? 'Tags copiadas' : 'Copiar tags'}
            </button>
          </div>
        </div>

        {/* Tag Pack Toggle Buttons */}
        <div className="flex flex-wrap gap-1.5">
          {TAG_PACKS.map((pack) => {
            const on = activePacks.includes(pack.id);
            return (
              <button
                key={pack.id}
                type="button"
                onClick={() => togglePack(pack.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  on
                    ? 'bg-sky-600 border-sky-600 text-white'
                    : 'bg-white border-[#DED5C3] text-slate-600 hover:bg-[#FAF6EC]'
                }`}
              >
                {pack.label}
              </button>
            );
          })}
        </div>

        {/* Add Custom Tag */}
        <div className="flex gap-2">
          <input
            type="text"
            value={newTagInput}
            onChange={(e) => setNewTagInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddTag();
              }
            }}
            placeholder="Adicionar tag personalizada..."
            className="flex-1 px-3 py-1.5 rounded-lg bg-white border border-[#DED5C3] text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
          />
          <button
            type="button"
            onClick={handleAddTag}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#EFE8D8] hover:bg-[#E5DEC9] text-slate-800 text-xs font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Adicionar
          </button>
        </div>

        {/* Removable Interactive Tag Buttons */}
        <div className="flex flex-wrap gap-1.5 p-3 rounded-xl bg-white border border-[#E4DCCB]">
          {tags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setTags((prev) => prev.filter((t) => t !== tag))}
              title="Remover tag"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#FAF6EC] hover:bg-rose-50 hover:text-rose-700 border border-[#E5DEC9] text-xs text-slate-700 transition-colors cursor-pointer"
            >
              <span>{tag}</span>
              <X className="w-3 h-3 opacity-60" />
            </button>
          ))}
        </div>
      </section>

      {/* Real-time SEO & YouTube Kids Checklist */}
      <section className="space-y-2.5">
        <h3 className="text-sm font-semibold text-slate-900">Checklist YouTube Kids &amp; SEO</h3>
        <div className="divide-y divide-[#EBE3D3] rounded-xl bg-white border border-[#E4DCCB]">
          {checklist.map((item) => (
            <div key={item.id} className="px-3.5 py-2.5 flex items-start gap-2.5">
              <span
                className={`mt-0.5 text-xs font-bold shrink-0 ${
                  item.passed ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {item.passed ? '✓ OK' : '! Ajustar'}
              </span>
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900">{item.label}</div>
                <div className="text-xs text-slate-500">{item.detail}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Final Copy All + Download Pack */}
      <div className="flex flex-wrap gap-2.5 pt-1">
        <button
          type="button"
          onClick={() => copyText('all', fullPackageText)}
          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
        >
          {copiedKey === 'all' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          {copiedKey === 'all' ? 'Pacote SEO Copiado!' : 'Copiar Pacote SEO Completo'}
        </button>

        <button
          type="button"
          onClick={handleDownloadTxt}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-[#FAF6EC] border border-[#DED5C3] text-slate-800 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          Baixar .txt
        </button>
      </div>
    </div>
  );
}
