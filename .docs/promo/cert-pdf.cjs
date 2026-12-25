// Обрезает PDF из Chrome до 216×105 мм и ставит TrimBox 210×99 мм. Нужен npm-пакет pdf-lib.
// 1) chrome --headless --allow-file-access-from-files --no-pdf-header-footer --print-to-pdf=raw.pdf "file:///…/cert.html?print"
// 2) NODE_PATH=<папка>/node_modules node cert-pdf.cjs raw.pdf nuts-cert-print.pdf
const { PDFDocument } = require("pdf-lib"), fs = require("fs"), mm = 72 / 25.4;
(async () => {
  const [, , src, out] = process.argv, d = await PDFDocument.load(fs.readFileSync(src));
  for (const p of d.getPages()) {
    const y = p.getHeight() - 105 * mm;
    p.setMediaBox(0, y, 216 * mm, 105 * mm);
    p.setCropBox(0, y, 216 * mm, 105 * mm);
    p.setBleedBox(0, y, 216 * mm, 105 * mm);
    p.setTrimBox(3 * mm, y + 3 * mm, 210 * mm, 99 * mm);
  }
  d.setTitle("Сертификат Nuts 50 000 ₽, 210×99 мм, вылеты 3 мм");
  fs.writeFileSync(out, await d.save());
})();
