// Arma public/meditacion/index.html (React + la app, todo en un archivo)
import fs from "node:fs";
import { buildSync } from "esbuild";
const js = buildSync({
  entryPoints: ["src/app.jsx"], bundle: true, write: false, format: "iife", target: "es2019", charset: "utf8", minify: true,
  jsx: "automatic", loader: { ".js": "jsx" }, define: { "process.env.NODE_ENV": '"production"' }, legalComments: "none",
}).outputFiles[0].text;
const html = fs.readFileSync("src/index.html", "utf8").replace("<script>/*APP*/</script>", () => `<script>/* Meditación · incluye React (MIT) */\n${js.replace(/<\/script/gi, "<\\/script")}</script>`);
fs.mkdirSync("public/meditacion", { recursive: true });
fs.writeFileSync("public/meditacion/index.html", html);
console.log("ok", Math.round(html.length / 1024), "KB");
