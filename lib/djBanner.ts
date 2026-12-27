import { bezier, clamp, frameCap, lerp } from './util';

/**
 * The DJ banner from Auden's home screen, with the app's own numbers: its ring (DjVisuals.kt) over its moving mesh
 * (MeshGradient.kt) and, at the foot, what the DJ would say, a word at a time (DjLineClock in HomeScreen.kt).
 */

type Vec3 = [number, number, number];

/* ---------- mesh ---------- */

const PALETTES = [
  ['#ff8fc4', '#ffb27a', '#a98bff', '#6fc8ff'],
  ['#a98bff', '#6fc8ff', '#6fe3c0', '#ff8fc4'],
  ['#6fe3c0', '#ffd86b', '#ff8fa9', '#d28bff'],
  ['#6fc8ff', '#8fa6ff', '#ff7fb8', '#ffb27a'],
];
const CYCLE_S = 3.6;
const TURN_S = 24;
const BLOB_ALPHA = 0.85;
const ANCHORS = [[0.2, 0.25], [0.8, 0.2], [0.75, 0.8], [0.25, 0.75]];
const SPEEDS = [1, -0.7, 0.85, -1.15];
const FADE = bezier(0.4, 0, 0.2, 1);
/** The mesh has no detail: it is drawn this wide and stretched by the browser (much less, and the dither shows). */
const MESH_WIDTH = 640;

/** The app's `tuned()` (richer, never pale) or, with `dim`, the near-black it lays under the blobs. */
function tune(hex: string, dim = false): Vec3 {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const l0 = (max + min) / 2;
  const h = d === 0 ? 0 : max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  const s = Math.min(1, (d === 0 ? 0 : d / (1 - Math.abs(2 * l0 - 1))) * 1.35);
  const l = dim ? 0.12 : clamp(l0, 0.28, 0.58);
  const f = (n: number) => {
    const k = (n + h * 2) % 12;
    return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  return [f(0), f(8), f(4)];
}

/* Colours cross through Oklab, as Compose's do, so a fade between two hues never turns grey. */
const cube = ([a, b, c]: Vec3): Vec3 => [a ** 3, b ** 3, c ** 3];
function toLab(rgb: Vec3): Vec3 {
  const [r, g, b] = rgb.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
}
function mix(a: Vec3, b: Vec3, k: number): string {
  const [L, A, B] = a.map((v, i) => lerp(v, b[i], k));
  const [l, m, s] = cube([L + 0.3963377774 * A + 0.2158037573 * B, L - 0.1055613458 * A - 0.0638541728 * B, L - 0.0894841775 * A - 1.291485548 * B]);
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s]
    .map((v) => Math.round(255 * clamp(v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)))
    .join(',');
}

const BLOBS = PALETTES.map((p) => p.map((c) => toLab(tune(c))));
const BASES = PALETTES.map((p) => toLab(tune(p[0], true)));
const smoother = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

function drawMesh(ctx: CanvasRenderingContext2D, t: number) {
  const { width: W, height: H } = ctx.canvas;
  const step = Math.floor(t / CYCLE_S);
  const from = Math.max(0, step - 1) % PALETTES.length;
  const to = step % PALETTES.length;
  const k = FADE((t % CYCLE_S) / CYCLE_S);
  const drift = (t / TURN_S) * Math.PI * 2;

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = `rgb(${mix(BASES[from], BASES[to], k)})`;
  ctx.fillRect(0, 0, W, H);
  ctx.setTransform(1.3, 0, 0, 1.3, -0.15 * W, -0.15 * H);
  const radius = Math.max(W, H) * 0.62;
  ANCHORS.forEach(([ax, ay], i) => {
    const x = (ax + 0.16 * Math.cos(drift * SPEEDS[i] + i * 1.7)) * W;
    const y = (ay + 0.16 * Math.sin(drift * SPEEDS[i] * 0.9 + i * 2.3)) * H;
    const rgb = mix(BLOBS[from][i], BLOBS[to][i], k);
    const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
    for (let j = 0; j <= 12; j++) g.addColorStop(j / 12, `rgba(${rgb},${(BLOB_ALPHA * (1 - smoother(j / 12))).toFixed(4)})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
  });
  const shade = ctx.createLinearGradient(0, 0, 0, H);
  shade.addColorStop(0, 'rgba(0,0,0,.1)');
  shade.addColorStop(1, 'rgba(0,0,0,.38)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, W, H);
}

/* ---------- ring ---------- */

const POINTS = 140;
/** The same ring a moment ago: how long ago, its colour. */
const ECHOES: [number, string][] = [
  [0.34, 'rgba(110,200,255,.42)'],
  [0.2, 'rgba(255,143,196,.52)'],
  [0.09, 'rgba(111,227,192,.62)'],
];

function drawRing(ctx: CanvasRenderingContext2D, t: number) {
  const s = ctx.canvas.width;
  // Something like speech: bursts and pauses, never a steady wave.
  const level = clamp(0.14 + 0.6 * Math.abs(Math.sin(t * 2.7) * Math.sin(t * 1.1 + 0.6)));
  const radius = s * 0.3 * (1 + 0.03 * level + 0.012 * Math.sin(t * 1.4));
  const stroke = s * 0.062;
  const push = 0.035 + 0.19 * level;

  const ring = (time: number) => {
    ctx.beginPath();
    for (let i = 0; i < POINTS; i++) {
      const a = (i / POINTS) * Math.PI * 2;
      const wobble =
        0.55 * Math.sin(2 * a + 0.9 * time + 0.3) +
        0.32 * Math.sin(3 * a - 1.3 * time + 1.1) +
        0.22 * Math.sin(4 * a + 1.7 * time + 2) +
        0.13 * Math.sin(5 * a - 2.3 * time);
      const r = radius * (1 + push * wobble);
      ctx.lineTo(r * Math.cos(a), r * Math.sin(a));
    }
    ctx.closePath();
  };

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, s, s);
  ctx.lineJoin = 'round';
  for (const [lag, color] of ECHOES) {
    const d = s * 0.045 * (0.4 + level) * (lag / 0.34);
    ctx.setTransform(1, 0, 0, 1, s / 2 + d * Math.cos(t * 0.7 + lag * 3), s / 2 + d * Math.sin(t * 0.55 + lag * 5));
    ring(t - lag);
    ctx.strokeStyle = color;
    ctx.lineWidth = stroke * 0.96;
    ctx.stroke();
  }
  ctx.setTransform(1, 0, 0, 1, s / 2, s / 2);
  ring(t);
  ctx.strokeStyle = 'rgba(255,255,255,.16)';
  ctx.lineWidth = stroke * 2.1;
  ctx.stroke();
  ctx.rotate((t * 22 * Math.PI) / 180);
  ring(t);
  ctx.strokeStyle = '#fff';
  if (ctx.createConicGradient) {
    const sweep = ctx.createConicGradient(0, 0, 0);
    ['#fff', '#ffd6ec', '#fff', '#d3e8ff', '#fff'].forEach((c, i) => sweep.addColorStop(i / 4, c));
    ctx.strokeStyle = sweep;
  }
  ctx.lineWidth = stroke;
  ctx.stroke();
}

/* ---------- lines ---------- */

const WORD_MS = 170;
const HOLD_MS = 2600;
const LEAVE_MS = 420;

/** Which line is on, how many of its words are in, and none once it is leaving. */
function lineAt(counts: number[], elapsed: number): [number, number] {
  const cycles = counts.map((n) => n * WORD_MS + HOLD_MS + LEAVE_MS);
  let t = elapsed % cycles.reduce((a, b) => a + b, 0);
  let line = 0;
  while (t >= cycles[line]) t -= cycles[line++];
  return [line, t >= cycles[line] - LEAVE_MS ? 0 : Math.min(counts[line], Math.floor(t / WORD_MS))];
}

export function initDjBanner(reduce: boolean, lines: string[]): () => void {
  const banner = document.getElementById('dj-banner');
  const say = document.getElementById('dj-say');
  const mesh = banner?.querySelector<HTMLCanvasElement>('.mesh');
  const ring = banner?.querySelector<HTMLCanvasElement>('.ring');
  const meshCtx = mesh?.getContext('2d', { alpha: false });
  const ringCtx = ring?.getContext('2d');
  if (!banner || !say || !mesh || !ring || !meshCtx || !ringCtx) return () => {};

  const words = lines.map((l) => l.split(' '));
  const counts = words.map((w) => w.length);
  let line = 0;
  const speak = (elapsed: number) => {
    const [at, shown] = lineAt(counts, elapsed);
    if (at !== line) {
      line = at;
      say.replaceChildren(...words[at].flatMap((w) => {
        const el = document.createElement('span');
        el.textContent = w;
        return [el, ' '];
      }));
    }
    [...say.children].forEach((el, i) => el.classList.toggle('in', i < shown));
  };

  let clock = 0;
  const draw = () => {
    drawMesh(meshCtx, clock);
    drawRing(ringCtx, clock);
  };
  const fit = () => {
    const b = banner.getBoundingClientRect();
    mesh.width = MESH_WIDTH;
    mesh.height = Math.max(1, Math.round((MESH_WIDTH * b.height) / Math.max(1, b.width)));
    ring.width = ring.height = Math.max(1, Math.round(ring.clientWidth * Math.min(window.devicePixelRatio || 1, 2)));
    draw();
  };
  const sizes = new ResizeObserver(fit);
  sizes.observe(banner);
  fit();
  if (reduce) return () => sizes.disconnect();

  // Drawn only while it is on screen; it picks up where it was when it comes back.
  let raf = 0;
  let last = 0;
  const due = frameCap();
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    if (!due(now)) return;
    clock += Math.min(now - last, 100) / 1000;
    last = now;
    draw();
    speak(clock * 1000);
  };
  const io = new IntersectionObserver(([e]) => {
    cancelAnimationFrame(raf);
    if (!e.isIntersecting) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  });
  io.observe(banner);

  return () => {
    cancelAnimationFrame(raf);
    io.disconnect();
    sizes.disconnect();
  };
}
