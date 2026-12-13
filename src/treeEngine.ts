import QRCode from 'qrcode';
import { PLAIN_PRESET, type TreePreset } from './presets';

const enum PointType {
  Foliage = 0,
  Ornament = 1,
  Light = 2,
  Garland = 3,
  SnowCap = 4,
  Trunk = 5,
  Lace = 6,
  GroundLight = 7,
  GroundDark = 8,
  GroundOuter = 9,
  Bauble = 12,
  BaubleCap = 13,
}

interface CloudPoint {
  x: number;
  y: number;
  z: number;
  gx: number;
  gz: number;
  nx: number;
  ny: number;
  nz: number;
  type: PointType;
  colorIdx: number;
  phase: number;
  isFinder: boolean;
}

interface StarDot {
  u: number;
  v: number;
  glyph: string;
  phase: number;
}

interface SnowFlake {
  u: number;
  v: number;
  speed: number;
  sway: number;
  phase: number;
  glyph: string;
}

export interface QRMatrixData {
  size: number;
  modules: Uint8Array;
  finderMask: Uint8Array;
}

const RAMP_STD = '@@@%%##**+=-:. ';
const RAMP_DOTS = '●●•••∙··. ';
const RAMP_GLITCH = '█▓▒░#%@*+=-:. ';
const RAMP_BAUBLE = '@*%+Oo. ';
const STAR_RAMP = '@@@@%%%##*';

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function hashString(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function hash3(a: number, b: number, c: number): number {
  let h = (a * 374761393 + b * 668265263 + c * 2147483647) >>> 0;
  h = ((h ^ (h >>> 13)) * 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clamp(v: number, lo = 0, hi = 1): number {
  return Math.max(lo, Math.min(hi, v));
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function lerpCss(aHex: string, bHex: string, t: number, alpha = 1): string {
  const [ar, ag, ab] = hexToRgb(aHex);
  const [br, bg, bb] = hexToRgb(bHex);
  const k = clamp(t);
  const r = Math.round(ar + (br - ar) * k);
  const g = Math.round(ag + (bg - ag) * k);
  const b = Math.round(ab + (bb - ab) * k);
  return alpha >= 0.99 ? `rgb(${r},${g},${b})` : `rgba(${r},${g},${b},${alpha.toFixed(2)})`;
}

function liftColor(hex: string, amount = 0.22): string {
  const [r, g, b] = hexToRgb(hex);
  const nr = Math.min(255, Math.round(r + (255 - r) * amount));
  const ng = Math.min(255, Math.round(g + (255 - g) * amount));
  const nb = Math.min(255, Math.round(b + (255 - b) * amount));
  return `rgb(${nr},${ng},${nb})`;
}

export function encodeQRMatrix(rawUrl: string): QRMatrixData {
  const trimmed = rawUrl.trim() || 'https://github.com/Anand0295';
  const normalized = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  const qr = QRCode.create(normalized, { errorCorrectionLevel: 'M' });
  const size = qr.modules.size;
  const modules = new Uint8Array(qr.modules.data);
  const finderMask = new Uint8Array(size * size);

  const markFinder = (r0: number, c0: number) => {
    for (let r = r0; r < r0 + 7; r++) {
      for (let c = c0; c < c0 + 7; c++) {
        if (r >= 0 && r < size && c >= 0 && c < size) {
          finderMask[r * size + c] = 1;
        }
      }
    }
  };
  markFinder(0, 0);
  markFinder(0, size - 7);
  markFinder(size - 7, 0);

  return { size, modules, finderMask };
}

function tierRadius(y: number, H: number, R0: number): { R: number; tp: number; u: number } {
  const T = 5;
  const u = clamp(y / H, 0, 1);
  let tp = ((1 - u) * T) % 1;
  if (u <= 0) tp = 0.999;
  const env = R0 * (1 - u) + 1.4;
  const R = env * (0.7 + 0.3 * tp);
  return { R, tp, u };
}

export class TreeEngine {
  private qr: QRMatrixData;
  private preset: TreePreset = PLAIN_PRESET;
  private cloud: CloudPoint[] = [];
  private stars: StarDot[] = [];
  private snow: SnowFlake[] = [];
  private showSnow = true;
  private showBaubles = true;

  private cam = 0; // 0 = top-down QR, 1 = 3D side-on tree
  private targetCam = 0;
  private qrReveal = 0;
  private bloomCanvas: HTMLCanvasElement;
  private bloomCtx: CanvasRenderingContext2D;

  private depthBuf = new Float32Array(0);
  private charBuf: string[] = [];
  private colorBuf: string[] = [];

  constructor(initialUrl: string) {
    this.qr = encodeQRMatrix(initialUrl);
    this.bloomCanvas = document.createElement('canvas');
    this.bloomCtx = this.bloomCanvas.getContext('2d')!;
    this.initStars();
    this.initSnow(160);
    this.rebuildCloud();
  }

  setUrl(url: string): void {
    this.qr = encodeQRMatrix(url);
    this.qrReveal = 0;
    this.rebuildCloud();
  }

  setPreset(preset: TreePreset | null): void {
    this.preset = preset ?? PLAIN_PRESET;
    this.initSnow(this.preset.snowCount || 150);
    this.rebuildCloud();
  }

  setView(view: 'qr' | 'tree'): void {
    this.targetCam = view === 'tree' ? 1 : 0;
    if (view === 'qr') {
      this.qrReveal = 0;
    }
  }

  setSnow(enabled: boolean): void {
    this.showSnow = enabled;
  }

  setBaubles(enabled: boolean): void {
    this.showBaubles = enabled;
  }

  private initStars(): void {
    const rand = seededRand(4242);
    const glyphs = ['*', '+', '.', '·'];
    this.stars = Array.from({ length: 84 }, () => ({
      u: rand(),
      v: rand() * 0.85,
      glyph: glyphs[Math.floor(rand() * glyphs.length)],
      phase: rand() * Math.PI * 2,
    }));
  }

  private initSnow(count: number): void {
    const rand = seededRand(9001 + count);
    this.snow = Array.from({ length: count }, () => ({
      u: rand(),
      v: rand(),
      speed: 0.045 + rand() * 0.08,
      sway: 0.012 + rand() * 0.018,
      phase: rand() * Math.PI * 2,
      glyph: rand() < 0.25 ? '*' : '.',
    }));
  }

  private rebuildCloud(): void {
    const { size: N, modules, finderMask } = this.qr;
    const Q = 4; // Quiet zone width
    const S = N + 2 * Q;
    const C = S * 0.5;
    const R0 = N * 0.5;
    const H = Math.round(N * 1.08);
    const p = this.preset;
    const rand = seededRand(hashString(p.key + ':' + N));
    const pts: CloudPoint[] = [];

    const isDarkAt = (gx: number, gz: number): boolean => {
      const mx = gx - Q;
      const mz = gz - Q;
      if (mx < 0 || mx >= N || mz < 0 || mz >= N) return false;
      return modules[mz * N + mx] === 1;
    };

    const isFinderAt = (gx: number, gz: number): boolean => {
      const mx = gx - Q;
      const mz = gz - Q;
      if (mx < 0 || mx >= N || mz < 0 || mz >= N) return false;
      return finderMask[mz * N + mx] === 1;
    };

    // Collect dark module centers so tree points morph cleanly back to QR modules
    const darkModules: { gx: number; gz: number; isFinder: boolean }[] = [];
    for (let mz = 0; mz < N; mz++) {
      for (let mx = 0; mx < N; mx++) {
        if (modules[mz * N + mx] === 1) {
          darkModules.push({
            gx: mx + Q + 0.5,
            gz: mz + Q + 0.5,
            isFinder: finderMask[mz * N + mx] === 1,
          });
        }
      }
    }

    // 1. 3x3 sub-grid per cell over [0..S) x [0..S) (ground + QR modules)
    for (let gz = 0; gz < S; gz++) {
      for (let gx = 0; gx < S; gx++) {
        const dark = isDarkAt(gx, gz);
        const finder = isFinderAt(gx, gz);

        for (let sz = 0; sz < 3; sz++) {
          for (let sx = 0; sx < 3; sx++) {
            const x0 = gx + (sx + 0.5) / 3;
            const z0 = gz + (sz + 0.5) / 3;
            const hh = hash3(gx * 3 + sx, gz * 3 + sz, 2);

            if (p.key === 'plain') {
              if (!dark) continue;
              pts.push({
                x: x0,
                y: 0,
                z: z0,
                gx: x0,
                gz: z0,
                nx: 0,
                ny: 1,
                nz: 0,
                type: PointType.GroundDark,
                colorIdx: 0,
                phase: hh,
                isFinder: finder,
              });
            } else {
              // Ground dots (both dark and light modules form the square QR base mat)
              pts.push({
                x: x0,
                y: 0,
                z: z0,
                gx: x0,
                gz: z0,
                nx: 0,
                ny: 1,
                nz: 0,
                type: dark ? PointType.GroundDark : PointType.GroundLight,
                colorIdx: 0,
                phase: hh,
                isFinder: finder,
              });
            }
          }
        }
      }
    }

    if (p.key === 'plain') {
      this.cloud = pts;
      return;
    }

    // 2. Outer ground scatter ring (1600 points)
    for (let i = 0; i < 1600; i++) {
      const a = rand() * Math.PI * 2;
      const rr = S * (0.74 + rand() * 0.7);
      const fx = C + Math.cos(a) * rr;
      const fz = C + Math.sin(a) * rr;
      if (fx > -0.5 && fx < S + 0.5 && fz > -0.5 && fz < S + 0.5) continue;
      pts.push({
        x: fx,
        y: 0,
        z: fz,
        gx: fx,
        gz: fz,
        nx: 0,
        ny: 1,
        nz: 0,
        type: PointType.GroundOuter,
        colorIdx: 0,
        phase: rand(),
        isFinder: false,
      });
    }

    // 3. Foliage shell (~18,000 points matching prof(y) tiered shell)
    const foliageSamples = 18000;
    for (let i = 0; i < foliageSamples; i++) {
      const u = Math.pow(rand(), 0.78);
      const y = 1.6 + u * (H - 1.6);
      const { R, tp } = tierRadius(y, H, R0);
      const rMin = Math.max(0.2, R - 5.5);
      const r = rMin + rand() * (R - rMin);
      const outer = r > R - 1.4;
      const theta = rand() * Math.PI * 2;
      const x = C + Math.cos(theta) * r;
      const z = C + Math.sin(theta) * r;

      const mod = darkModules[i % darkModules.length];
      let ptType = PointType.Foliage;
      if (p.caps > 0 && tp > 1 - p.caps * 0.28 && outer) {
        ptType = PointType.SnowCap;
      } else if (p.laceBand > 0 && tp < 0.14 && outer && rand() < p.laceBand) {
        ptType = PointType.Lace;
      } else if (outer && rand() < 0.042) {
        ptType = PointType.Light;
      } else if (outer && rand() < 0.024) {
        ptType = PointType.Ornament;
      }

      pts.push({
        x,
        y,
        z,
        gx: mod.gx,
        gz: mod.gz,
        nx: Math.cos(theta),
        ny: 0.35,
        nz: Math.sin(theta),
        type: ptType,
        colorIdx: Math.floor(rand() * 4),
        phase: rand() * Math.PI * 2,
        isFinder: mod.isFinder,
      });
    }

    // 4. Spiral garland ribbon hugging the tiered outer radii
    const garlandSteps = 1250;
    for (let i = 0; i < garlandSteps; i++) {
      const u = 0.05 + (i / garlandSteps) * 0.9;
      const y = 1.6 + u * (H - 1.8);
      const { R } = tierRadius(y, H, R0);
      const theta = u * Math.PI * 11;
      const mod = darkModules[i % darkModules.length];
      pts.push({
        x: C + Math.cos(theta) * (R + 0.3),
        y,
        z: C + Math.sin(theta) * (R + 0.3),
        gx: mod.gx,
        gz: mod.gz,
        nx: Math.cos(theta),
        ny: 0.25,
        nz: Math.sin(theta),
        type: PointType.Garland,
        colorIdx: 0,
        phase: rand() * Math.PI * 2,
        isFinder: mod.isFinder,
      });
    }

    // 5. Trunk cylinder
    for (let i = 0; i < 460; i++) {
      const y = rand() * 2.4;
      const theta = rand() * Math.PI * 2;
      const r = 1.4 + rand() * 1.1;
      const mod = darkModules[i % darkModules.length];
      pts.push({
        x: C + Math.cos(theta) * r,
        y,
        z: C + Math.sin(theta) * r,
        gx: mod.gx,
        gz: mod.gz,
        nx: Math.cos(theta),
        ny: 0.1,
        nz: Math.sin(theta),
        type: PointType.Trunk,
        colorIdx: 0,
        phase: 0,
        isFinder: mod.isFinder,
      });
    }

    // 6. 3D Spherical Baubles
    const baubleCenters: { x: number; y: number; z: number; r: number; c: number }[] = [];
    const targetBaubles = p.baubleCount;
    for (let i = 0; i < targetBaubles * 5 && baubleCenters.length < targetBaubles; i++) {
      const u = 0.08 + (p.bauEven ? (i / (targetBaubles * 5)) * 0.84 : rand() * 0.84);
      const y = 1.7 + u * (H - 2.1);
      const { R } = tierRadius(y, H, R0);
      const theta = p.bauEven ? i * 2.39996 : rand() * Math.PI * 2;
      const bx = C + Math.cos(theta) * (R + 0.25);
      const bz = C + Math.sin(theta) * (R + 0.25);
      const br = 0.72 + rand() * 0.38;

      const tooClose = baubleCenters.some(
        (other) => Math.hypot(other.x - bx, other.y - y, other.z - bz) < other.r + br + 0.5
      );
      if (!tooClose) {
        baubleCenters.push({
          x: bx,
          y,
          z: bz,
          r: br,
          c: baubleCenters.length % p.baubles.length,
        });
      }
    }

    for (let bi = 0; bi < baubleCenters.length; bi++) {
      const b = baubleCenters[bi];
      const mod = darkModules[bi % darkModules.length];

      pts.push({
        x: b.x,
        y: b.y + b.r + 0.18,
        z: b.z,
        gx: mod.gx,
        gz: mod.gz,
        nx: 0,
        ny: 1,
        nz: 0,
        type: PointType.BaubleCap,
        colorIdx: 0,
        phase: bi,
        isFinder: mod.isFinder,
      });

      const spherePts = 32;
      const goldenAngle = Math.PI * (3 - Math.sqrt(5));
      for (let s = 0; s < spherePts; s++) {
        const sy = 1 - (s / (spherePts - 1)) * 2;
        const sr = Math.sqrt(Math.max(0, 1 - sy * sy));
        const st = goldenAngle * s;
        const nx = Math.cos(st) * sr;
        const nz = Math.sin(st) * sr;
        pts.push({
          x: b.x + nx * b.r,
          y: b.y + sy * b.r,
          z: b.z + nz * b.r,
          gx: mod.gx,
          gz: mod.gz,
          nx,
          ny: sy,
          nz,
          type: PointType.Bauble,
          colorIdx: b.c,
          phase: bi,
          isFinder: mod.isFinder,
        });
      }
    }

    this.cloud = pts;
  }

  render(
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
    dt: number,
    timeSec: number
  ): void {
    const camDiff = this.targetCam - this.cam;
    if (Math.abs(camDiff) > 0.001) {
      this.cam += camDiff * Math.min(1, dt * 6.5);
    } else {
      this.cam = this.targetCam;
    }
    this.qrReveal = Math.min(1, this.qrReveal + dt * 1.45);

    const small = width < 720;
    const fs = small ? 6.5 : 12;
    const cw = fs * 0.6;
    const ch = Math.round(fs * 1.1);
    const cols = Math.max(20, Math.floor(width / cw));
    const rows = Math.max(20, Math.floor(height / ch));
    const totalCells = cols * rows;

    if (this.depthBuf.length !== totalCells) {
      this.depthBuf = new Float32Array(totalCells);
      this.charBuf = new Array<string>(totalCells);
      this.colorBuf = new Array<string>(totalCells);
    }
    this.depthBuf.fill(-1e9);
    this.charBuf.fill('');

    ctx.fillStyle = '#0D0D0F';
    ctx.fillRect(0, 0, width, height);

    const p = this.preset;
    const N = this.qr.size;
    const Q = 4;
    const S = N + 2 * Q;
    const C = S * 0.5;
    const H = Math.round(N * 1.08);

    // Subtle background twinkling starfield
    if (this.cam > 0.05) {
      ctx.font = `500 ${fs}px "Geist Mono", monospace`;
      ctx.textBaseline = 'top';
      for (const s of this.stars) {
        const twinkle = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(timeSec * 2.1 + s.phase));
        ctx.fillStyle = `rgba(170, 175, 200, ${(twinkle * this.cam * 0.36).toFixed(2)})`;
        ctx.fillText(s.glyph, Math.floor(s.u * cols) * cw, Math.floor(s.v * rows) * ch);
      }
    }

    // Exact source framing & projection math (keep clear of 332px right panel on desktop)
    const easeCam = this.cam * this.cam * (3 - 2 * this.cam);
    const panelReserve = small ? 0 : 356;
    const availW = Math.max(320, width - panelReserve);
    const fill = small ? 0.94 : width < 1250 ? 0.72 : 0.84;
    const treeDrop = small ? 0.035 : 0;

    const frameAt = (c: number): [number, number] => {
      const a2 = ((90 - 80 * c) * Math.PI) / 180;
      const s2 = Math.sin(a2);
      const c2 = Math.cos(a2);
      const ht = 1 + (H + 4) * c;
      const bh2 = Math.max(S * s2 + ht * c2, 1);
      const w2 = c > 0.5 ? S * 1.05 : S;
      const fitW = c < 0.5 ? availW : Math.max(availW, width * 0.78);
      const z = Math.min(
        (fitW * fill * (0.8 + 0.2 * c)) / Math.max(w2, S * 0.9),
        (height * fill * (0.8 + 0.2 * c)) / bh2
      );
      const yOff = ((ht * c2 - S * s2 * 0.5) * z) / 2 + S * s2 * z * 0.25;
      return [z, yOff];
    };

    const fQ = frameAt(0);
    const fT = frameAt(1);
    const zoom = fQ[0] + (fT[0] - fQ[0]) * easeCam;
    const qrCenterX = small ? width * 0.5 : availW * 0.5 + 12;
    const treeCenterX = small ? width * 0.5 : Math.min(width * 0.5, availW * 0.5 + 64);
    const ox = qrCenterX + (treeCenterX - qrCenterX) * easeCam;
    const oy = height * 0.5 + fQ[1] + (fT[1] - fQ[1]) * easeCam + treeDrop * height * easeCam;

    const al = ((90 - 80 * easeCam) * Math.PI) / 180;
    const sa = Math.sin(al);
    const ca = Math.cos(al);
    const turn = 0.62 + ((10 * Math.PI) / 180) * (0.5 - 0.5 * Math.cos(timeSec * 2.0));
    const ps = easeCam * turn;
    const cp = Math.cos(ps);
    const sp = Math.sin(ps);
    const persp = 0.018 * easeCam;

    const ramp = p.dotMode ? RAMP_DOTS : p.glitchMode ? RAMP_GLITCH : RAMP_STD;
    const maxQrDist = N * 0.75;
    const gA = clamp((easeCam - 0.45) / 0.4);
    const groundDarkColor = `rgba(255,255,255,${(0.45 * gA).toFixed(2)})`;
    const groundLightDim = `rgba(255,255,255,${(0.28 * gA).toFixed(2)})`;
    const groundLightBright = `rgba(255,255,255,${(0.35 * gA).toFixed(2)})`;
    const groundOuterColor = `rgba(255,255,255,${(0.28 * gA).toFixed(2)})`;
    const qrLeafColor = p.key === 'plain' ? liftColor('#3B3D50', 0.2) : liftColor(p.leaf[1], 0.25);

    for (let i = 0; i < this.cloud.length; i++) {
      const pt = this.cloud[i];
      if (!this.showBaubles && (pt.type === PointType.Bauble || pt.type === PointType.BaubleCap)) {
        continue;
      }

      const isGround =
        pt.type === PointType.GroundDark ||
        pt.type === PointType.GroundLight ||
        pt.type === PointType.GroundOuter;

      if (easeCam < 0.2) {
        if (pt.type === PointType.GroundOuter || pt.type === PointType.GroundLight) continue;
        const d = Math.hypot(pt.gx - C, pt.gz - C);
        if (d > this.qrReveal * maxQrDist) continue;
      } else if (isGround && gA < 0.03) {
        continue;
      }

      const wx = pt.gx + (pt.x - pt.gx) * easeCam - C;
      const wy = pt.y * easeCam;
      const wz = pt.gz + (pt.z - pt.gz) * easeCam - C;

      const xp = wx * cp - wz * sp;
      const zp = wx * sp + wz * cp;
      const pf = 1 / Math.max(0.35, 1 - zp * persp);

      const sx = ox + xp * zoom * pf;
      const sy = oy + (zp * sa - wy * ca) * zoom * pf;
      const dep = zp * ca + wy * sa;

      const col = Math.round(sx / cw);
      const row = Math.round(sy / ch);
      if (col < 0 || col >= cols || row < 0 || row >= rows) continue;

      const cellIdx = row * cols + col;
      if (dep <= this.depthBuf[cellIdx]) continue;
      this.depthBuf[cellIdx] = dep;

      const rnx = pt.nx * cp - pt.nz * sp;
      const rnz = pt.nx * sp + pt.nz * cp;
      const lightDot = Math.max(0, rnx * 0.45 + pt.ny * 0.65 + rnz * 0.6);

      let chOut = '@';
      let colorOut = p.leaf[1];

      if (easeCam < 0.22) {
        chOut = p.dotMode ? '●' : '█';
        colorOut = pt.isFinder ? p.finder : qrLeafColor;
      } else if (pt.type === PointType.GroundDark) {
        chOut = ':';
        colorOut = groundDarkColor;
      } else if (pt.type === PointType.GroundLight) {
        chOut = pt.phase < 0.35 ? ':' : '.';
        colorOut = pt.phase < 0.5 ? groundLightDim : groundLightBright;
      } else if (pt.type === PointType.GroundOuter) {
        if (pt.phase > 0.6) continue;
        chOut = pt.phase < 0.3 ? ':' : '.';
        colorOut = groundOuterColor;
      } else if (pt.type === PointType.Bauble) {
        const spec = lightDot * lightDot * lightDot;
        const idx = Math.min(
          RAMP_BAUBLE.length - 2,
          Math.floor((1 - Math.min(0.95, lightDot * 0.8 + spec * 0.5)) * (RAMP_BAUBLE.length - 1))
        );
        chOut = RAMP_BAUBLE[Math.max(0, idx)];
        colorOut = spec > 0.72 ? '#FFFFFF' : p.baubles[pt.colorIdx % p.baubles.length];
      } else if (pt.type === PointType.BaubleCap) {
        chOut = '#';
        colorOut = '#F4C94D';
      } else if (pt.type === PointType.Light) {
        const blink = 0.5 + 0.5 * Math.sin(timeSec * 3.8 + pt.phase);
        chOut = blink > 0.55 ? '*' : '+';
        colorOut = p.lights[pt.colorIdx % p.lights.length];
      } else if (pt.type === PointType.Garland) {
        chOut = p.glitchMode ? '▓' : '~';
        colorOut = p.garland;
      } else if (pt.type === PointType.SnowCap) {
        chOut = '*';
        colorOut = p.snowCap;
      } else if (pt.type === PointType.Lace) {
        chOut = '·';
        colorOut = p.laceColor;
      } else if (pt.type === PointType.Trunk) {
        chOut = '|';
        colorOut = p.trunk;
      } else if (pt.type === PointType.Ornament) {
        chOut = p.hearts && pt.colorIdx === 0 ? '♥' : 'o';
        colorOut = pt.isFinder ? p.finder : p.baubles[pt.colorIdx % p.baubles.length];
      } else {
        const shadeIdx = Math.min(
          ramp.length - 2,
          Math.max(0, Math.floor((1 - Math.min(0.95, lightDot * 0.85 + 0.12)) * (ramp.length - 2)))
        );
        chOut = ramp[shadeIdx];
        colorOut = p.leaf[Math.min(2, Math.floor(lightDot * 2.6))];
      }

      this.charBuf[cellIdx] = chOut;
      this.colorBuf[cellIdx] = colorOut;
    }

    // Flush main ASCII buffer (when easeCam >= 0.14) or crisp scannable QR card (easeCam < 0.14)
    if (easeCam < 0.14) {
      const plateAlpha = 1 - easeCam / 0.14;
      const qrSpan = N * zoom;
      const pad = Math.max(18, zoom * 2.4);
      const left = ox - qrSpan * 0.5;
      const top = oy - qrSpan * 0.5;
      const { modules, finderMask } = this.qr;

      ctx.save();
      ctx.globalAlpha = plateAlpha;
      ctx.fillStyle = '#F6F6F9';
      ctx.beginPath();
      ctx.roundRect(left - pad, top - pad, qrSpan + pad * 2, qrSpan + pad * 2, 16);
      ctx.fill();

      for (let r = 0; r < N; r++) {
        for (let c = 0; c < N; c++) {
          if (modules[r * N + c] !== 1) continue;
          const dx = c + 0.5 - N * 0.5;
          const dz = r + 0.5 - N * 0.5;
          if (Math.hypot(dx, dz) > this.qrReveal * maxQrDist) continue;
          const isFinder = finderMask[r * N + c] === 1;
          ctx.fillStyle = isFinder ? p.finder : '#141418';
          const mx = left + c * zoom;
          const my = top + r * zoom;
          if (p.dotMode && !isFinder) {
            ctx.beginPath();
            ctx.arc(mx + zoom * 0.5, my + zoom * 0.5, zoom * 0.42, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillRect(mx, my, Math.ceil(zoom), Math.ceil(zoom));
          }
        }
      }
      ctx.restore();
    } else {
      ctx.font = `500 ${fs}px "Geist Mono", monospace`;
      ctx.textBaseline = 'top';
      let lastColor = '';

      for (let r = 0; r < rows; r++) {
        const py = r * ch;
        const rowOffset = r * cols;
        for (let c = 0; c < cols; c++) {
          const glyph = this.charBuf[rowOffset + c];
          if (!glyph) continue;
          const colCss = this.colorBuf[rowOffset + c];
          if (colCss !== lastColor) {
            ctx.fillStyle = colCss;
            lastColor = colCss;
          }
          ctx.fillText(glyph, c * cw, py);
        }
      }
    }

    // Exact 5-point rasterized ASCII topper star (Ro = 4.1 * zoom)
    const starA = p.key !== 'plain' ? clamp((easeCam - 0.35) / 0.3) : 0;
    if (starA > 0.02) {
      const SY = H + 1.0;
      const scx = ox;
      const scy = oy + (-SY * ca) * zoom;
      const Ro = 4.1 * zoom;
      const Ri = Ro * 0.48;
      const c0 = Math.max(0, Math.floor((scx - Ro * 1.4) / cw));
      const c1 = Math.min(cols - 1, Math.ceil((scx + Ro * 1.4) / cw));
      const r0 = Math.max(0, Math.floor((scy - Ro * 1.4) / ch));
      const r1 = Math.min(rows - 1, Math.ceil((scy + Ro * 1.4) / ch));
      const pulse = 0.88 + 0.12 * Math.sin(timeSec * 2.2);

      ctx.save();
      ctx.globalAlpha = starA;
      ctx.font = `600 ${fs}px "Geist Mono", monospace`;
      for (let sr = r0; sr <= r1; sr++) {
        for (let scc = c0; scc <= c1; scc++) {
          const dx = scc * cw + cw * 0.5 - scx;
          const dy = sr * ch + ch * 0.5 - scy;
          const rr = Math.hypot(dx, dy);
          const th2 = Math.atan2(dx, -dy);
          const kk = (((th2 / (Math.PI * 2 / 5)) % 1) + 1) % 1;
          const tip = 1 - Math.min(kk, 1 - kk) * 2;
          const edge = Ri + (Ro - Ri) * Math.pow(tip, 1.8);
          if (rr <= edge) {
            const d = rr / Ro;
            const chS = STAR_RAMP.charAt(
              Math.min(STAR_RAMP.length - 1, Math.floor(d * STAR_RAMP.length))
            );
            ctx.fillStyle = lerpCss('#FFF4C2', '#F7C23E', d * 1.3, pulse * (1.1 - d * 0.2));
            ctx.fillText(chS, scc * cw, sr * ch);
          }
        }
      }
      ctx.restore();
    }

    // Falling ASCII snow overlay
    if (this.showSnow && easeCam > 0.2) {
      ctx.font = `500 ${fs}px "Geist Mono", monospace`;
      ctx.fillStyle = `rgba(232, 240, 255, ${(0.55 * easeCam).toFixed(2)})`;
      for (const f of this.snow) {
        f.v = (f.v + f.speed * dt) % 1;
        const sx = ((f.u + Math.sin(timeSec * 1.4 + f.phase) * f.sway + 1) % 1) * cols;
        const sy = f.v * rows;
        ctx.fillText(f.glyph, Math.floor(sx) * cw, Math.floor(sy) * ch);
      }
    }

    // Fast hardware-bilinear additive bloom pass (avoids CPU ctx.filter blur lag)
    const bloomScale = small ? 0.56 : 1;
    if (p.bloom > 0 && easeCam > 0.25) {
      const bw = Math.max(1, Math.floor(width * 0.14));
      const bh = Math.max(1, Math.floor(height * 0.14));
      if (this.bloomCanvas.width !== bw || this.bloomCanvas.height !== bh) {
        this.bloomCanvas.width = bw;
        this.bloomCanvas.height = bh;
      }
      this.bloomCtx.clearRect(0, 0, bw, bh);
      this.bloomCtx.imageSmoothingEnabled = true;
      this.bloomCtx.drawImage(ctx.canvas, 0, 0, bw, bh);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.imageSmoothingEnabled = true;
      ctx.globalAlpha = p.bloom * easeCam * bloomScale * 0.72;
      ctx.drawImage(this.bloomCanvas, 0, 0, width, height);
      ctx.restore();
    }
  }

  exportQrPng(): string {
    const out = document.createElement('canvas');
    out.width = 1200;
    out.height = 1200;
    const octx = out.getContext('2d')!;
    octx.fillStyle = '#F6F6F9';
    octx.fillRect(0, 0, 1200, 1200);

    const { size, modules, finderMask } = this.qr;
    const margin = 120;
    const cell = (1200 - margin * 2) / size;
    const p = this.preset;

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (modules[r * size + c] !== 1) continue;
        const isFinder = finderMask[r * size + c] === 1;
        octx.fillStyle = isFinder ? p.finder : '#141418';

        const x = margin + c * cell;
        const y = margin + r * cell;
        if (p.dotMode && !isFinder) {
          octx.beginPath();
          octx.arc(x + cell * 0.5, y + cell * 0.5, cell * 0.42, 0, Math.PI * 2);
          octx.fill();
        } else {
          octx.fillRect(x, y, Math.ceil(cell), Math.ceil(cell));
        }
      }
    }
    return out.toDataURL('image/png');
  }
}
