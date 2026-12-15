// Draws the PNG and ICO icons from the same shapes as public/favicon.svg, with no dependencies.
// Usage: npm run icons   (writes to public/ and site/public/)
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

// public/favicon.svg, in its 32×32 units. Keep the two in step.
const BACKGROUND = "#24463c";
const SHAPES = [
  { color: "#d9a21b", points: rect(6, 7, 5, 17) },
  { color: "#f4f1ea", points: rect(12, 10, 4, 14) },
  { color: "#bd3420", points: [[17.2, 9.3], [22, 8], [26.2, 23.6], [21.4, 24.9]] },
  { color: "#e9dfc4", points: rect(4, 24, 24, 3) },
];

function rect(x, y, w, h) {
  return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
}

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** Even-odd test, enough for these convex shapes. */
function inside(points, x, y) {
  let hit = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [xi, yi] = points[i];
    const [xj, yj] = points[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}

function inRoundedSquare(x, y, r) {
  const cx = Math.min(Math.max(x, r), 32 - r);
  const cy = Math.min(Math.max(y, r), 32 - r);
  return x >= 0 && x <= 32 && y >= 0 && y <= 32 && (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
}

/**
 * Renders the icon at `size` pixels. `radius` rounds the background (0 fills the square,
 * for platforms that cut their own shape); `scale` shrinks the books towards the middle.
 */
function render(size, { radius = 6, scale = 1 } = {}) {
  const pixels = Buffer.alloc(size * size * 4);
  const samples = 4;
  const bg = rgb(BACKGROUND);
  const colors = SHAPES.map((s) => rgb(s.color));
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let sy = 0; sy < samples; sy++) {
        for (let sx = 0; sx < samples; sx++) {
          const x = ((px + (sx + 0.5) / samples) / size) * 32;
          const y = ((py + (sy + 0.5) / samples) / size) * 32;
          if (!inRoundedSquare(x, y, radius)) continue;
          // Undo the scale to find which shape this point falls in.
          const ux = 16 + (x - 16) / scale;
          const uy = 16 + (y - 16) / scale;
          let color = bg;
          SHAPES.forEach((shape, i) => {
            if (inside(shape.points, ux, uy)) color = colors[i];
          });
          r += color[0];
          g += color[1];
          b += color[2];
          a += 255;
        }
      }
      const n = samples * samples;
      const o = (py * size + px) * 4;
      // Colours are averaged over covered samples only, so edges stay clean once alpha blends them.
      const covered = a / 255 || 1;
      pixels[o] = Math.round(r / covered);
      pixels[o + 1] = Math.round(g / covered);
      pixels[o + 2] = Math.round(b / covered);
      pixels[o + 3] = Math.round(a / n);
    }
  }
  return png(size, pixels);
}

function png(size, pixels) {
  const rows = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) pixels.copy(rows, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0);
    body.copy(out, 4);
    out.writeUInt32BE(zlib.crc32(body), body.length + 4);
    return out;
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header.set([8, 6, 0, 0, 0], 8); // 8-bit RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk("IDAT", zlib.deflateSync(rows, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

/** An ICO that holds PNGs, which every browser in use reads. */
function ico(images) {
  const head = Buffer.alloc(6 + images.length * 16);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(images.length, 4);
  let offset = head.length;
  images.forEach(({ size, data }, i) => {
    const e = 6 + i * 16;
    head[e] = size % 256;
    head[e + 1] = size % 256;
    head.writeUInt16LE(1, e + 4);
    head.writeUInt16LE(32, e + 6);
    head.writeUInt32LE(data.length, e + 8);
    head.writeUInt32LE(offset, e + 12);
    offset += data.length;
  });
  return Buffer.concat([head, ...images.map((i) => i.data)]);
}

const files = {
  "favicon.ico": ico([16, 32, 48].map((size) => ({ size, data: render(size) }))),
  "icon-192.png": render(192),
  "icon-512.png": render(512),
  // Android crops maskable icons to a circle or squircle: keep the books in the middle 80%.
  "icon-maskable-512.png": render(512, { radius: 0, scale: 0.72 }),
  // iOS rounds the corners itself and shows transparency as black.
  "apple-touch-icon.png": render(180, { radius: 0, scale: 0.8 }),
};

const root = path.join(path.dirname(new URL(import.meta.url).pathname), "..");
for (const dir of ["public", "site/public"]) {
  for (const [name, data] of Object.entries(files)) fs.writeFileSync(path.join(root, dir, name), data);
}
console.log(`Wrote ${Object.keys(files).join(", ")} to public/ and site/public/`);
