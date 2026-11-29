/**
 * Deterministic PWA icon generator.
 *
 * Draws the NyayaMitra mark — a saffron scales-of-justice glyph inside a gold
 * ring on deep indigo — and writes real PNGs using only node:zlib. No image
 * service, no binary assets in version control that cannot be regenerated.
 *
 *   bun scripts/make-icons.mjs
 */

import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const OUT_DIR = resolve(process.cwd(), "public/icons");

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([length, typeBuf, data, crc]);
}

function encodePng(width, height, rgba) {
  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y += 1) {
    raw[y * (stride + 1)] = 0; // filter: none
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

const clamp01 = (value) => Math.min(1, Math.max(0, value));
const mix = (a, b, t) => a + (b - a) * t;

function over(dst, src, alpha) {
  const a = clamp01(alpha);
  dst[0] = mix(dst[0], src[0], a);
  dst[1] = mix(dst[1], src[1], a);
  dst[2] = mix(dst[2], src[2], a);
}

/** Signed distance to a rounded rectangle centred at (cx, cy). */
function sdRoundRect(x, y, cx, cy, halfW, halfH, radius) {
  const dx = Math.abs(x - cx) - (halfW - radius);
  const dy = Math.abs(y - cy) - (halfH - radius);
  const outside = Math.hypot(Math.max(dx, 0), Math.max(dy, 0));
  return outside + Math.min(Math.max(dx, dy), 0) - radius;
}

function drawIcon(size, contentScale) {
  const rgba = Buffer.alloc(size * size * 4);
  const SS = 3; // supersampling grid for smooth edges

  for (let py = 0; py < size; py += 1) {
    for (let px = 0; px < size; px += 1) {
      const acc = [0, 0, 0];
      let coverage = 0;

      for (let sy = 0; sy < SS; sy += 1) {
        for (let sx = 0; sx < SS; sx += 1) {
          const u = (px + (sx + 0.5) / SS) / size;
          const v = (py + (sy + 0.5) / SS) / size;
          // Content shrink keeps the mark inside the maskable safe zone.
          const cu = 0.5 + (u - 0.5) / contentScale;
          const cv = 0.5 + (v - 0.5) / contentScale;

          const color = [7, 9, 27];
          // Deep indigo radial field.
          const dist = Math.hypot(u - 0.5, v - 0.45);
          const glow = clamp01(1 - dist / 0.78);
          over(color, [26, 22, 64], glow * 0.85);
          over(color, [46, 24, 82], clamp01(1 - dist / 0.45) * 0.5);

          // Faint voice rings behind the mark.
          const ringDist = Math.hypot(cu - 0.5, cv - 0.5);
          for (let ring = 0; ring < 3; ring += 1) {
            const radius = 0.30 + ring * 0.055;
            const band = Math.abs(ringDist - radius);
            if (band < 0.0035) over(color, [255, 179, 71], 0.14);
          }

          // Outer gold ring.
          const outer = Math.abs(ringDist - 0.408);
          if (outer < 0.016) {
            over(color, [232, 195, 107], clamp01((0.016 - outer) / 0.006) * 0.95);
          }

          const gold = [255, 205, 122];
          const deepGold = [232, 161, 43];

          // Beam.
          const beam = sdRoundRect(cu, cv, 0.5, 0.352, 0.205, 0.011, 0.010);
          if (beam < 0.0025) over(color, gold, clamp01((0.0025 - beam) / 0.0025));

          // Stem.
          const stem = sdRoundRect(cu, cv, 0.5, 0.53, 0.015, 0.155, 0.012);
          if (stem < 0.0025) over(color, gold, clamp01((0.0025 - stem) / 0.0025));

          // Base.
          const base = sdRoundRect(cu, cv, 0.5, 0.687, 0.108, 0.019, 0.012);
          if (base < 0.0025) over(color, deepGold, clamp01((0.0025 - base) / 0.0025));

          // Finial.
          const finial = Math.abs(Math.hypot(cu - 0.5, cv - 0.309) - 0.021);
          if (finial < 0.004) over(color, gold, clamp01((0.004 - finial) / 0.003));

          // Hangers and pans.
          for (const side of [-1, 1]) {
            const cx = 0.5 + side * 0.155;
            const hangerTop = 0.365;
            const hangerBottom = 0.445;
            if (
              Math.abs(cu - cx) < 0.0042 &&
              cv > hangerTop &&
              cv < hangerBottom
            ) {
              over(color, gold, 0.9);
            }
            const panDist = Math.hypot(cu - cx, cv - 0.452);
            const inPan =
              panDist > 0.070 && panDist < 0.083 && cv > 0.452;
            const rim = Math.abs(cv - 0.452) < 0.0045 && Math.abs(cu - cx) < 0.079;
            if (inPan || rim) {
              over(color, gold, 0.95);
            }
          }

          acc[0] += color[0];
          acc[1] += color[1];
          acc[2] += color[2];
          coverage += 1;
        }
      }

      const index = (py * size + px) * 4;
      rgba[index] = Math.round(acc[0] / coverage);
      rgba[index + 1] = Math.round(acc[1] / coverage);
      rgba[index + 2] = Math.round(acc[2] / coverage);
      rgba[index + 3] = 255;
    }
  }

  return encodePng(size, size, rgba);
}

mkdirSync(OUT_DIR, { recursive: true });

const targets = [
  { file: "icon-192.png", size: 192, scale: 1 },
  { file: "icon-512.png", size: 512, scale: 1 },
  { file: "maskable-512.png", size: 512, scale: 0.78 },
  { file: "apple-touch-icon.png", size: 180, scale: 1 },
];

for (const target of targets) {
  const bytes = drawIcon(target.size, target.scale);
  const destination = resolve(OUT_DIR, target.file);
  mkdirSync(dirname(destination), { recursive: true });
  writeFileSync(destination, bytes);
  console.log(`wrote ${target.file} (${target.size}x${target.size}, ${bytes.length} bytes)`);
}
