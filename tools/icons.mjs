// Original geometric car + € emblem for IE Company Car BIK Calc.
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

function inRoundedRect(x, y, x0, y0, x1, y1, r) {
  if (x < x0 || x > x1 || y < y0 || y > y1) return false;
  const cx = x < x0 + r ? x0 + r : x > x1 - r ? x1 - r : x;
  const cy = y < y0 + r ? y0 + r : y > y1 - r ? y1 - r : y;
  return (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
}

function inCircle(x, y, cx, cy, r) {
  return (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = (x + 0.5) / n;
      const v = (y + 0.5) / n;
      // Car cabin + body + wheels cutout
      const cabin = inRoundedRect(u, v, 0.27, 0.31, 0.71, 0.52, 0.08);
      const body = inRoundedRect(u, v, 0.16, 0.45, 0.84, 0.66, 0.07);
      const wheelL = inCircle(u, v, 0.31, 0.67, 0.085);
      const wheelR = inCircle(u, v, 0.69, 0.67, 0.085);
      const hubL = inCircle(u, v, 0.31, 0.67, 0.036);
      const hubR = inCircle(u, v, 0.69, 0.67, 0.036);
      const windL = inRoundedRect(u, v, 0.32, 0.355, 0.48, 0.46, 0.03);
      const windR = inRoundedRect(u, v, 0.52, 0.355, 0.66, 0.46, 0.03);
      const badgeLine = inRoundedRect(u, v, 0.22, 0.79, 0.78, 0.825, 0.015);
      const isInk = ((cabin || body || wheelL || wheelR) && !windL && !windR && !hubL && !hubR) || badgeLine;
      data.writeUIntBE(isInk ? 0xf5f3ec : 0x214b3c, y * (n * 3 + 1) + 1 + x * 3, 3);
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
