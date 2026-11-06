// Arma public/vaquita/index.html: toma la página publicada (React, fuentes, estilos) y cambia solo el código de Vaquita
import fs from "node:fs";
import { buildSync } from "esbuild";
const [, , base, out] = process.argv;
const vq = buildSync({
  entryPoints: ["src/vaquita/main.jsx"], bundle: true, write: false, format: "iife", target: "es2019", charset: "utf8", minify: true,
  loader: { ".js": "jsx" }, jsx: "transform", legalComments: "none",
}).outputFiles[0].text;
const safe = (s) => s.replace(/<\/script/gi, "<\\/script");
const html = fs.readFileSync(base, "utf8");
const marca = "<script>/* qrcode-generator (MIT, Kazuhiko Arase) incluido en el paquete */\n";
const i = html.indexOf(marca), j = html.indexOf("</script>", i);
if (i < 0 || j < 0) throw new Error("no encontré el script de Vaquita");
fs.writeFileSync(out, html.slice(0, i + marca.length) + safe(vq) + html.slice(j));
console.log("ok", vq.length);
