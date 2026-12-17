// Generates the project icon (a shield with a gem) as a PNG, with no dependencies.
//   node scripts/make-icon.js <out.png> [size]
const fs = require('fs');
const zlib = require('zlib');

const out = process.argv[2] || 'icon.png';
const N = Number(process.argv[3]) || 256;
const SS = 4; // supersampling for anti-aliasing

function insideShield(u, v) {
  // u in [-1,1] left-right, v in [0,1] top-bottom.
  if (v < 0.07 || v > 0.95) return false;
  const top = 0.07 + 0.06 * (Math.abs(u) / 0.8); // slight peak at the top
  if (v < top) return false;
  if (v < 0.55) return Math.abs(u) <= 0.8;
  const t = (v - 0.55) / 0.4;
  return Math.abs(u) <= 0.8 * Math.sqrt(Math.max(0, 1 - t * t));
}
function insideRim(u, v) {
  return insideShield(u, v) && !insideShield(u * 1.12, 0.5 + (v - 0.5) * 1.1);
}
function insideGem(u, v) {
  return Math.abs(u) / 0.26 + Math.abs(v - 0.47) / 0.3 <= 1;
}
function gemFacet(u, v) {
  return u < 0 ? (v < 0.47 ? 1.0 : 0.82) : v < 0.47 ? 0.9 : 0.7;
}

const px = Buffer.alloc(N * N * 4);
for (let y = 0; y < N; y++) {
  for (let x = 0; x < N; x++) {
    let r = 0, g = 0, b = 0, a = 0;
    for (let sy = 0; sy < SS; sy++) {
      for (let sx = 0; sx < SS; sx++) {
        const u = ((x + (sx + 0.5) / SS) / N) * 2 - 1;
        const v = (y + (sy + 0.5) / SS) / N;
        let c = null;
        if (insideGem(u, v)) {
          const f = gemFacet(u, v);
          c = [255 * f, 196 * f, 40 * f];
        } else if (insideRim(u, v)) {
          c = [140, 170, 220];
        } else if (insideShield(u, v)) {
          const k = 1 - v * 0.45;
          c = [28 * k + 10, 60 * k + 15, 140 * k + 30];
        }
        if (c) { r += c[0]; g += c[1]; b += c[2]; a += 255; }
      }
    }
    const n = SS * SS;
    const i = (y * N + x) * 4;
    const cov = a / n;
    px[i] = cov ? Math.round((r / n) * (255 / cov)) : 0;
    px[i + 1] = cov ? Math.round((g / n) * (255 / cov)) : 0;
    px[i + 2] = cov ? Math.round((b / n) * (255 / cov)) : 0;
    px[i + 3] = Math.round(cov);
  }
}

// PNG encoding
const crcTable = new Int32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c;
});
function crc32(buf) {
  let c = -1;
  for (const byte of buf) c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(N, 0);
ihdr.writeUInt32BE(N, 4);
ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
const raw = Buffer.alloc(N * (N * 4 + 1));
for (let y = 0; y < N; y++) {
  raw[y * (N * 4 + 1)] = 0;
  px.copy(raw, y * (N * 4 + 1) + 1, y * N * 4, (y + 1) * N * 4);
}
const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk('IHDR', ihdr),
  chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
  chunk('IEND', Buffer.alloc(0)),
]);
fs.writeFileSync(out, png);
console.log('wrote', out, N + 'x' + N);
