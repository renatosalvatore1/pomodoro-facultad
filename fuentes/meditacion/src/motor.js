/* Motor de audio de una sesión.
   - Todo suena en UN solo elemento <audio>: así sigue con la pantalla bloqueada y aparece en la pantalla de bloqueo.
   - Las guías se reproducen tal cual (licencia ND), una detrás de otra.
   - El silencio es un MP3 armado en el momento con las campanas en su segundo exacto (ver pista.js): no hay timers. */
import { armarPista, campanas as tiemposCampana } from "./pista.js";
import { SES } from "./texto.js";

const BASE = "/meditacion/";
export const CACHE = "meditacion-audios-v1";
const NIVELES = [15, 30, 45, 60, 80, 100];
export const nivelCampana = (vol) => NIVELES.reduce((a, b) => (Math.abs(b / 100 - vol) < Math.abs(a / 100 - vol) ? b : a));

// ---------- Archivos guardados para usar sin internet ----------
const abrir = () => (typeof caches !== "undefined" ? caches.open(CACHE) : Promise.reject(new Error("sin caché")));
export async function guardado(archivo) { try { return !!(await (await abrir()).match(BASE + archivo)); } catch (e) { return false; } }
export async function guardados() {
  try { const ks = await (await abrir()).keys(); return new Set(ks.map((r) => new URL(r.url).pathname.replace(BASE, ""))); } catch (e) { return new Set(); }
}
export async function guardar(archivo) {
  const c = await abrir();
  if (await c.match(BASE + archivo)) return true;
  const r = await fetch(BASE + archivo, { cache: "no-store" });
  if (!r.ok) throw new Error("No se pudo bajar");
  await c.put(BASE + archivo, r);
  try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) { /* noop */ }
  return true;
}
export async function borrar(archivo) { try { await (await abrir()).delete(BASE + archivo); } catch (e) { /* noop */ } }
// URL para reproducir: la copia guardada si está; si no, la de internet (y se guarda en segundo plano)
async function urlDe(archivo) {
  try {
    const r = await (await abrir()).match(BASE + archivo);
    if (r) return { url: URL.createObjectURL(await r.blob()), local: true };
  } catch (e) { /* sin caché */ }
  if (navigator.onLine !== false) guardar(archivo).catch(() => {});
  return { url: BASE + archivo, local: false };
}

// ---------- Sonidos de base (campana y silencio): se bajan una vez ----------
let base = null;
export function cargarBase() {
  if (!base) base = Promise.all([fetch(BASE + "audios/silencio.mp3"), ...NIVELES.map((n) => fetch(`${BASE}audios/campana-${n}.mp3`))])
    .then((rs) => Promise.all(rs.map((r) => { if (!r.ok) throw new Error("base"); return r.arrayBuffer(); })))
    .then(([s, ...c]) => ({ silencio: new Uint8Array(s), campana: Object.fromEntries(NIVELES.map((n, i) => [n, new Uint8Array(c[i])])) }))
    .catch((e) => { base = null; throw e; });
  return base;
}
const blobMp3 = (bytes) => URL.createObjectURL(new Blob([bytes], { type: "audio/mpeg" }));
// Medio segundo de silencio, para "despertar" el audio dentro del toque (iOS pide un gesto para el primer play)
let despertador = null;
function silencioCorto() {
  if (!despertador) {
    // 14 frames de un MP3 de silencio mínimo armado a mano no es trivial: usamos un WAV de 0,5 s
    const sr = 8000, n = sr / 2, b = new ArrayBuffer(44 + n), v = new DataView(b);
    const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    w(0, "RIFF"); v.setUint32(4, 36 + n, true); w(8, "WAVE"); w(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, sr, true); v.setUint32(28, sr, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, "data"); v.setUint32(40, n, true);
    for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
    despertador = URL.createObjectURL(new Blob([b], { type: "audio/wav" }));
  }
  return despertador;
}

export function probarCampana(vol) {
  const a = new Audio(`${BASE}audios/campana-${nivelCampana(vol)}.mp3`);
  a.play().catch(() => {});
  setTimeout(() => { try { a.pause(); } catch (e) { /* noop */ } }, 6000);
}

/* Partes de una sesión:
   { tipo: "guia", id }                          una meditación del catálogo
   { tipo: "silencio", minutos, intervalo, prep } silencio con campanas (prep: segundos para acomodarse antes de la 1.ª campana)
   { tipo: "prep", seg }                         solo silencio, antes de una guía */
export class Motor {
  constructor() {
    this.audio = new Audio();
    this.audio.preload = "auto";
    this.audio.setAttribute("playsinline", "");
    this.partes = []; this.i = 0; this.estado = "quieto"; this.oyentes = new Set(); this.urls = [];
    const a = this.audio;
    a.addEventListener("timeupdate", () => this.avisar());
    a.addEventListener("ended", () => this.siguiente());
    a.addEventListener("loadedmetadata", () => {
      const p = this.partes[this.i];
      if (p && p.tipo === "guia" && isFinite(a.duration) && a.duration > 0) { p.dur = a.duration; p.cuenta = a.duration; this.avisar(); }
    });
    a.addEventListener("error", () => { if (this.estado === "sonando" || this.estado === "cargando") { this.error = "No se pudo cargar el audio."; this.estado = "error"; this.avisar(); } });
    a.addEventListener("pause", () => { if (this.estado === "sonando" && !a.ended && !this.cambiando) { this.estado = "pausa"; this.avisar(); } });
    a.addEventListener("play", () => { if (this.estado === "pausa") { this.estado = "sonando"; this.avisar(); } });
  }
  on(f) { this.oyentes.add(f); return () => this.oyentes.delete(f); }
  avisar() { this.oyentes.forEach((f) => f(this)); }

  // Tiene que llamarse dentro del toque del usuario
  despertar() {
    try {
      this.audio.src = silencioCorto();
      const p = this.audio.play(); if (p && p.catch) p.catch(() => {});
      if (navigator.audioSession) navigator.audioSession.type = "playback";
    } catch (e) { /* noop */ }
  }

  async empezar(partes, { titulo, volumen, artwork }) {
    this.limpiar();
    this.estado = "cargando"; this.error = null; this.titulo = titulo; this.avisar();
    try {
      const b = await cargarBase();
      const camp = b.campana[nivelCampana(volumen)];
      this.partes = [];
      for (const p of partes) {
        if (p.tipo === "guia") {
          const s = SES[p.id];
          this.partes.push({ ...p, titulo: s.titulo, archivo: s.archivo, dur: s.seg, cuenta: s.seg, offset: 0 });
        } else if (p.tipo === "silencio") {
          const prep = p.prep || 0;
          const r = armarPista({ campana: camp, silencio: b.silencio, prep, minutos: p.minutos, intervalo: p.intervalo || 0 });
          const url = blobMp3(r.bytes); this.urls.push(url);
          this.partes.push({ ...p, url, dur: r.duracion, cuenta: p.minutos * 60, offset: prep, campanas: r.campanas });
        } else if (p.tipo === "prep") {
          const r = armarPista({ campana: new Uint8Array(0), silencio: b.silencio, prep: p.seg, minutos: 0 });
          const url = blobMp3(r.bytes.subarray(0, Math.round(p.seg / 0.036) * 288)); this.urls.push(url);
          this.partes.push({ ...p, url, dur: p.seg, cuenta: 0, offset: p.seg });
        }
      }
    } catch (e) {
      this.estado = "error"; this.error = "No se pudo preparar la sesión. Revisá la conexión."; this.avisar(); return;
    }
    this.sesionMedia(artwork);
    await this.ir(0);
  }

  async ir(i) {
    this.i = i;
    const p = this.partes[i];
    if (!p) { this.terminar(true); return; }
    if (p.tipo === "guia" && !p.url) {
      const u = await urlDe(p.archivo);
      p.url = u.url; if (u.local) this.urls.push(u.url);
    }
    this.cambiando = true;
    this.audio.src = p.url;
    this.estado = "sonando";
    try { await this.audio.play(); } catch (e) {
      // Si el navegador no deja seguir solo (raro), queda en pausa y el botón lo retoma
      this.estado = "pausa";
    }
    this.cambiando = false;
    this.avisar();
  }
  siguiente() { if (this.estado === "sonando" || this.estado === "pausa") this.ir(this.i + 1); }
  saltarPrep() {
    const p = this.partes[this.i];
    if (!p) return;
    if (p.tipo === "prep") this.ir(this.i + 1);
    else if (p.offset && this.audio.currentTime < p.offset) this.audio.currentTime = Math.max(0, p.offset - 0.2);
  }
  pausar() { if (this.estado === "sonando") { this.estado = "pausa"; this.audio.pause(); this.avisar(); } }
  seguir() { if (this.estado === "pausa") { this.estado = "sonando"; this.audio.play().catch(() => {}); this.avisar(); } }
  terminar(completa) {
    if (this.estado === "fin") return;
    this.resumen = { escuchado: this.escuchado(), total: this.total(), completa: !!completa };
    this.estado = "fin";
    try { this.audio.pause(); } catch (e) { /* noop */ }
    if ("mediaSession" in navigator) navigator.mediaSession.playbackState = "none";
    this.avisar();
  }
  limpiar() {
    try { this.audio.pause(); } catch (e) { /* noop */ }
    this.urls.forEach((u) => URL.revokeObjectURL(u)); this.urls = [];
    this.partes = []; this.i = 0; this.estado = "quieto"; this.resumen = null;
  }

  // ---------- Lo que muestra la pantalla ----------
  total() { return this.partes.reduce((a, p) => a + p.cuenta, 0); }
  escuchado() {
    let s = 0;
    for (let j = 0; j < this.i && j < this.partes.length; j++) s += this.partes[j].cuenta;
    const p = this.partes[this.i];
    if (p && this.estado !== "fin") s += Math.min(p.cuenta, Math.max(0, this.audio.currentTime - p.offset));
    return s;
  }
  preparando() {
    const p = this.partes[this.i];
    if (!p || this.estado === "cargando") return null;
    if (p.tipo === "prep") return { seg: Math.max(0, p.dur - this.audio.currentTime), sigue: "guia" };
    if (p.tipo === "silencio" && p.offset && this.audio.currentTime < p.offset) return { seg: p.offset - this.audio.currentTime, sigue: "campana" };
    return null;
  }
  // Silencio después de una guía (día 22 en adelante) o con campanas: cuánto falta para la próxima campana de intervalo
  silencio() {
    const p = this.partes[this.i];
    if (!p || p.tipo !== "silencio") return null;
    const t = this.audio.currentTime;
    const prox = (p.campanas || []).slice(1, -1).find((c) => c > t + 0.5);
    return { despuesDeGuia: this.partes.slice(0, this.i).some((x) => x.tipo === "guia"), proxima: prox != null ? prox - t : null };
  }

  sesionMedia(artwork) {
    if (!("mediaSession" in navigator)) return;
    try {
      navigator.mediaSession.metadata = new MediaMetadata({ title: this.titulo, artist: "Meditación", artwork: artwork ? [{ src: artwork, sizes: "512x512", type: "image/png" }] : [] });
      navigator.mediaSession.setActionHandler("play", () => this.seguir());
      navigator.mediaSession.setActionHandler("pause", () => this.pausar());
      ["seekbackward", "seekforward", "seekto", "previoustrack", "nexttrack"].forEach((a) => { try { navigator.mediaSession.setActionHandler(a, null); } catch (e) { /* noop */ } });
    } catch (e) { /* noop */ }
  }
}

export { tiemposCampana };
