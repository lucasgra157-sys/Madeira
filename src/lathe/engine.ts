import { LatheModel, sampleModelProfile } from './models';
import {
  getOuterTextureCanvas,
  InnerTexture,
  OuterTexture,
  StudioTheme,
} from './textures';

export type VideoAspect = '9:16' | '16:9';

export interface RenderOptions {
  aspect: VideoAspect;
  model: LatheModel;
  outerTexture: OuterTexture;
  innerTexture: InnerTexture;
  studioTheme: StudioTheme;
  showTitleOverlay: boolean;
  channelName: string;
}

interface ShavingParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  len: number;
  wd: number;
  color: string;
  floor: number;
  rest: boolean;
  age: number;
}

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  size: number;
  color: string;
  age: number;
  life: number;
}

const XA = 40;
const XB = 440;
const R0 = 116;
const AX_LOCAL = 360; // local y-axis in 480-wide stage space
const NB = 12;

function computeBandColors(base: [number, number, number]): string[] {
  const out: string[] = [];
  for (let k = 0; k < NB; k++) {
    const u = -1 + (2 * (k + 0.5)) / NB;
    const b = 0.64 + 0.52 * Math.exp(-Math.pow((u + 0.32) / 0.56, 2));
    out.push(
      `rgb(${Math.min(255, (base[0] * b) | 0)},${Math.min(255, (base[1] * b) | 0)},${Math.min(255, (base[2] * b) | 0)})`
    );
  }
  return out;
}

const RAINBOW_RGBS: Array<[number, number, number]> = [
  [244, 63, 94],   // coral red
  [251, 146, 60],  // sunny orange
  [250, 204, 21],  // marigold yellow
  [52, 211, 153],  // mint green
  [56, 189, 248],  // sky blue
  [167, 139, 250], // soft violet
];

const PASTEL_RGBS: Array<[number, number, number]> = [
  [249, 168, 212],
  [253, 230, 138],
  [167, 243, 208],
  [186, 230, 253],
  [221, 214, 254],
];

const OCEAN_RGBS: Array<[number, number, number]> = [
  [45, 212, 191],
  [56, 189, 248],
  [253, 224, 152],
  [251, 113, 84],
];

const CONFETTI_COLORS = ['#fb7185', '#fbbf24', '#34d399', '#38bdf8', '#a78bfa', '#f472b6'];

export class LatheSimulation {
  public t = 0;
  public cur: Float32Array<ArrayBuffer> = new Float32Array(new ArrayBuffer(480 * 4));
  public target: Float32Array<ArrayBuffer>;
  public parts: ShavingParticle[] = [];
  public confetti: ConfettiParticle[] = [];
  public done = false;
  public doneAt = 0;
  public prog = 0;
  public cx = 190;
  public tip = AX_LOCAL + R0;
  public tool = 1;
  public idle0: { x: number; y: number } | null = null;
  public model: LatheModel;
  private outerTexture: OuterTexture;
  private bandCache = new Map<string, string[]>();

  constructor(model: LatheModel, outerTexture: OuterTexture) {
    this.model = model;
    this.outerTexture = outerTexture;
    this.target = sampleModelProfile(model);
    this.reset();
  }

  public setModel(model: LatheModel) {
    this.model = model;
    this.target = sampleModelProfile(model);
    this.reset();
  }

  public setOuterTexture(outerTexture: OuterTexture) {
    this.outerTexture = outerTexture;
  }

  public reset() {
    for (let x = 0; x < 480; x++) {
      this.cur[x] = x >= XA && x < XB ? R0 : 0;
    }
    this.t = 0;
    this.parts.length = 0;
    this.confetti.length = 0;
    this.done = false;
    this.doneAt = 0;
    this.prog = 0;
    this.cx = 220;
    this.tip = AX_LOCAL + R0 + 18;
    this.tool = 1;
    this.idle0 = null;
  }

  private cxAt(t: number): number {
    const dur = this.model.carveSeconds;
    const u = Math.min(1, t / dur);
    // 3 structured passes across [46..432] so every part of the model is carved smoothly
    if (u < 0.34) {
      // Roughing pass: center -> right -> left
      const k = u / 0.34;
      if (k < 0.45) return 220 + (428 - 220) * (k / 0.45);
      return 428 - (428 - 46) * ((k - 0.45) / 0.55);
    }
    if (u < 0.72) {
      // Shaping pass: left -> right -> left
      const k = (u - 0.34) / 0.38;
      if (k < 0.5) return 46 + (430 - 46) * (k / 0.5);
      return 430 - (430 - 46) * ((k - 0.5) / 0.5);
    }
    // Detail finishing pass: gentle sweep
    const k = (u - 0.72) / 0.28;
    if (k < 0.5) return 46 + (430 - 46) * (k / 0.5);
    return 430 - (430 - 48) * ((k - 0.5) / 0.5);
  }

  private spawnShavings(n: number, x: number, y: number, w: number) {
    const colors = this.outerTexture.shavingColors;
    for (let i = 0; i < n && this.parts.length < 380; i++) {
      this.parts.push({
        x: x + (Math.random() - 0.5) * w * 1.4,
        y: y + Math.random() * 6,
        vx: (Math.random() - 0.5) * 120,
        vy: 30 + Math.random() * 145,
        rot: Math.random() * 6.28,
        vr: (Math.random() - 0.5) * 14,
        len: 7 + Math.random() * 11,
        wd: 3.5 + Math.random() * 4,
        color: colors[(Math.random() * colors.length) | 0],
        floor: AX_LOCAL + R0 + 48 + Math.random() * 95,
        rest: false,
        age: 0,
      });
    }
  }

  private spawnConfetti() {
    for (let i = 0; i < 48; i++) {
      const x = 80 + Math.random() * 320;
      const y = AX_LOCAL - 20 + (Math.random() - 0.5) * 50;
      this.confetti.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 220,
        vy: -140 - Math.random() * 170,
        rot: Math.random() * 6.28,
        vr: (Math.random() - 0.5) * 12,
        size: 6 + Math.random() * 6,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        age: 0,
        life: 2.2 + Math.random() * 1.2,
      });
    }
  }

  public step(dt: number, loopAfterDone = true): { justFinished: boolean; carvedAmount: number } {
    this.t += dt;
    let justFinished = false;
    let removed = 0;
    const cur = this.cur;
    const target = this.target;
    const dur = this.model.carveSeconds;

    if (!this.done) {
      const ratio = this.t / dur;
      const tool = ratio < 0.34 ? 1 : ratio < 0.72 ? 2 : 0;
      this.tool = tool;
      const w = [18, 28, 22][tool];
      const rate = [145, 220, 175][tool];

      const targetCx = this.cxAt(this.t);
      this.cx += (targetCx - this.cx) * Math.min(1, dt * 10);

      const x0 = Math.max(XA, Math.floor(this.cx - w));
      const x1 = Math.min(XB - 1, Math.ceil(this.cx + w));

      for (let x = x0; x <= x1; x++) {
        // Leave slight safety margin in roughing pass so detail pass has material to shave
        const margin = tool === 1 ? 10 : tool === 2 ? 3 : 0;
        const fl = target[x] + margin;
        if (cur[x] > fl) {
          const n = Math.max(fl, cur[x] - rate * dt);
          removed += cur[x] - n;
          cur[x] = n;
        }
      }

      // If past nominal carve time, polish any straggler columns smoothly
      if (this.t >= dur - 0.8) {
        const polishRate = 180 * dt;
        for (let x = XA; x < XB; x++) {
          if (cur[x] > target[x]) {
            const n = Math.max(target[x], cur[x] - polishRate);
            removed += cur[x] - n;
            cur[x] = n;
          }
        }
      }

      const cxRounded = Math.max(XA, Math.min(XB - 1, Math.round(this.cx)));
      const tt = AX_LOCAL + Math.max(cur[cxRounded], 6) + 2;
      this.tip += (tt - this.tip) * Math.min(1, dt * 16);

      if (removed > 0.2) {
        this.spawnShavings(Math.min(3, Math.ceil(removed / 42)), this.cx, this.tip, w);
      }

      let need = 0;
      let rem = 0;
      let left = 0;
      for (let x = XA; x < XB; x++) {
        need += R0 - target[x];
        rem += R0 - cur[x];
        if (cur[x] > target[x] + 0.35) left++;
      }
      this.prog = need > 0 ? Math.min(1, rem / need) : 1;

      if (left === 0) {
        this.done = true;
        this.doneAt = this.t;
        this.prog = 1;
        this.idle0 = { x: this.cx, y: this.tip };
        this.spawnConfetti();
        justFinished = true;
      }
    } else {
      const u = this.t - this.doneAt;
      // Smoothly retract chisel down and out of frame during showcase
      const k = Math.min(1, u / 1.1);
      const ease = k * k * (3 - 2 * k);
      const startY = this.idle0 ? this.idle0.y : AX_LOCAL + 40;
      const startX = this.idle0 ? this.idle0.x : 240;
      this.cx = startX + (240 - startX) * ease;
      this.tip = startY + 260 * ease;

      if (loopAfterDone && u > 5.0) {
        this.reset();
      }
    }

    for (let i = this.parts.length - 1; i >= 0; i--) {
      const p = this.parts[i];
      if (!p.rest) {
        p.vy += 420 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rot += p.vr * dt;
        if (p.y > p.floor) {
          p.rest = true;
          p.vx = 0;
          p.vy = 0;
          p.vr = 0;
        }
      } else {
        p.age += dt;
        if (p.age > 3.5) this.parts.splice(i, 1);
      }
    }

    for (let i = this.confetti.length - 1; i >= 0; i--) {
      const c = this.confetti[i];
      c.age += dt;
      if (c.age >= c.life) {
        this.confetti.splice(i, 1);
        continue;
      }
      c.vy += 260 * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.rot += c.vr * dt;
    }

    return { justFinished, carvedAmount: removed };
  }

  private getBands(rgb: [number, number, number]): string[] {
    const key = rgb.join(',');
    let bands = this.bandCache.get(key);
    if (!bands) {
      bands = computeBandColors(rgb);
      this.bandCache.set(key, bands);
    }
    return bands;
  }

  private resolveColumnBands(x: number, inner: InnerTexture): string[] {
    if (inner.pattern === 'rainbow') {
      const idx = Math.floor(((x - 48) / 380) * RAINBOW_RGBS.length * 1.5) % RAINBOW_RGBS.length;
      return this.getBands(RAINBOW_RGBS[Math.max(0, idx)]);
    }
    if (inner.pattern === 'pastel-stripes') {
      const idx = Math.floor(((x - 48) / 380) * PASTEL_RGBS.length * 2) % PASTEL_RGBS.length;
      return this.getBands(PASTEL_RGBS[Math.max(0, idx)]);
    }
    if (inner.pattern === 'ocean-bands') {
      const idx = Math.floor(((x - 48) / 380) * OCEAN_RGBS.length * 1.8) % OCEAN_RGBS.length;
      return this.getBands(OCEAN_RGBS[Math.max(0, idx)]);
    }

    // Zone-based coloring (grain / terrazzo)
    const zone = this.model.zones.find((z) => x >= z.startX && x <= z.endX);
    const role = zone ? zone.role : 'primary';
    const rgb =
      role === 'accent'
        ? inner.accentRgb
        : role === 'secondary'
          ? inner.secondaryRgb
          : inner.primaryRgb;
    return this.getBands(rgb);
  }

  public render(ctx: CanvasRenderingContext2D, width: number, height: number, opts: RenderOptions) {
    const { studioTheme, innerTexture, outerTexture, showTitleOverlay, channelName } = opts;

    ctx.save();
    ctx.clearRect(0, 0, width, height);

    // 1. Background sky / studio wall
    const wallH = Math.round(height * 0.68);
    const skyGrad = ctx.createLinearGradient(0, 0, 0, wallH);
    skyGrad.addColorStop(0, studioTheme.skyTop);
    skyGrad.addColorStop(1, studioTheme.skyBottom);
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, wallH);

    // Soft craft grid
    ctx.strokeStyle = studioTheme.gridColor;
    ctx.lineWidth = Math.max(1, width * 0.0025);
    const gridStep = width * 0.11;
    for (let gx = gridStep * 0.5; gx < width; gx += gridStep) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, wallH);
      ctx.stroke();
    }
    for (let gy = gridStep * 0.5; gy < wallH; gy += gridStep) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(width, gy);
      ctx.stroke();
    }

    // Playful background elements (clouds, stars, dots, confetti)
    this.drawStudioBackdropAccents(ctx, width, wallH, studioTheme);

    // 2. Floor & wooden workbench
    const floorY = wallH;
    const floorGrad = ctx.createLinearGradient(0, floorY, 0, height);
    floorGrad.addColorStop(0, studioTheme.floorColorA);
    floorGrad.addColorStop(1, studioTheme.floorColorB);
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, floorY, width, height - floorY);

    // Workbench plank
    const benchH = Math.round(height * 0.075);
    const benchGrad = ctx.createLinearGradient(0, floorY, 0, floorY + benchH);
    benchGrad.addColorStop(0, studioTheme.benchTop);
    benchGrad.addColorStop(0.65, studioTheme.benchMid);
    benchGrad.addColorStop(1, studioTheme.benchEdge);
    ctx.fillStyle = benchGrad;
    ctx.fillRect(0, floorY, width, benchH);
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    ctx.fillRect(0, floorY + benchH, width, 4);

    // 3. Transform into 480-wide lathe coordinate space
    const isLandscape = opts.aspect === '16:9';
    const latheScale = isLandscape ? (width * 0.72) / 480 : width / 480;
    const offsetX = (width - 480 * latheScale) * 0.5;
    // Align lathe axis cleanly above workbench
    const targetAxisY = floorY - R0 * latheScale - benchH * 0.55;
    const offsetY = targetAxisY - AX_LOCAL * latheScale;

    ctx.save();
    ctx.translate(offsetX, offsetY);
    ctx.scale(latheScale, latheScale);

    // Cute painted lathe stand bolts on workbench
    for (const bx of [54, 426]) {
      ctx.fillStyle = studioTheme.latheMetalB;
      this.roundRect(ctx, bx - 16, AX_LOCAL + R0 + 18, 32, 34, 8);
      ctx.fill();
      ctx.fillStyle = studioTheme.latheMetalA;
      this.roundRect(ctx, bx - 11, AX_LOCAL + R0 + 22, 22, 12, 5);
      ctx.fill();
    }

    // Steel spinning shaft
    const shaftGrad = ctx.createLinearGradient(0, AX_LOCAL - 9, 0, AX_LOCAL + 9);
    shaftGrad.addColorStop(0, '#f1f5f9');
    shaftGrad.addColorStop(0.5, '#94a3b8');
    shaftGrad.addColorStop(1, '#475569');
    ctx.fillStyle = shaftGrad;
    ctx.fillRect(8, AX_LOCAL - 9, 464, 18);

    // Friendly rounded left headstock & right tailstock
    this.drawLatheEnds(ctx, studioTheme);

    // Carved wood columns
    const spinPhase = this.t * 10;
    for (let x = XA; x < XB; x++) {
      const r = this.cur[x];
      if (r < 0.4 || r >= R0 - 0.4) continue;
      const bands = this.resolveColumnBands(x, innerTexture);
      const colGrad = ctx.createLinearGradient(0, AX_LOCAL - r, 0, AX_LOCAL + r);
      for (let k = 0; k < NB; k++) {
        colGrad.addColorStop((k + 0.5) / NB, bands[k]);
      }
      colGrad.addColorStop(0, bands[0]);
      colGrad.addColorStop(1, bands[NB - 1]);
      ctx.fillStyle = colGrad;
      ctx.fillRect(x, AX_LOCAL - r, 1.15, 2 * r);

      // Subtle wood grain or terrazzo speckles spinning vertically
      if (innerTexture.pattern === 'terrazzo' && x % 7 === 0 && r > 10) {
        const dotY = AX_LOCAL + Math.sin(x * 1.7 + spinPhase) * (r * 0.72);
        ctx.fillStyle = CONFETTI_COLORS[(x / 7) % CONFETTI_COLORS.length | 0];
        ctx.beginPath();
        ctx.arc(x, dotY, 2.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (innerTexture.pattern === 'grain' && x % 5 === 0 && r > 12) {
        const ringY = AX_LOCAL + Math.sin(x * 0.25 + spinPhase * 0.6) * (r * 0.55);
        ctx.fillStyle = 'rgba(120, 65, 20, 0.14)';
        ctx.fillRect(x, ringY, 1.2, 2.5);
      }
    }

    // Uncarved outer material runs
    const runs: Array<[number, number]> = [];
    let s = -1;
    for (let x = XA; x <= XB; x++) {
      const isRaw = x < XB && this.cur[x] >= R0 - 0.4;
      if (isRaw && s < 0) s = x;
      if (!isRaw && s >= 0) {
        runs.push([s, x]);
        s = -1;
      }
    }

    if (runs.length) {
      const barkCanvas = getOuterTextureCanvas(outerTexture.id);
      ctx.save();
      ctx.beginPath();
      for (const run of runs) {
        ctx.rect(run[0], AX_LOCAL - R0, run[1] - run[0], 2 * R0);
      }
      ctx.clip();

      // Scroll bark vertically slightly to convey spinning!
      const scrollY = ((this.t * 140) % 240);
      ctx.drawImage(barkCanvas, XA, AX_LOCAL - R0 + scrollY - 240, XB - XA, 240);
      ctx.drawImage(barkCanvas, XA, AX_LOCAL - R0 + scrollY, XB - XA, 240);

      const shade = ctx.createLinearGradient(0, AX_LOCAL - R0, 0, AX_LOCAL + R0);
      shade.addColorStop(0, 'rgba(0,0,0,0.36)');
      shade.addColorStop(0.22, 'rgba(255,255,255,0.14)');
      shade.addColorStop(0.55, 'rgba(0,0,0,0)');
      shade.addColorStop(1, 'rgba(0,0,0,0.42)');
      ctx.fillStyle = shade;
      ctx.fillRect(XA, AX_LOCAL - R0, XB - XA, 2 * R0);
      ctx.restore();

      for (const run of runs) {
        ctx.fillStyle = '#fde68a';
        ctx.strokeStyle = 'rgba(45, 30, 15, 0.45)';
        ctx.lineWidth = 1.4;
        if (run[0] > XA) {
          ctx.fillRect(run[0], AX_LOCAL - R0, 3.5, 2 * R0);
        }
        if (run[1] < XB) {
          ctx.fillRect(run[1] - 3.5, AX_LOCAL - R0, 3.5, 2 * R0);
        }
      }
    }

    // Soft dashed guide silhouette while carving, crisp smooth outline when done
    ctx.save();
    ctx.strokeStyle = this.done ? 'rgba(30, 41, 59, 0.72)' : 'rgba(30, 41, 59, 0.32)';
    ctx.lineWidth = this.done ? 2.1 : 1.5;
    if (!this.done) ctx.setLineDash([5, 5]);
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(48, AX_LOCAL - this.target[48]);
    for (let x = 48; x <= 428; x++) ctx.lineTo(x, AX_LOCAL - this.target[x]);
    for (let x = 428; x >= 48; x--) ctx.lineTo(x, AX_LOCAL + this.target[x]);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();

    // Cheerful pastel-handled chisel
    if (!this.done || this.tip < AX_LOCAL + 220) {
      const jit = !this.done && this.t > 0 ? Math.sin(this.t * 62) * 0.7 : 0;
      this.drawKidsChisel(ctx, this.tool, this.cx, this.tip + jit);
    }

    // Flying wood curls
    for (const p of this.parts) {
      const a = p.rest ? Math.max(0, 1 - Math.max(0, p.age - 1.5) / 2) : 1;
      if (a <= 0) continue;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      this.roundRect(ctx, -p.len / 2, -p.wd / 2, p.len, p.wd, 2);
      ctx.fill();
      ctx.restore();
    }

    // Celebration confetti when piece finishes
    for (const c of this.confetti) {
      const alpha = Math.max(0, 1 - c.age / c.life);
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.rot);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = c.color;
      this.roundRect(ctx, -c.size / 2, -c.size / 3, c.size, c.size * 0.66, 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore(); // end lathe space

    // 4. Optional Kids Channel Story Banner (NO game scores, NO coins, NO game HUD!)
    if (showTitleOverlay) {
      this.drawKidsBanner(ctx, width, height, opts);
    }

    ctx.restore();
  }

  private drawStudioBackdropAccents(
    ctx: CanvasRenderingContext2D,
    width: number,
    wallH: number,
    theme: StudioTheme
  ) {
    ctx.save();
    if (theme.accentKind === 'clouds') {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      const drift = (this.t * 8) % (width + 180);
      const clouds = [
        { x: (drift - 90) % (width + 160), y: wallH * 0.22, s: width * 0.08 },
        { x: ((drift + width * 0.55) % (width + 160)) - 60, y: wallH * 0.14, s: width * 0.065 },
      ];
      for (const cl of clouds) {
        ctx.beginPath();
        ctx.arc(cl.x, cl.y, cl.s * 0.55, 0, Math.PI * 2);
        ctx.arc(cl.x + cl.s * 0.55, cl.y - cl.s * 0.15, cl.s * 0.65, 0, Math.PI * 2);
        ctx.arc(cl.x + cl.s * 1.15, cl.y, cl.s * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (theme.accentKind === 'stars') {
      for (let i = 0; i < 18; i++) {
        const sx = ((i * 97) % 100) * 0.01 * width;
        const sy = ((i * 53) % 75) * 0.01 * wallH;
        const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(this.t * 2 + i));
        ctx.fillStyle = `rgba(254, 240, 138, ${twinkle.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 2 + (i % 3), 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      const colors = ['rgba(255,255,255,0.45)', 'rgba(251,191,36,0.22)', 'rgba(56,189,248,0.22)'];
      for (let i = 0; i < 14; i++) {
        const dx = ((i * 83 + 25) % 94) * 0.01 * width;
        const dy = ((i * 47 + 15) % 78) * 0.01 * wallH;
        ctx.fillStyle = colors[i % colors.length];
        ctx.beginPath();
        ctx.arc(dx, dy, 4 + (i % 4) * 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  private drawLatheEnds(ctx: CanvasRenderingContext2D, theme: StudioTheme) {
    // Left headstock chuck
    const lg = ctx.createLinearGradient(0, AX_LOCAL - 64, 0, AX_LOCAL + 64);
    lg.addColorStop(0, theme.latheMetalA);
    lg.addColorStop(1, theme.latheMetalB);
    ctx.fillStyle = lg;
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.28)';
    ctx.lineWidth = 2;
    this.roundRect(ctx, 4, AX_LOCAL - 64, 34, 128, 12);
    ctx.fill();
    ctx.stroke();

    // Right tailstock cone
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.moveTo(440, AX_LOCAL - 11);
    ctx.lineTo(458, AX_LOCAL - 48);
    ctx.lineTo(476, AX_LOCAL - 56);
    ctx.lineTo(476, AX_LOCAL + 56);
    ctx.lineTo(458, AX_LOCAL + 48);
    ctx.lineTo(440, AX_LOCAL + 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  private drawKidsChisel(ctx: CanvasRenderingContext2D, type: number, x: number, y: number) {
    ctx.save();
    ctx.translate(x, y);
    const len = 84;
    const bladeGrad = ctx.createLinearGradient(-18, 0, 18, 0);
    bladeGrad.addColorStop(0, '#f8fafc');
    bladeGrad.addColorStop(0.5, '#cbd5e1');
    bladeGrad.addColorStop(1, '#94a3b8');

    ctx.fillStyle = bladeGrad;
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
    ctx.lineWidth = 1.6;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    if (type === 0) {
      ctx.moveTo(-11, 14);
      ctx.quadraticCurveTo(-11, 0, 0, 0);
      ctx.quadraticCurveTo(11, 0, 11, 14);
      ctx.lineTo(9, len);
      ctx.lineTo(-9, len);
    } else if (type === 1) {
      ctx.moveTo(-19, 3);
      ctx.lineTo(-17, 0);
      ctx.lineTo(17, 0);
      ctx.lineTo(19, 3);
      ctx.lineTo(12, len);
      ctx.lineTo(-12, len);
    } else {
      ctx.moveTo(0, 0);
      ctx.lineTo(11, 26);
      ctx.lineTo(9, len);
      ctx.lineTo(-9, len);
      ctx.lineTo(-11, 26);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cheerful painted handle matching tool type
    const handleColors = [
      ['#38bdf8', '#0284c7'], // Sky blue detail chisel
      ['#fbbf24', '#d97706'], // Sunny yellow roughing gouge
      ['#fb7185', '#e11d48'], // Coral pink shaping chisel
    ][type];

    ctx.fillStyle = '#e2e8f0';
    this.roundRect(ctx, -14, len, 28, 11, 4);
    ctx.fill();
    ctx.stroke();

    const hg = ctx.createLinearGradient(-17, 0, 17, 0);
    hg.addColorStop(0, handleColors[0]);
    hg.addColorStop(1, handleColors[1]);
    ctx.fillStyle = hg;
    this.roundRect(ctx, -17, len + 9, 34, 88, 14);
    ctx.fill();
    ctx.stroke();

    // Cute white highlight stripe on handle
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    this.roundRect(ctx, -10, len + 20, 6, 62, 3);
    ctx.fill();

    ctx.restore();
  }

  private drawKidsBanner(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    opts: RenderOptions
  ) {
    const isLandscape = opts.aspect === '16:9';
    const padX = isLandscape ? width * 0.24 : width * 0.08;
    const bw = width - padX * 2;
    const bh = isLandscape ? height * 0.13 : height * 0.082;
    const by = isLandscape ? height * 0.045 : height * 0.055;

    ctx.save();
    ctx.fillStyle = opts.studioTheme.bannerBg;
    ctx.strokeStyle = opts.studioTheme.bannerBorder;
    ctx.lineWidth = Math.max(2, width * 0.005);
    this.roundRect(ctx, padX, by, bw, bh, bh * 0.38);
    ctx.fill();
    ctx.stroke();

    const title = this.done
      ? `Prontinho! ${opts.model.name}`
      : `Esculpindo: ${opts.model.name}`;
    const fontSize = Math.round(bh * 0.42);
    ctx.font = `700 ${fontSize}px "Fredoka", "Nunito", sans-serif`;
    ctx.fillStyle = opts.studioTheme.bannerText;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, width / 2, by + bh * 0.52);

    if (opts.channelName.trim()) {
      const tagFont = Math.round(height * (isLandscape ? 0.032 : 0.02));
      ctx.font = `700 ${tagFont}px "Fredoka", "Nunito", sans-serif`;
      ctx.fillStyle =
        opts.studioTheme.id === 'espaco'
          ? 'rgba(248, 250, 252, 0.78)'
          : 'rgba(15, 23, 42, 0.62)';
      ctx.textAlign = 'center';
      ctx.fillText(opts.channelName.trim(), width / 2, height - tagFont * 1.35);
    }
    ctx.restore();
  }

  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number
  ) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }
}

export function renderFinishedThumbnail(opts: Omit<RenderOptions, 'aspect'>): string {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 360;
  const ctx = canvas.getContext('2d')!;

  const sim = new LatheSimulation(opts.model, opts.outerTexture);
  // Instantly snap cur to target (finished piece)
  for (let x = 0; x < 480; x++) {
    sim.cur[x] = sim.target[x];
  }
  sim.done = true;
  sim.prog = 1;
  sim.tip = AX_LOCAL + 260;

  sim.render(ctx, 640, 360, {
    ...opts,
    aspect: '16:9',
    showTitleOverlay: false,
  });

  return canvas.toDataURL('image/jpeg', 0.9);
}
