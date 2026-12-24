import { threshold } from './dither';

type Rgb = [number, number, number];

const TEX_W = 512;
const TEX_H = 256;
const TILT = 0.38;
const SEA_LEVEL = 0.52;

const hash = (x: number, y: number, z: number) => {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};

const smooth = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const noise = (x: number, y: number, z: number) => {
  const [xi, yi, zi] = [Math.floor(x), Math.floor(y), Math.floor(z)];
  const [u, v, w] = [smooth(x - xi), smooth(y - yi), smooth(z - zi)];
  const edge = (dy: number, dz: number) =>
    lerp(hash(xi, yi + dy, zi + dz), hash(xi + 1, yi + dy, zi + dz), u);
  return lerp(lerp(edge(0, 0), edge(1, 0), v), lerp(edge(0, 1), edge(1, 1), v), w);
};

/**
 * Surface tone per lon/lat. Noise is sampled in 3D on the sphere, so the
 * texture wraps with no seam and no pinching at the poles.
 */
const buildSurface = () => {
  const surface = new Float32Array(TEX_W * TEX_H);
  for (let j = 0; j < TEX_H; j++) {
    const lat = (j / (TEX_H - 1) - 0.5) * Math.PI;
    for (let i = 0; i < TEX_W; i++) {
      const lon = (i / TEX_W) * Math.PI * 2;
      const x = Math.cos(lat) * Math.cos(lon) + 5;
      const y = Math.sin(lat) + 5;
      const z = Math.cos(lat) * Math.sin(lon) + 5;
      let height = 0;
      for (let octave = 0, freq = 1.7, amp = 0.53; octave < 5; octave++) {
        height += noise(x * freq, y * freq, z * freq) * amp;
        freq *= 2.1;
        amp *= 0.5;
      }
      const isLand = height > SEA_LEVEL;
      surface[j * TEX_W + i] = isLand ? 0.5 + (height - SEA_LEVEL) * 1.6 : 0.04;
    }
  }
  return surface;
};

/**
 * Renders a lit, rotating sphere as 1-bit pixels. Light never moves, so the
 * geometry is solved once here and each frame is only a texture lookup.
 */
export const createPlanet = (
  ctx: CanvasRenderingContext2D,
  size: number,
  ink: Rgb,
  ground: Rgb,
) => {
  const surface = buildSurface();
  const image = ctx.createImageData(size, size);
  const radius = size / 2;

  const pixels: number[] = [];
  const columns: number[] = [];
  const rows: number[] = [];
  const shades: number[] = [];
  const limits: number[] = [];

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const x = (px + 0.5 - radius) / radius;
      const y = (py + 0.5 - radius) / radius;
      const d = x * x + y * y;
      if (d > 1) continue;
      const z = Math.sqrt(1 - d);

      const tx = x * Math.cos(TILT) + y * Math.sin(TILT);
      const ty = -x * Math.sin(TILT) + y * Math.cos(TILT);
      const light = Math.max(0, -0.5 * x - 0.52 * y + 0.69 * z);

      pixels.push(py * size + px);
      columns.push((Math.atan2(tx, z) / (Math.PI * 2)) * TEX_W + TEX_W);
      rows.push(Math.round((Math.asin(ty) / Math.PI + 0.5) * (TEX_H - 1)) * TEX_W);
      // Darkness contributed by the terminator, plus a thin rim on the limb.
      shades.push(Math.pow(1 - light, 1.7) + (d > 0.97 ? 1 : 0));
      limits.push(threshold(px, py));
    }
  }

  return (rotation: number) => {
    const shift = (((rotation / (Math.PI * 2)) % 1) + 1) * TEX_W;
    for (let i = 0; i < pixels.length; i++) {
      const tone = surface[rows[i] + (Math.floor(columns[i] + shift) % TEX_W)];
      const color = tone + shades[i] > limits[i] ? ink : ground;
      const o = pixels[i] * 4;
      image.data[o] = color[0];
      image.data[o + 1] = color[1];
      image.data[o + 2] = color[2];
      image.data[o + 3] = 255;
    }
    ctx.putImageData(image, 0, 0);
  };
};
