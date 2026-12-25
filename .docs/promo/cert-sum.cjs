// Сумма «50 000 ₽» кривыми → печатает path для svg.sum в cert.html. Текст с градиентом нельзя: в PDF он
// становится шрифтом Type 3, и PDFium (Chrome, Edge) его не рисует. Нужен npm-пакет fontkit:
// NODE_PATH=<папка>/node_modules node cert-sum.cjs
const fk = require("fontkit"), path = require("path"), dir = path.join(__dirname, "../../vendor/fonts/");
const open = (n) => fk.openSync(dir + n).getVariation({ wght: 900 });
const lat = open("Yq6W-LOTXCb04q32xlpwu8Zf.woff2"), cyr = open("Yq6W-LOTXCb04q32xlpwv8ZfrxE.woff2");
const size = 216, k = size / 1000, gap = -0.055 * size, y = 201;
let x = 0, d = "";
const put = (g) => { d += g.path.scale(k, -k).translate(x, y).toSVG().replace(/-?\d+\.\d+/g, (v) => +(+v).toFixed(2)); x += g.advanceWidth * k + gap; };
for (const g of lat.layout("50 000 ").glyphs) put(g);
x += 4.3;
const r = cyr.glyphForCodePoint(0x420), left = x + r.bbox.minX * k;
put(r);
// черта рубля
const b = [left - 26, 170, 130, 17].map((v) => +v.toFixed(2));
console.log(`<path d="${d}"/><path d="M${b[0]} ${b[1]}h${b[2]}v${b[3]}h-${b[2]}z"/>`);
