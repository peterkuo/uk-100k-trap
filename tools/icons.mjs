// Minimalist geometric £100k cliff & shield-bar icon generator for uk-100k-trap.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function inRoundedRect(x, y, rx, ry, rw, rh, rad) {
  if (x < rx || x > rx + rw || y < ry || y > ry + rh) return false;
  const cx = x < rx + rad ? rx + rad : x > rx + rw - rad ? rx + rw - rad : x;
  const cy = y < ry + rad ? ry + rad : y > ry + rh - rad ? ry + rh - rad : y;
  return (x - cx) ** 2 + (y - cy) ** 2 <= rad ** 2;
}

function isPixelInk(nx, ny) {
  // Minimalist geometric £ + horizontal threshold bar (100% self-authored)
  // Threshold horizon line at y = 0.72
  if (ny >= 0.70 && ny <= 0.76 && nx >= 0.22 && nx <= 0.78) return true;
  // Vertical £ stem at x = 0.38..0.45, y = 0.26..0.64
  const inLoopTop = (nx - 0.50) ** 2 + (ny - 0.34) ** 2 <= 0.14 ** 2 &&
                    (nx - 0.50) ** 2 + (ny - 0.34) ** 2 >= 0.08 ** 2 &&
                    (ny <= 0.36 || nx <= 0.50);
  const inStem = nx >= 0.36 && nx <= 0.43 && ny >= 0.32 && ny <= 0.64;
  const inCrossbar = nx >= 0.28 && nx <= 0.56 && ny >= 0.46 && ny <= 0.52;
  const inBase = nx >= 0.36 && nx <= 0.64 && ny >= 0.59 && ny <= 0.65;
  // Right-side step-down cliff accent bar (terracotta or cream)
  return inLoopTop || inStem || inCrossbar || inBase;
}

function isStepAccent(nx, ny) {
  // Clean geometric step-up arrow / bar on right side showing pension recovery
  return inRoundedRect(nx, ny, 0.64, 0.30, 0.10, 0.35, 0.02);
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const nx = (x + 0.5) / n;
      const ny = (y + 0.5) / n;
      let color = 0x345747; // Muji forest green background
      if (isPixelInk(nx, ny)) color = 0xf5f3ec; // Warm cream ink
      else if (isStepAccent(nx, ny)) color = 0xc9b99a; // Muted sand bar
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
console.log('Generated icons/app-{180,192,512}.png');
