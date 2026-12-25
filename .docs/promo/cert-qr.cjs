// QR для сертификата → cert-qr.js. Нужен npm-пакет qrcode: NODE_PATH=<папка>/node_modules node cert-qr.cjs
const QRCode = require("qrcode"), fs = require("fs"), path = require("path");
QRCode.toString("https://t.me/kvashin", { type: "svg", errorCorrectionLevel: "M", margin: 4 }).then((svg) =>
  fs.writeFileSync(path.join(__dirname, "cert-qr.js"), "// сгенерировано cert-qr.cjs\nconst QR = " + JSON.stringify(svg.trim()) + ";\n"));
