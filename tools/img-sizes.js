// Д8 (audit 14.12): pixel sizes of the imported pictures, so the build can give every <img> width and height
// and the text does not jump while they load. Run after new pictures land in assets/content:
//   node tools/img-sizes.js        → data/img-sizes.json  { "file.jpg": [w, h] }
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '..', 'assets', 'content');

function size(buf) {
  if (buf.slice(1, 4).toString() === 'PNG') return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
  if (buf.slice(0, 3).toString() === 'GIF') return [buf.readUInt16LE(6), buf.readUInt16LE(8)];
  if (buf[0] === 0xff && buf[1] === 0xd8) { // JPEG: walk the markers up to a frame header (SOF0..SOF15 without DHT/JPG/DAC)
    let i = 2;
    while (i < buf.length - 9) {
      if (buf[i] !== 0xff) { i++; continue; }
      const m = buf[i + 1];
      if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [buf.readUInt16BE(i + 7), buf.readUInt16BE(i + 5)];
      if (m === 0xd8 || m === 0x01 || (m >= 0xd0 && m <= 0xd7)) { i += 2; continue; }
      i += 2 + buf.readUInt16BE(i + 2);
    }
  }
  if (buf.slice(0, 4).toString() === 'RIFF' && buf.slice(8, 12).toString() === 'WEBP') {
    const t = buf.slice(12, 16).toString();
    if (t === 'VP8X') return [1 + buf.readUIntLE(24, 3), 1 + buf.readUIntLE(27, 3)];
    if (t === 'VP8 ') return [buf.readUInt16LE(26) & 0x3fff, buf.readUInt16LE(28) & 0x3fff];
    if (t === 'VP8L') { const b = buf.readUInt32LE(21); return [1 + (b & 0x3fff), 1 + ((b >> 14) & 0x3fff)]; }
  }
  return null;
}

const out = {};
let bad = 0;
for (const f of fs.readdirSync(dir).sort()) {
  const s = size(fs.readFileSync(path.join(dir, f)));
  if (s && s[0] > 0 && s[1] > 0) out[f] = s; else bad++;
}
fs.writeFileSync(path.join(__dirname, '..', 'data', 'img-sizes.json'), JSON.stringify(out));
console.log(`sizes: ${Object.keys(out).length}, unreadable: ${bad}`);
