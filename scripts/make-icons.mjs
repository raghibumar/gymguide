// Draws the app icons (orange square with a white dumbbell) as PNG files.
// Run once with: node scripts/make-icons.mjs
import fs from 'node:fs'
import zlib from 'node:zlib'

const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0 })
const crc = (buf) => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0 }
const chunk = (type, data) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length)
  const body = Buffer.concat([Buffer.from(type), data])
  const sum = Buffer.alloc(4); sum.writeUInt32BE(crc(body))
  return Buffer.concat([len, body, sum])
}

// Is the point inside a rounded bar? (all sizes are parts of the icon, 0 to 1)
const bar = (x, y, cx, cy, w, h) => {
  const r = Math.min(w, h) / 2
  const dx = Math.max(Math.abs(x - cx) - (w / 2 - r), 0), dy = Math.max(Math.abs(y - cy) - (h / 2 - r), 0)
  return Math.hypot(dx, dy) <= r
}
const dumbbell = (x, y) =>
  bar(x, y, 0.5, 0.5, 0.4, 0.075) || bar(x, y, 0.33, 0.5, 0.085, 0.4) || bar(x, y, 0.67, 0.5, 0.085, 0.4) ||
  bar(x, y, 0.22, 0.5, 0.075, 0.22) || bar(x, y, 0.78, 0.5, 0.075, 0.22)

function icon(size, file) {
  const S = 3 // draw each dot 3x3 times and average, so edges are smooth
  const raw = Buffer.alloc((size * 4 + 1) * size)
  for (let py = 0; py < size; py++) {
    raw[py * (size * 4 + 1)] = 0
    for (let px = 0; px < size; px++) {
      let r = 0, g = 0, b = 0
      for (let sy = 0; sy < S; sy++) for (let sx = 0; sx < S; sx++) {
        const x = (px + (sx + 0.5) / S) / size, y = (py + (sy + 0.5) / S) / size
        const t = (x + y) / 2 // colour goes from light orange (top left) to red-orange (bottom right)
        if (dumbbell(x, y)) { r += 255; g += 255; b += 255 }
        else { r += 255 + (238 - 255) * t; g += 138 + (58 - 138) * t; b += 31 + (12 - 31) * t }
      }
      const i = py * (size * 4 + 1) + 1 + px * 4, n = S * S
      raw[i] = r / n; raw[i + 1] = g / n; raw[i + 2] = b / n; raw[i + 3] = 255
    }
  }
  const head = Buffer.alloc(13); head.writeUInt32BE(size, 0); head.writeUInt32BE(size, 4); head[8] = 8; head[9] = 6
  fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', zlib.deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]))
  console.log('made', file)
}
icon(192, 'public/icon-192.png')
icon(512, 'public/icon-512.png')
icon(180, 'public/apple-touch-icon.png')
