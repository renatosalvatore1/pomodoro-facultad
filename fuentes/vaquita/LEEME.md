# Código fuente de Vaquita (interfaz)

No se publica: Vercel solo sirve `public/`. Para rearmar `public/vaquita/index.html`:

```
mkdir -p cloud-src/lib && cp ../../lib/vaquita-core.js cloud-src/lib/
npm install --no-save esbuild qrcode-generator
node build-vaquita.mjs ../../public/vaquita/index.html ../../public/vaquita/index.html
```
