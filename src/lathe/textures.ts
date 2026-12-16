export interface OuterTexture {
  id: string;
  name: string;
  swatchTop: string;
  swatchBottom: string;
  shavingColors: string[];
}

export interface InnerTexture {
  id: string;
  name: string;
  shortDesc: string;
  swatchColors: [string, string, string];
  /** Colors for primary, secondary, accent zones or striped bands */
  primaryRgb: [number, number, number];
  secondaryRgb: [number, number, number];
  accentRgb: [number, number, number];
  pattern: 'grain' | 'rainbow' | 'pastel-stripes' | 'terrazzo' | 'ocean-bands';
}

export interface StudioTheme {
  id: string;
  name: string;
  skyTop: string;
  skyBottom: string;
  gridColor: string;
  benchTop: string;
  benchMid: string;
  benchEdge: string;
  floorColorA: string;
  floorColorB: string;
  latheMetalA: string;
  latheMetalB: string;
  bannerBg: string;
  bannerText: string;
  bannerBorder: string;
  accentKind: 'clouds' | 'stars' | 'confetti' | 'dots';
}

export const OUTER_TEXTURES: OuterTexture[] = [
  {
    id: 'casca_clara',
    name: 'Tronco Natural',
    swatchTop: '#b68352',
    swatchBottom: '#7e5430',
    shavingColors: ['#f3d49b', '#e7be7c', '#d5a361'],
  },
  {
    id: 'betula',
    name: 'Bétula Clara',
    swatchTop: '#f3e5cf',
    swatchBottom: '#d8c2a0',
    shavingColors: ['#fff5e4', '#f4e2c5', '#e4ca9f'],
  },
  {
    id: 'arco_bruto',
    name: 'Bloco Arco-Íris',
    swatchTop: '#f472b6',
    swatchBottom: '#38bdf8',
    shavingColors: ['#fda4af', '#fde047', '#67e8f9', '#86efac'],
  },
  {
    id: 'lavanda_magica',
    name: 'Bloco Lilás Mágico',
    swatchTop: '#c4b5fd',
    swatchBottom: '#8b5cf6',
    shavingColors: ['#ddd6fe', '#f5d0fe', '#bfdbfe'],
  },
];

export const INNER_TEXTURES: InnerTexture[] = [
  {
    id: 'arco_iris',
    name: 'Arco-Íris Vibrante',
    shortDesc: 'Listras alegres e coloridas que brilham ao girar',
    swatchColors: ['#fb7185', '#fbbf24', '#38bdf8'],
    primaryRgb: [250, 204, 21],
    secondaryRgb: [56, 189, 248],
    accentRgb: [244, 63, 94],
    pattern: 'rainbow',
  },
  {
    id: 'pinho_mel',
    name: 'Pinho & Mel',
    shortDesc: 'Madeira clara de brinquedo educativo Montessori',
    swatchColors: ['#fde68a', '#f59e0b', '#d97706'],
    primaryRgb: [251, 224, 152],
    secondaryRgb: [232, 168, 92],
    accentRgb: [245, 130, 68],
    pattern: 'grain',
  },
  {
    id: 'pastel_candy',
    name: 'Pastel Candy',
    shortDesc: 'Tons doces de morango, menta e azul bebê',
    swatchColors: ['#f9a8d4', '#a7f3d0', '#bae6fd'],
    primaryRgb: [147, 213, 250],
    secondaryRgb: [167, 243, 208],
    accentRgb: [249, 168, 212],
    pattern: 'pastel-stripes',
  },
  {
    id: 'confete',
    name: 'Confete Terrazzo',
    shortDesc: 'Base creme com pintinhas coloridas divertidas',
    swatchColors: ['#fef3c7', '#fb7185', '#34d399'],
    primaryRgb: [254, 243, 215],
    secondaryRgb: [253, 230, 178],
    accentRgb: [251, 113, 133],
    pattern: 'terrazzo',
  },
  {
    id: 'oceano',
    name: 'Oceano & Sol',
    shortDesc: 'Turquesa tropical, coral vibrante e areia dourada',
    swatchColors: ['#2dd4bf', '#0ea5e9', '#fb923c'],
    primaryRgb: [45, 212, 191],
    secondaryRgb: [251, 191, 116],
    accentRgb: [251, 113, 84],
    pattern: 'ocean-bands',
  },
  {
    id: 'cerejeira',
    name: 'Cerejeira & Nogueira',
    shortDesc: 'Madeira artesanal quente em dois tons clássicos',
    swatchColors: ['#e07a5f', '#9c5234', '#f2cc8f'],
    primaryRgb: [235, 165, 110],
    secondaryRgb: [244, 204, 143],
    accentRgb: [204, 98, 68],
    pattern: 'grain',
  },
];

export const STUDIO_THEMES: StudioTheme[] = [
  {
    id: 'ceu',
    name: 'Céu & Nuvens',
    skyTop: '#bae6fd',
    skyBottom: '#e0f2fe',
    gridColor: 'rgba(255, 255, 255, 0.35)',
    benchTop: '#fde68a',
    benchMid: '#f5b963',
    benchEdge: '#d98c38',
    floorColorA: '#fff3db',
    floorColorB: '#fbe4bc',
    latheMetalA: '#38bdf8',
    latheMetalB: '#0284c7',
    bannerBg: 'rgba(255, 255, 255, 0.92)',
    bannerText: '#0f172a',
    bannerBorder: '#7dd3fc',
    accentKind: 'clouds',
  },
  {
    id: 'menta',
    name: 'Oficina Menta',
    skyTop: '#a7f3d0',
    skyBottom: '#d1fae5',
    gridColor: 'rgba(255, 255, 255, 0.35)',
    benchTop: '#fed7aa',
    benchMid: '#f4a86e',
    benchEdge: '#c8773f',
    floorColorA: '#fef3c7',
    floorColorB: '#fde68a',
    latheMetalA: '#34d399',
    latheMetalB: '#059669',
    bannerBg: 'rgba(255, 255, 255, 0.92)',
    bannerText: '#064e3b',
    bannerBorder: '#6ee7b7',
    accentKind: 'dots',
  },
  {
    id: 'arcoiris_quarto',
    name: 'Quarto Pastel',
    skyTop: '#fbcfe8',
    skyBottom: '#fef3c7',
    gridColor: 'rgba(255, 255, 255, 0.32)',
    benchTop: '#fff1f2',
    benchMid: '#fecdd3',
    benchEdge: '#fb7185',
    floorColorA: '#fffbeb',
    floorColorB: '#fef3c7',
    latheMetalA: '#f472b6',
    latheMetalB: '#db2777',
    bannerBg: 'rgba(255, 255, 255, 0.94)',
    bannerText: '#831843',
    bannerBorder: '#f9a8d4',
    accentKind: 'confetti',
  },
  {
    id: 'espaco',
    name: 'Noite Estrelada',
    skyTop: '#1e1b4b',
    skyBottom: '#312e81',
    gridColor: 'rgba(165, 180, 252, 0.14)',
    benchTop: '#93c5fd',
    benchMid: '#60a5fa',
    benchEdge: '#3b82f6',
    floorColorA: '#1e293b',
    floorColorB: '#0f172a',
    latheMetalA: '#fbbf24',
    latheMetalB: '#d97706',
    bannerBg: 'rgba(30, 27, 75, 0.9)',
    bannerText: '#fef9c3',
    bannerBorder: '#818cf8',
    accentKind: 'stars',
  },
];

function rng(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const outerCanvasCache = new Map<string, HTMLCanvasElement>();

export function getOuterTextureCanvas(id: string): HTMLCanvasElement {
  const existing = outerCanvasCache.get(id);
  if (existing) return existing;

  const c = document.createElement('canvas');
  c.width = 400;
  c.height = 240;
  const g = c.getContext('2d')!;
  const r = rng(id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0) * 31, 17));

  if (id === 'betula') {
    g.fillStyle = '#efe1ca';
    g.fillRect(0, 0, 400, 240);
    for (let i = 0; i < 650; i++) {
      g.fillStyle = `rgba(${210 + ((r() * 35) | 0)},${185 + ((r() * 30) | 0)},${145 + ((r() * 30) | 0)},${0.18 + r() * 0.2})`;
      g.fillRect(r() * 400, r() * 240, 10 + r() * 36, 2 + r() * 4);
    }
    for (let i = 0; i < 95; i++) {
      const x = r() * 400;
      const y = r() * 240;
      g.fillStyle = `rgba(115, 86, 60, ${0.22 + r() * 0.25})`;
      g.fillRect(x, y, 8 + r() * 22, 1.5 + r() * 2.5);
    }
  } else if (id === 'arco_bruto') {
    const stripes = ['#fda4af', '#fdba74', '#fde047', '#86efac', '#7dd3fc', '#c4b5fd'];
    const bandW = 400 / stripes.length;
    stripes.forEach((col, idx) => {
      g.fillStyle = col;
      g.fillRect(idx * bandW, 0, bandW + 2, 240);
    });
    for (let i = 0; i < 450; i++) {
      g.fillStyle = `rgba(255,255,255,${0.12 + r() * 0.16})`;
      g.fillRect(r() * 400, r() * 240, 12 + r() * 32, 2 + r() * 4);
    }
  } else if (id === 'lavanda_magica') {
    const gr = g.createLinearGradient(0, 0, 400, 0);
    gr.addColorStop(0, '#c4b5fd');
    gr.addColorStop(0.5, '#ddd6fe');
    gr.addColorStop(1, '#a78bfa');
    g.fillStyle = gr;
    g.fillRect(0, 0, 400, 240);
    for (let i = 0; i < 180; i++) {
      g.fillStyle = `rgba(255,255,255,${0.18 + r() * 0.25})`;
      g.beginPath();
      g.arc(r() * 400, r() * 240, 1.5 + r() * 3.5, 0, Math.PI * 2);
      g.fill();
    }
  } else {
    // casca_clara
    g.fillStyle = '#9f7045';
    g.fillRect(0, 0, 400, 240);
    for (let i = 0; i < 820; i++) {
      g.fillStyle = `rgba(${170 + ((r() * 50) | 0)},${125 + ((r() * 40) | 0)},${75 + ((r() * 30) | 0)},${0.18 + r() * 0.22})`;
      g.fillRect(r() * 400, r() * 240, 6 + r() * 28, 2 + r() * 5);
    }
    for (let i = 0; i < 200; i++) {
      let x = r() * 400;
      let y = r() * 240;
      g.beginPath();
      g.moveTo(x, y);
      const n = 3 + ((r() * 4) | 0);
      for (let j = 0; j < n; j++) {
        x += 6 + r() * 14;
        y += (r() - 0.5) * 8;
        g.lineTo(x, y);
      }
      g.strokeStyle = `rgba(65,38,18,${0.32 + r() * 0.3})`;
      g.lineWidth = 0.9 + r() * 1.2;
      g.stroke();
    }
  }

  outerCanvasCache.set(id, c);
  return c;
}
