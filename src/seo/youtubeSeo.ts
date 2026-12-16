import { VideoAspect } from '../lathe/engine';
import { LatheModel } from '../lathe/models';
import { InnerTexture } from '../lathe/textures';

export type SeoLanguage = 'pt' | 'bilingue';

export type TagPackId = 'infantil' | 'satisfatorio' | 'educativo' | 'shorts';

export interface SeoInput {
  model: LatheModel;
  innerTexture: InnerTexture;
  aspect: VideoAspect;
  speed: number;
  channelName: string;
  language: SeoLanguage;
  activePacks: TagPackId[];
}

export interface TitleOption {
  style: string;
  title: string;
}

export interface SeoCheckItem {
  id: string;
  label: string;
  detail: string;
  passed: boolean;
}

function formatMMSS(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function generateTitleOptions(input: SeoInput): TitleOption[] {
  const { model, innerTexture, aspect, language } = input;
  const shortTag = aspect === '9:16' ? ' #Shorts' : '';

  if (language === 'bilingue') {
    return [
      {
        style: 'Curiosidade Kids',
        title: `Como fazer ${model.name} (${model.englishName}) no Torno Colorido${shortTag}`,
      },
      {
        style: 'Educativo & Cores',
        title: `Aprendendo Cores: ${model.name} ${innerTexture.name} | Wooden ${model.englishName}`,
      },
      {
        style: 'ASMR Infantil',
        title: `Som Relaxante: Esculpindo ${model.name} de Madeira para Crianças${shortTag}`,
      },
      {
        style: 'História & Brincadeira',
        title: `Oficina Mágica! Transformando Madeira em ${model.name}${shortTag}`,
      },
    ];
  }

  return [
    {
      style: 'Curiosidade Kids',
      title: `Olha o que virou! Fazendo ${model.name} no Torno Colorido${shortTag}`,
    },
    {
      style: 'Educativo & Cores',
      title: `Brinquedo de Madeira: ${model.name} com Textura ${innerTexture.name}`,
    },
    {
      style: 'ASMR Infantil',
      title: `Vídeo Satisfatório para Crianças: Esculpindo ${model.name}${shortTag}`,
    },
    {
      style: 'História & Oficina',
      title: `Vamos Criar um ${model.name}! Oficina de Madeira Infantil`,
    },
  ];
}

export function generateDescription(input: SeoInput, title: string): string {
  const { model, innerTexture, aspect, speed, channelName, language } = input;
  const totalCarve = model.carveSeconds / speed;
  const t1 = formatMMSS(totalCarve * 0.34);
  const t2 = formatMMSS(totalCarve * 0.72);
  const tDone = formatMMSS(totalCarve);
  const ch = channelName.trim() || 'Torno Mágico Kids';

  const hashtags =
    aspect === '9:16'
      ? `#shorts #infantil #brinquedosdemadeira #oficinakids #${model.id}`
      : `#infantil #brinquedosdemadeira #videoseducativos #artesanatoinfantil #${model.id}`;

  const lines = [
    `${model.kidsHook}! Hoje no canal ${ch}, vamos acompanhar passo a passo como um simples bloquinho ganha forma e vira um lindo ${model.name.toLowerCase()} com acabamento ${innerTexture.name.toLowerCase()}.`,
    '',
    `Ideal para estimular a curiosidade, a percepção de formas geométricas, cores e coordenação visual das crianças de forma calma e criativa.`,
    '',
    `Capítulos do vídeo:`,
    `00:00 Início na bancada mágica`,
    `${t1} Formando as curvas principais`,
    `${t2} Detalhes do ${model.name.toLowerCase()}`,
    `${tDone} Peça pronta e colorida!`,
    '',
    language === 'bilingue'
      ? `English summary: Satisfying wooden ${model.englishName.toLowerCase()} turning animation for kids with ${innerTexture.name.toLowerCase()} colors.`
      : `Se gostou da criação de hoje, inscreva-se no canal ${ch} para acompanhar novos brinquedos de madeira toda semana!`,
    '',
    hashtags,
  ];

  return lines.join('\n');
}

export const TAG_PACKS: Array<{ id: TagPackId; label: string; tags: string[] }> = [
  {
    id: 'infantil',
    label: 'Infantil & Família',
    tags: [
      'canal infantil',
      'vídeos para crianças',
      'brinquedos de madeira',
      'oficina infantil',
      'desenho educativo',
      'brincadeira criativa',
    ],
  },
  {
    id: 'satisfatorio',
    label: 'ASMR & Satisfatório',
    tags: [
      'vídeo satisfatório',
      'torno de madeira',
      'madeira girando',
      'asmr infantil',
      'vídeo relaxante para dormir',
      'esculpindo madeira',
    ],
  },
  {
    id: 'educativo',
    label: 'Cores & Montessori',
    tags: [
      'aprendendo cores',
      'formas geométricas',
      'montessori em casa',
      'artesanato infantil',
      'como fazer brinquedo',
    ],
  },
  {
    id: 'shorts',
    label: 'Shorts & Alcance',
    tags: ['shorts infantil', 'youtube kids', 'shorts brasil', 'criatividade infantil'],
  },
];

export function generateTagsForInput(input: SeoInput): string[] {
  const { model, innerTexture, language, activePacks, channelName } = input;
  const base: string[] = [
    model.name.toLowerCase(),
    `${model.name.toLowerCase()} de madeira`,
    `${model.name.toLowerCase()} colorido`,
    innerTexture.name.toLowerCase(),
    model.category.toLowerCase(),
  ];

  if (channelName.trim()) {
    base.push(channelName.trim().toLowerCase());
  }

  if (language === 'bilingue') {
    base.push(
      `wooden ${model.englishName.toLowerCase()}`,
      `woodturning for kids`,
      `kids crafts`,
      `satisfying wood lathe`
    );
  }

  for (const pack of TAG_PACKS) {
    if (activePacks.includes(pack.id)) {
      base.push(...pack.tags);
    }
  }

  // Deduplicate and enforce YouTube 500-char limit (comma-separated)
  const seen = new Set<string>();
  const finalTags: string[] = [];
  let charCount = 0;

  for (const raw of base) {
    const clean = raw.trim();
    if (!clean || seen.has(clean)) continue;
    const addedLen = (finalTags.length > 0 ? 2 : 0) + clean.length; // ", " separator
    if (charCount + addedLen > 490) break;
    seen.add(clean);
    finalTags.push(clean);
    charCount += addedLen;
  }

  return finalTags;
}

export function getTagsCharCount(tags: string[]): number {
  return tags.join(', ').length;
}

export function evaluateSeoChecklist(
  title: string,
  description: string,
  tags: string[],
  model: LatheModel,
  aspect: VideoAspect
): SeoCheckItem[] {
  const titleLen = title.trim().length;
  const descLen = description.trim().length;
  const tagChars = getTagsCharCount(tags);
  const keywordLower = model.name.toLowerCase();
  const hasKeywordInTitle = title.toLowerCase().includes(keywordLower.split(' ')[0]);
  const hasChapters = /00:00/.test(description);
  const hasHashtags = /#\w+/.test(description);
  const hasShortsTag = aspect !== '9:16' || /#shorts/i.test(title + ' ' + description);

  return [
    {
      id: 'title-len',
      label: 'Tamanho ideal do título (30–65 caracteres)',
      detail: `Atual: ${titleLen} caracteres — evita corte na tela do celular`,
      passed: titleLen >= 25 && titleLen <= 70,
    },
    {
      id: 'title-kw',
      label: 'Palavra-chave principal no título',
      detail: `Contém o tema "${model.name.split(' ')[0]}" para busca do YouTube`,
      passed: hasKeywordInTitle,
    },
    {
      id: 'desc-chapters',
      label: 'Descrição com contexto e capítulos (00:00)',
      detail: `${descLen} caracteres — capítulos ajudam na retenção e busca`,
      passed: descLen >= 120 && hasChapters && hasHashtags,
    },
    {
      id: 'tags-limit',
      label: 'Tags preenchidas dentro do limite de 500 chars',
      detail: `${tags.length} tags (${tagChars}/500 caracteres)`,
      passed: tags.length >= 6 && tagChars <= 500,
    },
    {
      id: 'format-match',
      label: aspect === '9:16' ? 'Otimizado para YouTube Shorts (#shorts)' : 'Otimizado para Vídeo 16:9',
      detail:
        aspect === '9:16'
          ? 'Inclui #shorts e vídeo vertical 9:16 pronto para feed infantil'
          : 'Formato paisagem 16:9 com capítulos e miniatura limpa',
      passed: hasShortsTag,
    },
  ];
}
