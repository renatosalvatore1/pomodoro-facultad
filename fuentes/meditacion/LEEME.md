# Código fuente de Meditación (/meditacion)

No se publica: Vercel solo sirve `public/`.

- `src/app.jsx` — pantallas. `src/motor.js` — audio de la sesión. `src/pista.js` — arma el MP3 de silencio con las campanas.
- `src/texto.js` — frases y números en palabras. `src/datos.js` — lo que se guarda en el celular. `src/datos.json` — catálogo y recorrido (lo genera `gen-datos.py` con la duración real de cada audio).
- Los audios están en `public/meditacion/audios/`. La campana (`campana-NN.mp3`, seis volúmenes) sale de `campanas-5.mp3` de The Free Mindfulness Project (CC BY-NC-SA 3.0), en frames MP3 de 32 kHz, mono, 64 kbps y sin bit reservoir, para poder pegarlos.

Para rearmar la página:

```
npm install
node build.mjs     # escribe public/meditacion/index.html; copiarlo a ../../public/meditacion/
```
