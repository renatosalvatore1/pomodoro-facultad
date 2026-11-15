/* Textos: números en palabras, saludos, fechas y las frases de cada meditación */
import D from "./datos.json";

const UNI = ["cero", "un", "dos", "tres", "cuatro", "cinco", "seis", "siete", "ocho", "nueve", "diez", "once", "doce", "trece", "catorce", "quince",
  "dieciséis", "diecisiete", "dieciocho", "diecinueve", "veinte", "veintiún", "veintidós", "veintitrés", "veinticuatro", "veinticinco", "veintiséis",
  "veintisiete", "veintiocho", "veintinueve"];
const DEC = { 3: "treinta", 4: "cuarenta", 5: "cincuenta", 6: "sesenta", 7: "setenta", 8: "ochenta", 9: "noventa" };
// "doce", "cuarenta y ocho"; con un sustantivo masculino ("un minuto", "veintiún minutos")
export function palabras(n) {
  n = Math.round(n);
  if (n < 30) return UNI[n];
  if (n < 100) { const d = Math.floor(n / 10), u = n % 10; return DEC[d] + (u ? " y " + UNI[u] : ""); }
  return String(n);
}
export const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
export const minutosTxt = (n) => (n === 1 ? "un minuto" : `${palabras(n)} minutos`);
export const minDe = (seg) => Math.max(1, Math.round(seg / 60));

export function saludo(nombre, d = new Date()) {
  const h = d.getHours();
  const s = h >= 5 && h < 12 ? "Buen día" : h >= 12 && h < 20 ? "Buenas tardes" : "Buenas noches";
  return nombre ? `${s}, ${nombre}` : s;
}

// "quedan 7 minutos", redondeado para arriba; nunca segundos
export function quedan(seg) {
  if (seg <= 0) return "";
  if (seg < 60) return "falta menos de un minuto";
  const m = Math.ceil(seg / 60);
  return m === 1 ? "queda un minuto" : `quedan ${m} minutos`;
}
export function enMinutos(seg) {
  if (seg < 60) return "en menos de un minuto";
  const m = Math.ceil(seg / 60);
  return m === 1 ? "en un minuto" : `en ${m} minutos`;
}

const DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
export const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
export const diaSemana = (d) => `${DIAS[d.getDay()]} ${d.getDate()}`;
export const fechaLarga = (d) => `${d.getDate()} de ${MESES[d.getMonth()]}`;
export const pad = (n) => String(n).padStart(2, "0");
export const isoDia = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/* Lo que se dice de cada meditación:
   cola: completa "Doce minutos con guía…" en el inicio
   larga: descripción del detalle
   manana: para "Mañana sigue …" en el fin */
export const TXT = {
  "es-escaneo-corto": { cola: "Un recorrido breve por las sensaciones del cuerpo.", larga: "Un recorrido breve por el cuerpo, de la cabeza a los pies. Sirve para aterrizar en pocos minutos, o para arrancar antes de un rato en silencio.", manana: "un escaneo corto del cuerpo" },
  "es-basica": { cola: "Con la respiración como ancla, para empezar el día.", larga: "Una práctica corta con la respiración como ancla. Cuando la mente se va, la traés de vuelta, sin pelearte. Buena para empezar el día.", manana: "una práctica corta con la respiración" },
  "es-respiracion-cuerpo-sonidos": { cola: "Vas a ir de la respiración al cuerpo, y del cuerpo a lo que suena alrededor.", larga: "Empieza en la respiración, pasa a las sensaciones del cuerpo y termina abriéndose a los sonidos del lugar. Es la práctica de base del recorrido.", manana: "respiración, cuerpo y sonidos" },
  "es-completa": { cola: "La respiración, el cuerpo, los sonidos y lo que pasa por la mente.", larga: "La práctica más completa en español: la respiración, el cuerpo, los sonidos y, al final, los pensamientos y las emociones, mirados como algo que aparece y se va.", manana: "una práctica que suma los pensamientos y las emociones" },
  "es-dificultades": { cola: "Para cuando aparece una emoción incómoda o un dolor.", larga: "Para cuando aparece una emoción incómoda o un dolor. En lugar de pelearte con lo que sentís, practicás mirarlo con curiosidad y un poco de amabilidad.", manana: "una práctica para cuando algo pesa" },
  "en-short-body-scan": { cola: "Un recorrido breve por el cuerpo.", larga: "Un escaneo breve de las sensaciones del cuerpo. Sirve para aterrizar en pocos minutos o para arrancar un rato en silencio.", manana: "un escaneo corto del cuerpo, en inglés" },
  "en-body-and-sound": { cola: "El cuerpo y los sonidos alrededor como ancla.", larga: "Una práctica corta que usa el cuerpo y los sonidos del lugar como ancla.", manana: "una práctica corta con el cuerpo y los sonidos" },
  "en-breath-sound-body": { cola: "La respiración, los sonidos y el cuerpo.", larga: "La versión en inglés de la práctica de base: de la respiración al cuerpo y a los sonidos del lugar.", manana: "respiración, sonidos y cuerpo, en inglés" },
  "en-complete": { cola: "Respiración, sonidos, cuerpo, pensamientos y emociones.", larga: "Las instrucciones completas de UCLA: la respiración, los sonidos, el cuerpo y, al final, los pensamientos y las emociones.", manana: "la práctica completa, en inglés" },
  "en-difficulties": { cola: "Para cuando aparece una emoción difícil o un dolor.", larga: "Cómo acompañar una emoción difícil o un dolor físico sin pelearte con eso.", manana: "una práctica para cuando algo pesa" },
  "en-body-scan-sleep": { cola: "Un escaneo del cuerpo para quedarte dormido.", larga: "Un escaneo del cuerpo pensado para la cama: se hace acostado y no hace falta llegar despierto al final.", manana: "un escaneo del cuerpo para dormir" },
  "en-body-scan-4": { cola: "Un escaneo corto del cuerpo.", larga: "Un escaneo corto del cuerpo, del Melbourne Mindfulness Centre y Still Mind.", manana: "un escaneo corto del cuerpo" },
  "en-body-scan-15": { cola: "Un recorrido lento por el cuerpo, parte por parte.", larga: "Un escaneo del cuerpo sin apuro, de Vidyamala Burch (Breathworks). Recorrés las sensaciones parte por parte, sin querer cambiar nada.", manana: "un recorrido lento por el cuerpo" },
  "en-body-scan-23": { cola: "El escaneo del cuerpo del programa MBSR.", larga: "El escaneo corporal clásico del programa MBSR, del UC San Diego Center for Mindfulness.", manana: "el escaneo del cuerpo del programa MBSR" },
  "en-body-scan-47": { cola: "El escaneo completo del programa MBSR, para un día con tiempo.", larga: "La versión completa del escaneo del programa MBSR, larga y detallada. Para un día con tiempo.", manana: "el escaneo largo del cuerpo" },
  "en-sounds-3": { cola: "Atención solo a los sonidos.", larga: "Una práctica breve con los sonidos del lugar como único foco.", manana: "una práctica corta con los sonidos" },
  "en-breathing-space-3": { cola: "El espacio de respiración en tres pasos.", larga: "La pausa en tres pasos de MBCT: notar lo que hay, juntar la atención en la respiración y abrirla a todo el cuerpo.", manana: "el espacio de respiración en tres pasos" },
};
const CAMP = { "campanas-5": 0, "campanas-10": 0, "campanas-20": 0, "campanas-20-int5": 5, "campanas-30-int5": 5, "campanas-45-int5": 5 };

export const SES = Object.fromEntries(D.sesiones.map((s) => [s.id, s]));
export const SESIONES = D.sesiones;

// "Doce minutos con guía. Vas a ir…"  / con "en inglés" si corresponde
export function frase(s) {
  const m = minDe(s.seg);
  if (s.tipo === "campanas") {
    const iv = CAMP[s.id];
    return `${cap(minutosTxt(m))} de silencio, con una campana al principio${iv ? `, otra cada ${palabras(iv)} minutos` : ""} y otra al final.`;
  }
  const t = TXT[s.id] || {};
  return `${cap(minutosTxt(m))} con guía${s.idioma === "en" ? ", en inglés" : ""}. ${t.cola || ""}`.trim();
}
// "Diez minutos con guía, en español."
export function lineaDetalle(s) {
  const m = minDe(s.seg);
  if (s.tipo === "campanas") return `${cap(minutosTxt(m))} de silencio con campana.`;
  return `${cap(minutosTxt(m))} con guía, en ${s.idioma === "en" ? "inglés" : "español"}.`;
}
export function larga(s) {
  if (s.tipo === "campanas") return `Una pista de silencio con campana al empezar y al terminar${CAMP[s.id] ? `, y otra cada ${palabras(CAMP[s.id])} minutos` : ""}. Si querés elegir el tiempo y cada cuánto suena la campana, usá En silencio.`;
  return (TXT[s.id] || {}).larga || "";
}
export function credito(s) {
  if (s.tipo === "campanas") return `Campanas de The Free Mindfulness Project · ${s.licencia}`;
  if (s.fuente.startsWith("UCLA")) return s.idioma === "es"
    ? `Guía de Eric López, Ph.D., sobre el original de Diana Winston · UCLA Mindful · ${s.licencia}`
    : `Guía de Diana Winston · UCLA Mindful · ${s.licencia}`;
  return `Guía de ${s.autor} · The Free Mindfulness Project · ${s.licencia}`;
}
export const mb = (b) => `${(b / 1e6).toFixed(1).replace(".", ",")} MB`;

// ---------- El recorrido ----------
export const PROGRAMA = D.dias;
export const SEMANAS = D.semanas.map((w, i) => ({ ...w, txt: [
  "Una sola práctica todos los días, para que se vuelva costumbre.",
  "Se suma un escaneo del cuerpo un poco más largo, un día sí y uno no.",
  "Empezás a mirar la mente: qué aparece y cómo se va.",
  "Una guía corta y después silencio, con una campana cada tanto.",
][i] }));

// Las partes de un día del recorrido, listas para el reproductor
export function partesDia(n) {
  const d = PROGRAMA[n - 1];
  return d.sesiones.map((x) => (typeof x === "string" ? { tipo: "guia", id: x } : { tipo: "silencio", minutos: x.minutos, intervalo: x.intervalo_campana_min || 0 }));
}
export function segundosPartes(partes) {
  return partes.reduce((a, p) => a + (p.tipo === "guia" ? SES[p.id].seg : p.minutos * 60), 0);
}
export function tituloDia(n) {
  const p = partesDia(n);
  return p.length > 1 ? (p[0].tipo === "guia" && SES[p[0].id].seg < 360 ? "Guía corta y silencio" : "Guía y silencio") : SES[p[0].id].titulo;
}
function campanaTxt(minutos, iv) {
  if (!iv) return "con una campana al empezar y otra al terminar";
  if (minutos / iv === 2) return "con una campana a la mitad";
  return `con una campana cada ${palabras(iv)} minutos`;
}
export function fraseDia(n) {
  const p = partesDia(n);
  if (p.length === 1) return frase(SES[p[0].id]);
  const g = p.find((x) => x.tipo === "guia"), s = p.find((x) => x.tipo === "silencio");
  return `${cap(minutosTxt(minDe(SES[g.id].seg)))} con guía y después ${palabras(s.minutos)} en silencio, ${campanaTxt(s.minutos, s.intervalo)}.`;
}
// "Mañana sigue …" para el día n (el que viene)
export function mananaDia(n, anterior) {
  if (n > PROGRAMA.length) return "";
  const p = partesDia(n);
  if (p.length > 1) return "Mañana, una guía corta y después silencio, con campana.";
  const id = p[0].id;
  if (anterior && partesDia(anterior).length === 1 && partesDia(anterior)[0].id === id) return "Mañana, la misma práctica: repetirla es lo que la vuelve costumbre.";
  return `Mañana sigue ${(TXT[id] || {}).manana || SES[id].titulo}.`;
}
export const semanaDe = (dia) => Math.min(4, Math.floor((dia - 1) / 7) + 1);
