/* Datos del usuario: quedan en este celular (localStorage). Sin cuentas ni servidor. */
import { isoDia } from "./texto.js";

const CLAVE = "meditacion-v1";
export const INICIAL = {
  version: 1,
  bienvenida: false,       // ya vio la bienvenida
  nombre: "",
  tema: "auto",            // auto | claro | oscuro
  acento: "Ámbar",
  pantalla: "apagar",      // apagar | encendida
  idioma: "es",
  volumen: 0.7,
  progreso: 0,             // último día del recorrido completado (0 a 28)
  cierreVisto: false,      // ya vio "Terminaste el recorrido"
  mi_sesion: null,
  favoritos: [],
  libre: { minutos: 15, intervalo: 5, guia: "es-escaneo-corto" },
  presets: [{ nombre: "Mañana", minutos: 15, intervalo: 5, guia: "es-escaneo-corto" }, { nombre: "Noche", minutos: 10, intervalo: 0, guia: null }],
  historial: [],           // { id, fecha, tipo: recorrido|biblioteca|silencio, ref, dia, config, titulo, seg, total, completa, nota }
};

export function leer() {
  try {
    const x = JSON.parse(localStorage.getItem(CLAVE) || "null");
    if (x && typeof x === "object") return { ...INICIAL, ...x, libre: { ...INICIAL.libre, ...(x.libre || {}) } };
  } catch (e) { /* datos rotos o bloqueados */ }
  return { ...INICIAL };
}
export function escribir(d) { try { localStorage.setItem(CLAVE, JSON.stringify(d)); return true; } catch (e) { return false; } }

// ---------- Cuentas sobre el historial ----------
const lunes = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
export function diasEstaSemana(hist, hoy = new Date()) {
  const desde = lunes(hoy).getTime();
  return new Set(hist.filter((h) => h.completa && h.fecha >= desde).map((h) => isoDia(new Date(h.fecha)))).size;
}
export const meditoHoy = (hist, hoy = new Date()) => hist.some((h) => h.completa && isoDia(new Date(h.fecha)) === isoDia(hoy));
export function porDia(hist) {
  const m = {};
  hist.forEach((h) => { const k = isoDia(new Date(h.fecha)); m[k] = m[k] === "completo" || h.completa ? "completo" : "medias"; });
  return m;
}

// ---------- Copia (exportar / importar) ----------
export function copia(d) {
  const { version, nombre, tema, acento, pantalla, idioma, volumen, progreso, cierreVisto, mi_sesion, favoritos, libre, presets, historial } = d;
  return { app: "meditacion", exportado: new Date().toISOString(), datos: { version, nombre, tema, acento, pantalla, idioma, volumen, progreso, cierreVisto, mi_sesion, favoritos, libre, presets, historial } };
}
export function desdeCopia(json) {
  const x = typeof json === "string" ? JSON.parse(json) : json;
  const d = x && x.app === "meditacion" ? x.datos : x;
  if (!d || !Array.isArray(d.historial)) throw new Error("Ese archivo no es una copia de Meditación.");
  return { ...INICIAL, ...d, bienvenida: true, libre: { ...INICIAL.libre, ...(d.libre || {}) } };
}
