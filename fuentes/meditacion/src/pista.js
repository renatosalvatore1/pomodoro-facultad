/* Pista de silencio con campanas, armada en el navegador.
   Son frames MP3 sueltos (32 kHz, mono, 64 kbps, sin "bit reservoir"): cada frame dura 36 ms y se decodifica solo,
   así que se pueden pegar uno detrás de otro. Resultado: un único MP3 con las campanas en el segundo exacto,
   que suena con la pantalla bloqueada porque es un audio común y no depende de timers. */
export const FRAME = 288, SEG = 0.036;

// Momentos (en segundos desde el comienzo de la pista) en que suena la campana
export function campanas({ prep = 0, minutos, intervalo = 0 }) {
  const fin = prep + minutos * 60, t = [prep];
  if (intervalo > 0) for (let k = intervalo * 60; k < minutos * 60 - 1; k += intervalo * 60) t.push(prep + k);
  t.push(fin);
  return t;
}

export function armarPista({ campana, silencio, prep = 0, minutos, intervalo = 0 }) {
  const sil = silencio.subarray(0, FRAME);
  const nCamp = Math.floor(campana.length / FRAME);
  const ts = campanas({ prep, minutos, intervalo });
  const total = Math.round((prep + minutos * 60) / SEG) + nCamp;
  const out = new Uint8Array(total * FRAME);
  for (let i = 0; i < total; i++) out.set(sil, i * FRAME);
  for (const t of ts) {
    const a = Math.round(t / SEG);
    const n = Math.min(nCamp, total - a);
    out.set(campana.subarray(0, n * FRAME), a * FRAME);
  }
  return { bytes: out, duracion: total * SEG, campanas: ts };
}
