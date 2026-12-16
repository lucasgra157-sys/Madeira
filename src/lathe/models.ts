export interface LatheModel {
  id: string;
  name: string;
  englishName: string;
  category: 'Brinquedos' | 'Espaço & Aventura' | 'Natureza' | 'Comidinhas';
  shortDesc: string;
  kidsHook: string;
  /** [x, radius] pairs within x = [48..428], radius = [0..112] */
  profile: Array<[number, number]>;
  /** Optional x-coordinate boundaries splitting the piece into color zones (e.g. cap vs stem) */
  zones: Array<{ startX: number; endX: number; role: 'primary' | 'secondary' | 'accent' }>;
  /** Estimated carve duration in seconds at 1x speed */
  carveSeconds: number;
}

export const LATHE_MODELS: LatheModel[] = [
  {
    id: 'piao',
    name: 'Pião Colorido',
    englishName: 'Spinning Top',
    category: 'Brinquedos',
    shortDesc: 'Brinquedo clássico com ponta fina e corpo arredondado',
    kidsHook: 'Um pião giratório super divertido com faixas coloridas',
    carveSeconds: 18,
    profile: [
      [48, 0],
      [54, 14],
      [64, 24],
      [76, 18],
      [90, 16],
      [108, 34],
      [132, 68],
      [158, 92],
      [186, 102],
      [216, 100],
      [246, 86],
      [278, 66],
      [314, 46],
      [352, 30],
      [388, 17],
      [414, 8],
      [428, 0],
    ],
    zones: [
      { startX: 48, endX: 108, role: 'accent' },
      { startX: 108, endX: 278, role: 'primary' },
      { startX: 278, endX: 428, role: 'secondary' },
    ],
  },
  {
    id: 'foguete',
    name: 'Foguete Espacial',
    englishName: 'Space Rocket',
    category: 'Espaço & Aventura',
    shortDesc: 'Nave com bico pontiagudo, janelinha central e propulsor',
    kidsHook: 'Decolagem criativa esculpindo um foguete espacial de madeira',
    carveSeconds: 19,
    profile: [
      [48, 0],
      [66, 16],
      [92, 36],
      [122, 54],
      [154, 66],
      [172, 68],
      [174, 74],
      [184, 74],
      [186, 68],
      [274, 68],
      [276, 76],
      [292, 76],
      [304, 60],
      [338, 86],
      [352, 88],
      [356, 52],
      [380, 44],
      [406, 56],
      [422, 34],
      [428, 0],
    ],
    zones: [
      { startX: 48, endX: 172, role: 'accent' },
      { startX: 172, endX: 304, role: 'primary' },
      { startX: 304, endX: 428, role: 'secondary' },
    ],
  },
  {
    id: 'cogumelo',
    name: 'Cogumelo Mágico',
    englishName: 'Storybook Mushroom',
    category: 'Natureza',
    shortDesc: 'Chapéu bem redondinho de conto de fadas e caule suave',
    kidsHook: 'Um cogumelo encantado direto da floresta das histórias',
    carveSeconds: 18,
    profile: [
      [48, 0],
      [56, 28],
      [74, 62],
      [100, 88],
      [130, 102],
      [162, 106],
      [188, 102],
      [204, 92],
      [206, 44],
      [226, 38],
      [268, 36],
      [318, 42],
      [364, 52],
      [398, 56],
      [416, 48],
      [426, 22],
      [428, 0],
    ],
    zones: [
      { startX: 48, endX: 205, role: 'accent' },
      { startX: 205, endX: 428, role: 'secondary' },
    ],
  },
  {
    id: 'sorvete',
    name: 'Sorvete de Casquinha',
    englishName: 'Ice Cream Cone',
    category: 'Comidinhas',
    shortDesc: 'Duas bolas cremosas no topo e casquinha crocante',
    kidsHook: 'Sorvete de madeira colorido que parece uma delícia',
    carveSeconds: 19,
    profile: [
      [48, 0],
      [56, 24],
      [70, 48],
      [90, 62],
      [112, 64],
      [126, 52],
      [136, 66],
      [158, 82],
      [184, 86],
      [202, 74],
      [206, 82],
      [220, 82],
      [224, 68],
      [272, 54],
      [320, 40],
      [368, 26],
      [408, 12],
      [428, 0],
    ],
    zones: [
      { startX: 48, endX: 130, role: 'accent' },
      { startX: 130, endX: 222, role: 'primary' },
      { startX: 222, endX: 428, role: 'secondary' },
    ],
  },
  {
    id: 'castelo',
    name: 'Torre de Castelo',
    englishName: 'Castle Tower',
    category: 'Espaço & Aventura',
    shortDesc: 'Telhado cônico de conto de fadas com muralha e base firme',
    kidsHook: 'Construa uma torre de castelo mágico passo a passo',
    carveSeconds: 20,
    profile: [
      [48, 0],
      [62, 8],
      [96, 26],
      [134, 48],
      [172, 74],
      [186, 82],
      [188, 56],
      [204, 56],
      [206, 70],
      [224, 70],
      [226, 54],
      [326, 54],
      [328, 66],
      [350, 66],
      [356, 78],
      [392, 82],
      [414, 78],
      [424, 42],
      [428, 0],
    ],
    zones: [
      { startX: 48, endX: 187, role: 'accent' },
      { startX: 187, endX: 350, role: 'primary' },
      { startX: 350, endX: 428, role: 'secondary' },
    ],
  },
  {
    id: 'boneco',
    name: 'Bonequinho Amigo',
    englishName: 'Wooden Peg Doll',
    category: 'Brinquedos',
    shortDesc: 'Bonequinho pedagógico estilo Montessori com chapéu e golinha',
    kidsHook: 'Um amiguinho de madeira estilo Montessori super fofo',
    carveSeconds: 18,
    profile: [
      [48, 0],
      [56, 22],
      [72, 42],
      [92, 50],
      [114, 48],
      [132, 36],
      [142, 24],
      [150, 24],
      [156, 36],
      [168, 42],
      [172, 34],
      [216, 48],
      [288, 58],
      [360, 62],
      [398, 62],
      [416, 52],
      [426, 20],
      [428, 0],
    ],
    zones: [
      { startX: 48, endX: 150, role: 'secondary' },
      { startX: 150, endX: 216, role: 'accent' },
      { startX: 216, endX: 428, role: 'primary' },
    ],
  },
  {
    id: 'maca',
    name: 'Maçã da Floresta',
    englishName: 'Wooden Toy Apple',
    category: 'Comidinhas',
    shortDesc: 'Cabinho delicado e frutinha bem redonda e brilhante',
    kidsHook: 'Uma maçã colorida e lisinha para brincar de casinha',
    carveSeconds: 17,
    profile: [
      [48, 0],
      [54, 14],
      [70, 12],
      [96, 10],
      [108, 12],
      [114, 38],
      [128, 68],
      [154, 92],
      [192, 104],
      [240, 106],
      [292, 100],
      [340, 86],
      [380, 64],
      [408, 36],
      [424, 12],
      [428, 0],
    ],
    zones: [
      { startX: 48, endX: 112, role: 'secondary' },
      { startX: 112, endX: 428, role: 'accent' },
    ],
  },
  {
    id: 'farol',
    name: 'Farol do Mar',
    englishName: 'Coastal Lighthouse',
    category: 'Espaço & Aventura',
    shortDesc: 'Cúpula iluminada e torre listrada à beira-mar',
    kidsHook: 'Um farol colorido para guiar os barquinhos na aventura',
    carveSeconds: 19,
    profile: [
      [48, 0],
      [58, 12],
      [76, 30],
      [94, 34],
      [102, 26],
      [134, 26],
      [138, 46],
      [152, 46],
      [156, 34],
      [220, 44],
      [290, 56],
      [360, 68],
      [386, 72],
      [390, 84],
      [414, 84],
      [424, 44],
      [428, 0],
    ],
    zones: [
      { startX: 48, endX: 102, role: 'accent' },
      { startX: 102, endX: 154, role: 'secondary' },
      { startX: 154, endX: 428, role: 'primary' },
    ],
  },
  {
    id: 'trofeu',
    name: 'Taça Estrela',
    englishName: 'Star Cup Trophy',
    category: 'Brinquedos',
    shortDesc: 'Taça elegante com curvas suaves e pedestal brilhante',
    kidsHook: 'Um troféu especial para celebrar todas as conquistas',
    carveSeconds: 19,
    profile: [
      [48, 0],
      [52, 74],
      [76, 74],
      [112, 68],
      [156, 54],
      [196, 36],
      [226, 22],
      [252, 20],
      [268, 32],
      [284, 32],
      [300, 22],
      [338, 22],
      [360, 44],
      [386, 66],
      [412, 70],
      [424, 42],
      [428, 0],
    ],
    zones: [
      { startX: 48, endX: 250, role: 'accent' },
      { startX: 250, endX: 350, role: 'secondary' },
      { startX: 350, endX: 428, role: 'primary' },
    ],
  },
];

export function sampleModelProfile(model: LatheModel): Float32Array<ArrayBuffer> {
  const target = new Float32Array(new ArrayBuffer(480 * 4));
  const prof = model.profile;
  const minX = prof[0][0];
  const maxX = prof[prof.length - 1][0];
  for (let x = 0; x < 480; x++) {
    if (x < minX || x > maxX) {
      target[x] = 0;
      continue;
    }
    for (let i = 0; i < prof.length - 1; i++) {
      const a = prof[i];
      const b = prof[i + 1];
      if (x >= a[0] && x <= b[0]) {
        const k = (x - a[0]) / Math.max(1, b[0] - a[0]);
        // Smooth cosine interpolation for organic kids-toy silhouette
        const s = 0.5 - 0.5 * Math.cos(Math.PI * k);
        const linear = a[1] + (b[1] - a[1]) * k;
        target[x] = linear * 0.65 + (a[1] + (b[1] - a[1]) * s) * 0.35;
        break;
      }
    }
  }
  return target;
}

export function buildModelSvgPath(model: LatheModel, width = 120, height = 56): string {
  const cy = height / 2;
  const scaleX = width / 420;
  const scaleY = (height * 0.43) / 110;
  const pts = model.profile;
  if (!pts.length) return '';
  const top: string[] = [];
  const bottom: string[] = [];
  for (let i = 0; i < pts.length; i++) {
    const px = ((pts[i][0] - 28) * scaleX).toFixed(1);
    const pyTop = (cy - pts[i][1] * scaleY).toFixed(1);
    const pyBot = (cy + pts[i][1] * scaleY).toFixed(1);
    top.push(`${i === 0 ? 'M' : 'L'}${px},${pyTop}`);
    bottom.unshift(`L${px},${pyBot}`);
  }
  return `${top.join(' ')} ${bottom.join(' ')} Z`;
}
