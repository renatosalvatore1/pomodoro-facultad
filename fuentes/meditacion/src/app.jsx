/* ---------- Meditación: la app ---------- */
import React, { useState, useEffect, useRef, useMemo, useCallback, useContext, createContext } from "react";
import { createRoot } from "react-dom/client";
import { tokens, ACENTOS, I } from "./tema.js";
import * as X from "./texto.js";
import { SES, SESIONES, PROGRAMA, SEMANAS, partesDia, tituloDia, fraseDia, mananaDia, segundosPartes, semanaDe, cap, minutosTxt, minDe, palabras } from "./texto.js";
import { leer, escribir, diasEstaSemana, meditoHoy, porDia, copia, desdeCopia, INICIAL } from "./datos.js";
import { Motor, cargarBase, guardar, borrar, guardados, probarCampana } from "./motor.js";

const Ctx = createContext(null);
const useApp = () => useContext(Ctx);
const DISP = "'Bricolage Grotesque', system-ui, -apple-system, sans-serif";
const LARGO = PROGRAMA.length;
const sinTilde = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const reducir = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Piezas ---------- */
const Svg = ({ d, size = 22, fill = "none", sw = 2, style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={fill === "none" ? "currentColor" : "none"} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={style}><path d={d} /></svg>
);
function Boton({ children, onClick, disabled, id, style, kind = "acc", icon, type = "button" }) {
  const { acc, t } = useApp();
  const k = kind === "acc" ? { background: acc.btn, color: acc.onBtn } : { background: "transparent", color: t.ink2, border: `1px solid ${t.line}` };
  return (
    <button type={type} id={id} onClick={onClick} disabled={disabled} style={{ minHeight: 58, width: "100%", border: 0, borderRadius: 29, font: "inherit", fontSize: 17, fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "center", gap: 10, cursor: disabled ? "default" : "pointer", opacity: disabled ? 0.45 : 1, ...k, ...style }}>
      {icon && <Svg d={icon} size={18} fill="currentColor" />}{children}
    </button>
  );
}
function Volver({ onClick, right }) {
  const { t } = useApp();
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", minHeight: 44 }}>
      <button type="button" aria-label="Volver" onClick={onClick} style={{ width: 44, height: 44, marginLeft: -12, border: 0, background: "transparent", color: t.ink2, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}><Svg d={I.back} size={24} /></button>
      {right}
    </div>
  );
}
function Interior({ titulo, sub, fz = 36, right, children, fallback = "" }) {
  const { t, back } = useApp();
  return (
    <div style={{ minHeight: "100dvh", boxSizing: "border-box", padding: "calc(env(safe-area-inset-top) + 56px) 28px calc(env(safe-area-inset-bottom) + 40px)", display: "flex", flexDirection: "column", background: t.plain }}>
      <Volver onClick={() => back(fallback)} right={right} />
      {titulo && <h1 style={{ margin: "24px 0 0", fontFamily: DISP, fontSize: fz, fontWeight: 400, letterSpacing: "-0.03em", lineHeight: 1.1 }}>{titulo}</h1>}
      {sub && <p style={{ margin: "12px 0 0", fontSize: 17, lineHeight: 1.55, color: t.ink2 }}>{sub}</p>}
      {children}
    </div>
  );
}
function Fila({ onClick, children, id, style, label, pressed }) {
  const { t } = useApp();
  return (
    <button type="button" id={id} onClick={onClick} aria-label={label} aria-pressed={pressed} style={{ width: "100%", minHeight: 56, padding: "10px 0", boxSizing: "border-box", border: 0, borderBottom: `1px solid ${t.line}`, background: "transparent", color: "inherit", font: "inherit", textAlign: "left", display: "flex", alignItems: "center", gap: 12, cursor: onClick ? "pointer" : "default", ...style }}>{children}</button>
  );
}
const Chev = () => { const { t } = useApp(); return <Svg d={I.chevR} size={18} style={{ color: t.muted, flex: "none" }} />; };
const H2 = ({ children, style }) => { const { t } = useApp(); return <h2 style={{ margin: "0 0 2px", fontSize: 14, fontWeight: 500, color: t.muted, ...style }}>{children}</h2>; };

/* Hoja que sube desde abajo: dialog con foco atrapado */
function Hoja({ titulo, texto, onClose, children, oscura, id }) {
  const { t } = useApp();
  const ref = useRef(null);
  useEffect(() => {
    const prev = document.activeElement;
    const el = ref.current;
    const foco = () => el.querySelectorAll('button:not([disabled]), input, [href], [tabindex]:not([tabindex="-1"])');
    (foco()[0] || el).focus();
    const k = (e) => {
      if (e.key === "Escape") { e.preventDefault(); onClose(); }
      if (e.key === "Tab") { const f = [...foco()]; if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } }
    };
    document.addEventListener("keydown", k);
    return () => { document.removeEventListener("keydown", k); prev && prev.focus && prev.focus(); };
  }, []);
  const c = oscura ? { bg: "#141210", ink: "#E9E6DF", ink2: "#A9A49B", grab: "#2E2B27", scrim: "rgba(0,0,0,0.5)" } : { bg: t.sheet, ink: t.ink, ink2: t.ink2, grab: t.line, scrim: t.scrim };
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 50 }}>
      <div aria-hidden="true" onClick={onClose} style={{ position: "absolute", inset: 0, background: c.scrim, animation: "fundido .2s ease-out" }} />
      <section ref={ref} id={id} role="dialog" aria-modal="true" aria-labelledby="hoja-t" tabIndex={-1} style={{ position: "absolute", left: 0, right: 0, bottom: 0, maxWidth: 480, margin: "0 auto", maxHeight: "88dvh", overflowY: "auto", boxSizing: "border-box", padding: "12px 28px calc(env(safe-area-inset-bottom) + 40px)", borderRadius: "30px 30px 0 0", background: c.bg, color: c.ink, display: "flex", flexDirection: "column", outline: "none", animation: "subir .28s cubic-bezier(.2,.8,.2,1)" }}>
        <span aria-hidden="true" style={{ alignSelf: "center", width: 40, height: 5, borderRadius: 3, background: c.grab }} />
        <h2 id="hoja-t" style={{ margin: "24px 0 0", fontFamily: DISP, fontSize: 28, fontWeight: 400, letterSpacing: "-0.02em", lineHeight: 1.15 }}>{titulo}</h2>
        {texto && <p style={{ margin: "10px 0 0", fontSize: 16, lineHeight: 1.55, color: c.ink2 }}>{texto}</p>}
        {children}
      </section>
    </div>
  );
}
function Opciones({ opciones, valor, onElegir, label }) {
  const { t, acc } = useApp();
  return (
    <div role="radiogroup" aria-label={label} style={{ marginTop: 14, display: "flex", flexDirection: "column" }}>
      {opciones.map((o, i) => o.titulo ? <span key={"h" + i} style={{ padding: "20px 0 4px", fontSize: 13.5, color: t.muted }}>{o.titulo}</span> : (
        <button key={String(o.v)} type="button" role="radio" aria-checked={o.v === valor} onClick={() => onElegir(o.v)} style={{ minHeight: 54, display: "flex", alignItems: "center", gap: 12, padding: 0, border: 0, borderBottom: `1px solid ${t.line}`, background: "transparent", color: "inherit", font: "inherit", textAlign: "left", cursor: "pointer" }}>
          <span style={{ flex: 1, fontSize: 17 }}>{o.l}</span>{o.r && <span style={{ fontSize: 14.5, color: t.muted }}>{o.r}</span>}
          <span aria-hidden="true" style={{ flex: "none", width: 22, height: 22, boxSizing: "border-box", borderRadius: "50%", border: o.v === valor ? `7px solid ${acc.btn}` : `1.5px solid ${t.muted}` }} />
        </button>
      ))}
    </div>
  );
}
function Botones({ b1, onB1, b2, onB2, peligro, oscura }) {
  const { acc, sx, t } = useApp();
  return (
    <div style={{ marginTop: 28, display: "flex", flexDirection: "column", gap: 10 }}>
      <button type="button" id="hoja-b1" onClick={onB1} style={{ minHeight: 56, border: 0, borderRadius: 28, background: oscura ? sx.hex : peligro ? t.warn : acc.btn, color: oscura ? "#16130E" : peligro ? (t.dark ? "#16130E" : "#FFFFFF") : acc.onBtn, font: "inherit", fontSize: 17, fontWeight: 600, cursor: "pointer" }}>{b1}</button>
      <button type="button" id="hoja-b2" onClick={onB2} style={{ minHeight: 52, border: 0, borderRadius: 26, background: "transparent", color: oscura ? "#A9A49B" : t.ink2, font: "inherit", fontSize: 16, cursor: "pointer" }}>{b2}</button>
    </div>
  );
}
// Luz del acento
function Luz({ size = 120 }) {
  const { acc } = useApp();
  return <div aria-hidden="true" style={{ width: size, height: size, borderRadius: "50%", background: `radial-gradient(circle at 50% 40%, ${acc.core}, ${acc.glow} 55%, transparent 72%)` }} />;
}
function Aviso() {
  const { aviso, t } = useApp();
  if (!aviso) return null;
  return <div role="status" style={{ position: "fixed", left: 16, right: 16, bottom: "calc(env(safe-area-inset-bottom) + 20px)", zIndex: 60, maxWidth: 448, margin: "0 auto", padding: "14px 18px", borderRadius: 18, background: t.dark ? "#EEEBE4" : "#24211C", color: t.dark ? "#16130E" : "#F6F2EC", fontSize: 15, lineHeight: 1.4, boxShadow: "0 8px 30px rgba(0,0,0,0.25)" }}>{aviso}</div>;
}

/* ---------- Qué toca hoy ---------- */
function hoy(d) {
  if (d.progreso < LARGO) {
    const dia = d.progreso + 1;
    return { tipo: "recorrido", dia, titulo: tituloDia(dia), sub: fraseDia(dia), partes: partesDia(dia) };
  }
  let id = d.mi_sesion, elegida = !!id;
  if (!id) { const u = [...d.historial].reverse().find((h) => h.ref && SES[h.ref]); id = u ? u.ref : "es-basica"; }
  const s = SES[id];
  return { tipo: "biblioteca", ref: id, elegida, titulo: s.titulo, sub: X.frase(s), partes: [{ tipo: "guia", id }] };
}
const archivosDe = (partes) => partes.filter((p) => p.tipo === "guia").map((p) => SES[p.id].archivo);

/* ---------- 1 · Bienvenida ---------- */
function Bienvenida() {
  const { t, set, empezarHoy } = useApp();
  return (
    <div style={{ minHeight: "100dvh", boxSizing: "border-box", display: "flex", flexDirection: "column", padding: "0 28px calc(env(safe-area-inset-bottom) + 44px)", background: t.glow }}>
      <div style={{ margin: "calc(env(safe-area-inset-top) + 22dvh) auto 0" }}><Luz /></div>
      <h1 style={{ margin: "56px 0 0", fontFamily: DISP, fontSize: 48, fontWeight: 400, letterSpacing: "-0.04em", lineHeight: 1 }}>Meditación</h1>
      <p style={{ margin: "16px 0 0", fontSize: 20, lineHeight: 1.45, color: t.ink2 }}>Unos minutos por día, durante cuatro semanas, para que meditar se vuelva costumbre.</p>
      <span style={{ flex: 1, minHeight: 40 }} />
      <Boton id="bienvenida-empezar" onClick={() => { set({ bienvenida: true }); empezarHoy(); }}>Empezar</Boton>
      <p style={{ margin: "16px 0 0", textAlign: "center", fontSize: 14, color: t.muted }}>Sin cuentas. Todo queda en este celular.</p>
    </div>
  );
}

/* ---------- 2 y 12 · Inicio ---------- */
function Inicio() {
  const { t, acc, d, go, empezarHoy, puede } = useApp();
  const h = hoy(d);
  const semana = diasEstaSemana(d.historial), yaHoy = meditoHoy(d.historial);
  const ok = puede(archivosDe(h.partes));
  let nota;
  if (!ok) nota = "Necesitás internet para esta";
  else if (h.tipo === "recorrido") nota = yaHoy ? `Hoy ya meditaste. Si querés, seguí con el día ${h.dia}.` : `Día ${h.dia} de ${LARGO}${semana ? ` · Esta semana meditaste ${semana === 1 ? "un día" : `${semana} días`}` : ""}`;
  else nota = yaHoy ? "Hoy ya meditaste. Si querés, otra vez." : semana ? `Esta semana meditaste ${semana === 1 ? "un día" : `${semana} días`}` : "";
  const hi = h.tipo === "recorrido" ? <span style={{ fontSize: 17, color: t.muted }}>{X.saludo(d.nombre)}</span>
    : h.elegida ? <span style={{ fontSize: 17, color: acc.text }}>Tu sesión</span>
      : <button type="button" onClick={() => go("biblioteca")} style={{ alignSelf: "flex-start", padding: 0, border: 0, background: "transparent", font: "inherit", fontSize: 17, color: acc.text, cursor: "pointer" }}>Elegí tu sesión</button>;
  return (
    <div style={{ minHeight: "100dvh", boxSizing: "border-box", display: "flex", flexDirection: "column", padding: "calc(env(safe-area-inset-top) + 60px) 28px calc(env(safe-area-inset-bottom) + 44px)", background: t.glow }}>
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <button type="button" id="abrir-menu" aria-label="Menú" onClick={() => go("menu")} style={{ width: 44, height: 44, marginRight: -10, border: 0, borderRadius: "50%", background: "transparent", color: t.ink2, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}><Svg d={I.menu} sw={1.8} /></button>
      </div>
      <div style={{ marginTop: "clamp(28px, 11dvh, 92px)", display: "flex", flexDirection: "column", gap: 14 }}>
        {hi}
        <h1 id="hoy-titulo" style={{ margin: 0, fontFamily: DISP, fontSize: 40, fontWeight: 400, letterSpacing: "-0.03em", lineHeight: 1.08 }}>{h.titulo}</h1>
        <p id="hoy-sub" style={{ margin: 0, fontSize: 17, lineHeight: 1.5, color: t.ink2 }}>{h.sub}</p>
      </div>
      <div style={{ marginTop: "clamp(32px, 6dvh, 52px)", display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        <button type="button" id="empezar" aria-label="Empezar" disabled={!ok} onClick={empezarHoy} style={{ width: 116, height: 116, border: 0, borderRadius: "50%", background: acc.btn, color: acc.onBtn, boxShadow: `0 0 0 14px ${acc.halo}, 0 0 80px ${acc.glow}`, display: "flex", alignItems: "center", justifyContent: "center", cursor: ok ? "pointer" : "default", opacity: ok ? 1 : 0.45 }}><Svg d={I.play} size={34} fill="currentColor" style={{ marginLeft: 4 }} /></button>
        <span id="hoy-nota" style={{ marginTop: 10, fontSize: 15, color: t.muted, textAlign: "center" }}>{nota}</span>
      </div>
      <span style={{ flex: 1, minHeight: 32 }} />
      <nav aria-label="Otras formas de meditar" style={{ display: "flex", justifyContent: "center", gap: 28, fontSize: 16 }}>
        <button type="button" onClick={() => go("biblioteca")} style={{ border: 0, background: "transparent", color: t.ink2, font: "inherit", padding: "8px 0", cursor: "pointer" }}>Biblioteca</button>
        <button type="button" onClick={() => go("silencio")} style={{ border: 0, background: "transparent", color: t.ink2, font: "inherit", padding: "8px 0", cursor: "pointer" }}>En silencio</button>
      </nav>
    </div>
  );
}

/* ---------- 3 · Menú ---------- */
function Menu() {
  const { t, d, go, back } = useApp();
  const items = [
    ["recorrido", "El recorrido", d.progreso >= LARGO ? "Lo terminaste" : `Vas por la semana ${semanaDe(d.progreso + 1)} de 4`],
    ["biblioteca", "Biblioteca", "Todas las meditaciones guiadas"],
    ["silencio", "En silencio", "Con campana, el tiempo que quieras"],
    ["practica", "Tu práctica", "Los días que meditaste y tus notas"],
  ];
  return (
    <div style={{ minHeight: "100dvh", boxSizing: "border-box", display: "flex", flexDirection: "column", padding: "calc(env(safe-area-inset-top) + 60px) 28px calc(env(safe-area-inset-bottom) + 44px)", background: t.plain }}>
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <button type="button" aria-label="Cerrar el menú" onClick={() => back("")} style={{ width: 44, height: 44, marginRight: -10, border: 0, borderRadius: "50%", background: "transparent", color: t.ink2, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}><Svg d={I.close} sw={1.8} /></button>
      </div>
      <nav aria-label="Menú" style={{ marginTop: "clamp(24px, 9dvh, 80px)", display: "flex", flexDirection: "column", gap: 6 }}>
        {items.map(([k, l, sub]) => (
          <button key={k} type="button" data-menu={k} onClick={() => go(k, { replace: true })} style={{ padding: "10px 0", border: 0, background: "transparent", color: "inherit", font: "inherit", textAlign: "left", display: "flex", flexDirection: "column", gap: 2, cursor: "pointer" }}>
            <span style={{ fontFamily: DISP, fontSize: 34, fontWeight: 400, letterSpacing: "-0.02em" }}>{l}</span><span style={{ fontSize: 14.5, color: t.muted }}>{sub}</span>
          </button>
        ))}
      </nav>
      <span style={{ flex: 1, minHeight: 32 }} />
      <button type="button" id="ir-ajustes" onClick={() => go("ajustes", { replace: true })} style={{ alignSelf: "flex-start", padding: "8px 0", border: 0, background: "transparent", color: t.muted, font: "inherit", fontSize: 15, cursor: "pointer" }}>Ajustes</button>
    </div>
  );
}

/* ---------- 4 · El recorrido ---------- */
function Recorrido() {
  const { t, acc, d } = useApp();
  const actual = d.progreso >= LARGO ? 5 : semanaDe(d.progreso + 1);
  const [abierta, setAbierta] = useState(actual <= 4 ? actual : null);
  return (
    <Interior titulo="Cuatro semanas para hacerlo hábito" sub="Avanzás cuando meditás, no con el calendario. Si un día no podés, mañana seguís donde quedaste.">
      <ol style={{ margin: "36px 0 0", padding: 0, listStyle: "none", display: "flex", flexDirection: "column" }}>
        {SEMANAS.map((w, i) => {
          const s = w.n < actual ? "done" : w.n === actual ? "now" : "next";
          const now = s === "now", done = s === "done", open = abierta === w.n;
          const dias = PROGRAMA.filter((x) => semanaDe(x.dia) === w.n);
          return (
            <li key={w.n} style={{ display: "flex", gap: 18 }}>
              <span aria-hidden="true" style={{ flex: "none", width: 18, display: "flex", flexDirection: "column", alignItems: "center" }}>
                <span style={{ marginTop: 6, width: now ? 14 : 10, height: now ? 14 : 10, boxSizing: "border-box", borderRadius: "50%", background: done || now ? acc.btn : "transparent", border: s === "next" ? `1.5px solid ${t.muted}` : "none", boxShadow: now ? `0 0 0 6px ${acc.halo}, 0 0 18px ${acc.glow}` : "none" }} />
                <span style={{ flex: 1, width: 1.5, margin: "6px 0", background: i === 3 ? "transparent" : t.line }} />
              </span>
              <div style={{ flex: 1, paddingBottom: 30, display: "flex", flexDirection: "column" }}>
                <button type="button" aria-expanded={open} data-semana={w.n} onClick={() => setAbierta(open ? null : w.n)} style={{ padding: 0, border: 0, background: "transparent", color: "inherit", font: "inherit", textAlign: "left", display: "flex", flexDirection: "column", gap: 6, opacity: s === "next" ? 0.6 : 1, cursor: "pointer" }}>
                  <span style={{ fontSize: 13, color: now ? acc.text : t.muted }}>Semana {w.n}{done ? " · hecha" : now ? " · estás acá" : ""}</span>
                  <span style={{ fontFamily: DISP, fontSize: 23, fontWeight: 500, letterSpacing: "-0.01em" }}>{w.titulo}</span>
                  <span style={{ fontSize: 15, lineHeight: 1.5, color: t.ink2 }}>{w.txt}</span>
                </button>
                {open && (
                  <ul style={{ margin: "12px 0 0", padding: 0, listStyle: "none" }}>
                    {dias.map((x) => {
                      const hecho = x.dia <= d.progreso, es = x.dia === d.progreso + 1;
                      return (
                        <li key={x.dia} data-dia={x.dia} style={{ minHeight: 48, display: "flex", alignItems: "center", gap: 12, borderBottom: `1px solid ${t.line}`, fontSize: 15.5 }}>
                          <span style={{ width: 52, flex: "none", color: es ? acc.text : t.muted, fontSize: 14 }}>Día {x.dia}</span>
                          <span style={{ flex: 1, color: hecho || es ? t.ink : t.ink2 }}>{tituloDia(x.dia)}</span>
                          {hecho ? <Svg d={I.check} size={16} sw={2.4} style={{ color: acc.text, flex: "none" }} /> : es ? <span style={{ fontSize: 13, color: acc.text }}>hoy</span> : null}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </Interior>
  );
}

/* ---------- 13 y 14 · Biblioteca ---------- */
const RANGOS = [["todas", "Cualquier duración", () => true], ["5", "Hasta 5 minutos", (m) => m <= 5], ["15", "De 5 a 15 minutos", (m) => m > 5 && m <= 15], ["mas", "Más de 15 minutos", (m) => m > 15]];
function grupos(lista, favs) {
  const G = [["Para dormir", (s) => s.focos.includes("dormir")], ["Cuando algo pesa", (s) => s.focos.includes("dificultades")], ["Solo silencio, con campana", (s) => s.tipo === "campanas"],
    ["Para empezar", (s) => minDe(s.seg) <= 5], ["Recorrer el cuerpo", (s) => s.focos.length === 1 && s.focos[0] === "cuerpo"], ["Respiración, cuerpo y sonidos", () => true]];
  const out = G.map(([t]) => ({ t, items: [] }));
  lista.forEach((s) => { const k = G.findIndex(([, f]) => f(s)); out[k].items.push(s); });
  const orden = ["Para empezar", "Respiración, cuerpo y sonidos", "Recorrer el cuerpo", "Cuando algo pesa", "Para dormir", "Solo silencio, con campana"];
  const res = orden.map((n) => out.find((g) => g.t === n)).filter((g) => g.items.length);
  const f = lista.filter((s) => favs.includes(s.id));
  return f.length ? [{ t: "Tus favoritas", items: f }, ...res] : res;
}
function Biblioteca() {
  const { t, acc, d, set, go } = useApp();
  const [idioma, setIdioma] = useState(d.idioma);
  const [rango, setRango] = useState("todas");
  const [hoja, setHoja] = useState(false);
  const delIdioma = SESIONES.filter((s) => s.tipo === "campanas" || s.idioma === idioma);
  const R = RANGOS.find((r) => r[0] === rango);
  const lista = delIdioma.filter((s) => R[2](minDe(s.seg)));
  const gs = grupos(lista, d.favoritos);
  const lang = (
    <span role="radiogroup" aria-label="Idioma" style={{ display: "flex", gap: 2, padding: 3, borderRadius: 18, background: t.soft, fontSize: 13.5 }}>
      {[["es", "Español"], ["en", "English"]].map(([k, l]) => <button key={k} type="button" role="radio" aria-checked={idioma === k} data-idioma={k} onClick={() => setIdioma(k)} style={{ padding: "6px 12px", border: 0, borderRadius: 15, background: idioma === k ? t.on : "transparent", color: idioma === k ? t.ink : t.muted, font: "inherit", fontWeight: idioma === k ? 600 : 400, cursor: "pointer", minHeight: 30 }}>{l}</button>)}
    </span>
  );
  return (
    <Interior titulo="Biblioteca" right={lang}>
      <button type="button" id="filtro-duracion" onClick={() => setHoja(true)} style={{ alignSelf: "flex-start", marginTop: 14, minHeight: 36, display: "flex", alignItems: "center", gap: 6, padding: "0 14px", border: `1px solid ${rango === "todas" ? t.line : acc.btn}`, borderRadius: 18, background: "transparent", color: rango === "todas" ? t.ink2 : acc.text, font: "inherit", fontSize: 14, cursor: "pointer" }}>{R[1]}<Svg d={I.chevD} size={14} sw={2.2} /></button>
      {gs.map((g) => (
        <section key={g.t} style={{ marginTop: 28, display: "flex", flexDirection: "column" }}>
          <H2 style={{ marginBottom: 4 }}>{g.t}</H2>
          {g.items.map((s) => (
            <button key={s.id} type="button" data-sesion={s.id} onClick={() => go(`s/${s.id}`)} style={{ minHeight: 56, display: "flex", alignItems: "center", gap: 12, padding: "8px 0", border: 0, borderBottom: `1px solid ${t.line}`, background: "transparent", color: "inherit", font: "inherit", textAlign: "left", cursor: "pointer" }}>
              <span style={{ flex: 1, fontSize: 18 }}>{s.titulo}{d.mi_sesion === s.id && <span style={{ marginLeft: 8, fontSize: 13, color: acc.text, whiteSpace: "nowrap" }}>tu sesión</span>}</span>
              <span style={{ fontSize: 15, color: t.muted, whiteSpace: "nowrap" }}>{minDe(s.seg)} min</span>
            </button>
          ))}
        </section>
      ))}
      {!gs.length && <p style={{ marginTop: 28, fontSize: 16, color: t.muted }}>No hay meditaciones de esa duración en este idioma.</p>}
      {hoja && (
        <Hoja titulo="¿Cuánto tiempo tenés?" onClose={() => setHoja(false)}>
          <Opciones label="Duración" valor={rango} onElegir={(v) => { setRango(v); setHoja(false); }}
            opciones={RANGOS.map(([k, l, f]) => { const n = delIdioma.filter((s) => f(minDe(s.seg))).length; return { v: k, l, r: k === "todas" ? "" : n === 1 ? "1 sesión" : `${n} sesiones` }; })} />
        </Hoja>
      )}
    </Interior>
  );
}

/* ---------- 15 · Una meditación ---------- */
function Detalle({ id }) {
  const { t, acc, d, set, empezar, puede, cacheados, refrescarCache, avisar } = useApp();
  const s = SES[id];
  const [bajando, setBajando] = useState(false);
  if (!s) return <Interior titulo="No encontramos esa meditación" />;
  const mia = d.mi_sesion === id, fav = d.favoritos.includes(id), local = cacheados.has(s.archivo);
  const ok = puede([s.archivo]);
  const bajar = async () => {
    if (local) { await borrar(s.archivo); refrescarCache(); avisar("La sacamos de este celular."); return; }
    setBajando(true);
    try { await guardar(s.archivo); refrescarCache(); avisar("Lista para usar sin internet."); } catch (e) { avisar("No se pudo guardar. Probá con internet."); }
    setBajando(false);
  };
  const acts = [
    { id: "det-mia", l: mia ? "Es tu sesión" : "Que sea mi sesión", d: I.star, on: mia, onClick: () => set({ mi_sesion: mia ? null : id }) },
    { id: "det-fav", l: fav ? "En favoritas" : "Agregar a favoritas", d: I.heart, on: fav, onClick: () => set({ favoritos: fav ? d.favoritos.filter((x) => x !== id) : [...d.favoritos, id] }) },
    { id: "det-bajar", l: bajando ? "Guardando…" : local ? "Guardada para usar sin internet" : "Guardar para usar sin internet", d: local ? I.check : I.download, on: false, r: X.mb(s.bytes), onClick: bajando ? undefined : bajar },
  ];
  return (
    <Interior titulo={s.titulo} sub={X.lineaDetalle(s)} fallback="biblioteca">
      <p style={{ margin: "24px 0 0", fontSize: 17, lineHeight: 1.6, color: t.ink2 }}>{X.larga(s)}</p>
      <Boton id="det-empezar" icon={ok ? I.play : null} disabled={!ok} onClick={() => empezar({ tipo: "biblioteca", ref: id, titulo: s.titulo, partes: [{ tipo: "guia", id }] })} style={{ marginTop: 48 }}>{ok ? "Empezar" : "Necesitás internet para esta"}</Boton>
      <div style={{ marginTop: 12, display: "flex", flexDirection: "column" }}>
        {acts.map((a) => (
          <Fila key={a.id} id={a.id} onClick={a.onClick} pressed={a.id === "det-bajar" ? undefined : a.on} style={{ minHeight: 54, gap: 14, fontSize: 16 }}>
            <Svg d={a.d} size={20} sw={1.8} fill={a.on ? acc.btn : "none"} style={{ color: a.on ? acc.btn : t.ink, flex: "none" }} />
            <span style={{ flex: 1 }}>{a.l}</span>{a.r && <span style={{ fontSize: 14, color: t.muted }}>{a.r}</span>}
          </Fila>
        ))}
      </div>
      <p style={{ margin: "40px 0 0", fontSize: 13, lineHeight: 1.55, color: t.muted }}>{X.credito(s)}</p>
    </Interior>
  );
}

/* ---------- 16 y 17 · En silencio ---------- */
const PASOS = [5, 10, 15, 20, 30, 45];
const ivTxt = (iv) => (iv ? `Cada ${iv} minutos` : "Sin campana");
const guiaTxt = (g) => (g && SES[g] ? `${SES[g].titulo}, ${minDe(SES[g].seg)} min` : "Sin guía");
const mismoPreset = (p, l) => p.minutos === l.minutos && p.intervalo === l.intervalo && (p.guia || null) === (l.guia || null);
function EnSilencio() {
  const { t, acc, d, set, empezar, puede } = useApp();
  const l = d.libre;
  const [hoja, setHoja] = useState(null); // campana | guia | guardar | borrar
  const [nombre, setNombre] = useState("");
  const [borrarP, setBorrarP] = useState(null);
  const setL = (x) => set({ libre: { ...l, ...x } });
  const rep = useRef(null);
  const paso = (dir) => {
    const m = l.minutos;
    const n = dir > 0 ? (PASOS.find((p) => p > m) || Math.min(90, m + 5)) : ([...PASOS].reverse().find((p) => p < m) || Math.max(1, m - 1));
    setL({ minutos: n });
  };
  // Mantener apretado: de a un minuto
  const apretar = (dir) => {
    let m = l.minutos, n = 0;
    rep.current = setTimeout(function tick() {
      m = Math.min(90, Math.max(1, m + dir)); n++;
      set((s) => ({ libre: { ...s.libre, minutos: m } }));
      rep.current = setTimeout(tick, n > 8 ? 70 : 140);
      rep.current.largo = true;
    }, 450);
  };
  const soltar = (dir, e) => {
    const largo = rep.current && rep.current.largo;
    clearTimeout(rep.current); rep.current = null;
    if (!largo && e.type !== "pointerleave") paso(dir);
  };
  const cortas = SESIONES.filter((s) => s.tipo === "guiada" && minDe(s.seg) <= 5);
  const ok = puede(l.guia ? [SES[l.guia].archivo] : []);
  const ivMax = (iv) => !iv || iv < l.minutos;
  const ini = () => {
    const partes = l.guia ? [{ tipo: "prep", seg: 10 }, { tipo: "guia", id: l.guia }, { tipo: "silencio", minutos: l.minutos, intervalo: ivMax(l.intervalo) ? l.intervalo : 0 }]
      : [{ tipo: "silencio", minutos: l.minutos, intervalo: ivMax(l.intervalo) ? l.intervalo : 0, prep: 10 }];
    empezar({ tipo: "silencio", config: { ...l }, titulo: `En silencio · ${l.minutos} minutos`, partes });
  };
  const btnRed = (dir) => (
    <button type="button" aria-label={dir > 0 ? "Más minutos" : "Menos minutos"} id={dir > 0 ? "mas" : "menos"} disabled={dir > 0 ? l.minutos >= 90 : l.minutos <= 1}
      onPointerDown={(e) => { e.preventDefault(); apretar(dir); }} onPointerUp={(e) => soltar(dir, e)} onPointerLeave={(e) => rep.current && soltar(dir, e)} onContextMenu={(e) => e.preventDefault()}
      onClick={(e) => { if (e.detail === 0) paso(dir); }}
      style={{ width: 52, height: 52, border: `1px solid ${t.line}`, borderRadius: "50%", background: "transparent", color: t.ink2, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", touchAction: "manipulation", WebkitUserSelect: "none", userSelect: "none" }}><Svg d={dir > 0 ? I.plus : I.minus} size={20} /></button>
  );
  return (
    <Interior titulo="En silencio">
      <div style={{ marginTop: 40, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        {btnRed(-1)}
        <span role="status" style={{ display: "flex", flexDirection: "column", alignItems: "center", lineHeight: 1 }}><span id="minutos" style={{ fontFamily: DISP, fontSize: 96, fontWeight: 300, letterSpacing: "-0.04em" }}>{l.minutos}</span><span style={{ marginTop: 6, fontSize: 16, color: t.muted }}>{l.minutos === 1 ? "minuto" : "minutos"}</span></span>
        {btnRed(1)}
      </div>
      <div style={{ marginTop: 40, display: "flex", flexDirection: "column" }}>
        <Fila id="fila-campana" onClick={() => setHoja("campana")} style={{ padding: "14px 0" }}>
          <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 3 }}><span style={{ fontSize: 14, color: t.muted }}>Campana</span><span style={{ fontSize: 17 }}>{ivMax(l.intervalo) ? ivTxt(l.intervalo) : "Al empezar y al terminar"}</span></span><Chev />
        </Fila>
        <Fila id="fila-guia" onClick={() => setHoja("guia")} style={{ padding: "14px 0" }}>
          <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 3 }}><span style={{ fontSize: 14, color: t.muted }}>Para arrancar</span><span style={{ fontSize: 17 }}>{guiaTxt(l.guia)}</span></span><Chev />
        </Fila>
      </div>
      <div role="radiogroup" aria-label="Guardadas" style={{ marginTop: 24, display: "flex", flexWrap: "wrap", gap: 8 }}>
        {d.presets.map((p) => { const on = mismoPreset(p, l); return (
          <button key={p.nombre} type="button" role="radio" aria-checked={on} data-preset={p.nombre} onClick={() => (on ? (setBorrarP(p), setHoja("borrar")) : set({ libre: { minutos: p.minutos, intervalo: p.intervalo, guia: p.guia || null } }))}
            style={{ minHeight: 36, boxSizing: "border-box", display: "flex", alignItems: "center", padding: "0 14px", borderRadius: 18, border: on ? `1.5px solid ${acc.btn}` : `1px solid ${t.line}`, background: "transparent", color: on ? acc.text : t.ink2, font: "inherit", fontSize: 14, cursor: "pointer" }}>{p.nombre}</button>); })}
        {!d.presets.some((p) => mismoPreset(p, l)) && <button type="button" id="guardar-asi" onClick={() => { setNombre(""); setHoja("guardar"); }} style={{ minHeight: 36, boxSizing: "border-box", display: "flex", alignItems: "center", padding: "0 14px", borderRadius: 18, border: `1.5px dashed ${t.line}`, background: "transparent", color: t.ink2, font: "inherit", fontSize: 14, cursor: "pointer" }}>+ Guardar así</button>}
      </div>
      <p style={{ margin: "34px 0 0", fontSize: 15, lineHeight: 1.5, color: t.muted }}>{ok ? "Antes de empezar tenés 10 segundos para acomodarte." : "La guía de entrada no está guardada en este celular y no hay internet."}</p>
      <Boton id="silencio-empezar" onClick={ini} disabled={!ok} style={{ marginTop: 18 }}>Empezar</Boton>
      {hoja === "campana" && (
        <Hoja titulo="¿Cada cuánto suena la campana?" texto="Además de la del principio y la del final." onClose={() => setHoja(null)}>
          <Opciones label="Campana" valor={l.intervalo} onElegir={(v) => { setL({ intervalo: v }); setHoja(null); }} opciones={[0, 2, 5, 10, 15].map((v) => ({ v, l: ivTxt(v), r: v && v >= l.minutos ? "más que el total" : "" }))} />
        </Hoja>
      )}
      {hoja === "guia" && (
        <Hoja titulo="¿Con qué guía arrancás?" texto="Suena antes del silencio. Son todas cortas." onClose={() => setHoja(null)}>
          <Opciones label="Guía de entrada" valor={l.guia || null} onElegir={(v) => { setL({ guia: v }); setHoja(null); }}
            opciones={[{ v: null, l: "Sin guía" }, ...cortas.filter((s) => s.idioma === "es").map((s) => ({ v: s.id, l: s.titulo, r: `${minDe(s.seg)} min` })), { titulo: "En inglés" }, ...cortas.filter((s) => s.idioma === "en").map((s) => ({ v: s.id, l: s.titulo, r: `${minDe(s.seg)} min` }))]} />
        </Hoja>
      )}
      {hoja === "guardar" && (
        <Hoja titulo="Guardar así" texto={`${l.minutos} minutos · ${ivTxt(l.intervalo).toLowerCase()} · ${l.guia ? "con guía" : "sin guía"}`} onClose={() => setHoja(null)}>
          <form onSubmit={(e) => { e.preventDefault(); const n = nombre.trim(); if (!n) return; set({ presets: [...d.presets.filter((p) => p.nombre !== n), { nombre: n, ...l }] }); setHoja(null); }} style={{ margin: 0 }}>
            <label htmlFor="preset-nombre" style={{ display: "block", marginTop: 24, fontSize: 15, color: t.muted }}>¿Cómo la llamás?</label>
            <input id="preset-nombre" value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={20} placeholder="Mañana, Noche…" autoComplete="off" style={{ width: "100%", boxSizing: "border-box", marginTop: 10, minHeight: 52, padding: 0, border: 0, borderBottom: `1.5px solid ${t.line}`, borderRadius: 0, background: "transparent", color: t.ink, font: "inherit", fontSize: 18, outline: "none" }} />
            <Boton type="submit" id="preset-ok" disabled={!nombre.trim()} style={{ marginTop: 28 }}>Guardar</Boton>
          </form>
        </Hoja>
      )}
      {hoja === "borrar" && borrarP && (
        <Hoja titulo={`¿Borrar “${borrarP.nombre}”?`} texto="Se borra solo esta configuración guardada." onClose={() => setHoja(null)}>
          <Botones peligro b1="Borrar" onB1={() => { set({ presets: d.presets.filter((p) => p.nombre !== borrarP.nombre) }); setHoja(null); }} b2="Dejarla" onB2={() => setHoja(null)} />
        </Hoja>
      )}
    </Interior>
  );
}

/* ---------- 5 a 8, 10 y 18 · La sesión ---------- */
function Sesion() {
  const { motor, ses, d, sx, finSesion, cancelarSesion } = useApp();
  const [, tick] = useState(0);
  const [visible, setVisible] = useState(true);
  const [hoja, setHoja] = useState(false);
  const idle = useRef(null);
  useEffect(() => motor.on(() => tick((x) => x + 1)), [motor]);
  useEffect(() => { const i = setInterval(() => tick((x) => x + 1), 1000); return () => clearInterval(i); }, []);
  const despertar = useCallback(() => {
    setVisible(true);
    clearTimeout(idle.current);
    idle.current = setTimeout(() => { if (motor.estado === "sonando" && !motor.preparando()) setVisible(false); }, 10000);
  }, [motor]);
  useEffect(() => { despertar(); return () => clearTimeout(idle.current); }, []);
  useEffect(() => { if (motor.estado !== "sonando") { setVisible(true); clearTimeout(idle.current); } else despertar(); }, [motor.estado]);
  // Pantalla siempre encendida, si se eligió
  useEffect(() => {
    if (d.pantalla !== "encendida" || !("wakeLock" in navigator)) return undefined;
    let lock = null, vivo = true;
    const pedir = () => navigator.wakeLock.request("screen").then((l) => { if (vivo) lock = l; else l.release(); }).catch(() => {});
    pedir();
    const vis = () => { if (document.visibilityState === "visible") pedir(); };
    document.addEventListener("visibilitychange", vis);
    return () => { vivo = false; document.removeEventListener("visibilitychange", vis); lock && lock.release().catch(() => {}); };
  }, [d.pantalla]);
  useEffect(() => { if (motor.estado === "fin") finSesion(); }, [motor.estado]);

  const est = motor.estado, prep = motor.preparando(), sil = motor.silencio();
  const total = motor.total(), oido = motor.escuchado(), falta = Math.max(0, total - oido);
  const pausa = est === "pausa" || hoja, cargando = est === "cargando";
  let big = "", bigFz = 0, left = X.quedan(falta), titulo = ses.titulo, l1 = "Terminar", glowOp = 1, scale = 1, respira = true, bell = "";
  if (cargando) { big = "Un momento…"; bigFz = 22; left = ""; glowOp = 0.5; scale = 0.8; respira = false; }
  if (prep) {
    big = "Acomodate."; bigFz = 34; glowOp = 0.5; scale = 0.7; respira = false; l1 = "Cancelar";
    const s = Math.max(1, Math.ceil(prep.seg));
    left = prep.sigue === "guia" ? `la guía empieza en ${s} segundo${s === 1 ? "" : "s"}` : `la primera campana suena en ${s} segundo${s === 1 ? "" : "s"}`;
  } else if (sil) {
    if (sil.despuesDeGuia) { big = "Ahora, en silencio"; bigFz = 22; scale = 0.85; }
    if (sil.proxima != null) bell = `la próxima campana, ${X.enMinutos(sil.proxima)}`;
  }
  if (pausa && !prep) { glowOp = 0.35; scale = 0.9; respira = false; if (!hoja) { big = "En pausa"; bigFz = 26; } else left = ""; }
  if (est === "error") { big = motor.error || "Algo falló."; bigFz = 20; left = ""; respira = false; glowOp = 0.3; }
  const dim = !visible && !pausa && !prep && est === "sonando";
  if (dim) glowOp = 0.18;
  const pct = total ? oido / total : 0;
  const terminar = () => {
    if (prep) { cancelarSesion(); return; }
    if (pct >= 0.8) { motor.terminar(true); return; }
    motor.pausar(); setHoja(true);
  };
  const principal = prep
    ? { aria: "Empezar ya", ic: I.skip, onClick: () => motor.saltarPrep(), bd: "1px solid #2A2824", bg: "transparent", fg: "#E9E6DF" }
    : pausa ? { aria: "Seguir", ic: I.play, onClick: () => { setHoja(false); motor.seguir(); }, bd: "0", bg: sx.hex, fg: "#16130E" }
      : { aria: "Pausar", ic: I.pause, onClick: () => motor.pausar(), bd: "1px solid #2A2824", bg: "transparent", fg: "#E9E6DF" };
  const quieta = reducir() || !respira;
  const dia = ses.dia;
  const textoHoja = oido < 45 ? "Recién empezás: si terminás ahora, no queda anotada." : `Llevás ${Math.max(1, Math.floor(oido / 60))} de ${Math.round(total / 60)} minutos. Queda anotada${ses.tipo === "recorrido" ? `, y la próxima vez el recorrido sigue en el día ${dia}.` : "."}`;
  return (
    <div onPointerDown={despertar} style={{ position: "fixed", inset: 0, background: "#070707", color: "#E9E6DF", display: "flex", flexDirection: "column", alignItems: "center", overflow: "hidden", touchAction: "manipulation", userSelect: "none", WebkitUserSelect: "none" }}>
      <span style={{ marginTop: "calc(env(safe-area-inset-top) + 76px)", fontSize: 15, color: "#7D7A73", padding: "0 28px", textAlign: "center", opacity: dim ? 0 : 1, transition: "opacity 1.2s" }}>{titulo}</span>
      <div aria-hidden="true" style={{ position: "relative", marginTop: "clamp(48px, 15dvh, 128px)", width: 220, height: 220, flex: "none", opacity: glowOp, transform: `scale(${scale})`, transition: "opacity 1.6s ease, transform 1.6s ease" }}>
        <div style={{ position: "absolute", inset: 0, animation: quieta ? "none" : "respirar 10s ease-in-out infinite" }}>
          <span style={{ position: "absolute", inset: -60, borderRadius: "50%", background: `radial-gradient(circle, rgba(${sx.rgb},0.22) 0%, rgba(${sx.rgb},0.06) 45%, rgba(${sx.rgb},0) 70%)` }} />
          <span style={{ position: "absolute", inset: 22, borderRadius: "50%", background: `radial-gradient(circle at 50% 40%, rgba(${sx.core},0.55), rgba(${sx.rgb},0.18) 60%, rgba(${sx.rgb},0.04))` }} />
          <span style={{ position: "absolute", inset: 0, borderRadius: "50%", border: `1px solid rgba(${sx.rgb},0.18)` }} />
        </div>
      </div>
      <div style={{ opacity: dim ? 0 : 1, transition: "opacity 1.2s", display: "flex", flexDirection: "column", alignItems: "center", padding: "0 28px", textAlign: "center" }}>
        {big && <span id="ses-big" style={{ marginTop: 72, fontFamily: DISP, fontSize: bigFz, fontWeight: 400, color: "#E9E6DF" }}>{big}</span>}
        <span role="timer" aria-live="off" id="ses-quedan" style={{ marginTop: big ? 8 : 72, fontSize: 16, color: "#9A968E", minHeight: 22 }}>{left}</span>
        {bell && !pausa && <span id="ses-campana" style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 8, fontSize: 14, color: "#6E6B65" }}><Svg d={I.bell} size={15} sw={1.8} />{bell}</span>}
      </div>
      <span style={{ flex: 1 }} />
      {est === "error" ? (
        <div style={{ marginBottom: "calc(env(safe-area-inset-bottom) + 60px)" }}><button type="button" onClick={cancelarSesion} style={{ minHeight: 48, padding: "0 24px", border: "1px solid #2A2824", borderRadius: 24, background: "transparent", color: "#E9E6DF", font: "inherit", fontSize: 16, cursor: "pointer" }}>Volver</button></div>
      ) : dim ? (
        <span style={{ marginBottom: "calc(env(safe-area-inset-bottom) + 70px)", fontSize: 13, color: "#3A3835" }}>Tocá la pantalla para ver los controles</span>
      ) : (
        <div style={{ display: "flex", alignItems: "center", gap: 40, marginBottom: "calc(env(safe-area-inset-bottom) + 60px)" }}>
          <button type="button" id="ses-terminar" onClick={terminar} disabled={cargando && !prep} style={{ width: 78, minHeight: 48, padding: 0, border: 0, background: "transparent", color: "#6E6B65", font: "inherit", fontSize: 15, cursor: "pointer" }}>{l1}</button>
          <button type="button" id="ses-principal" aria-label={principal.aria} disabled={cargando} onClick={principal.onClick} style={{ width: 64, height: 64, border: principal.bd, borderRadius: "50%", background: principal.bg, color: principal.fg, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", opacity: cargando ? 0.4 : 1 }}><Svg d={principal.ic} size={22} fill="currentColor" /></button>
          <span aria-hidden="true" style={{ width: 78 }} />
        </div>
      )}
      {hoja && (
        <Hoja oscura titulo="¿Terminás acá?" texto={textoHoja} onClose={() => { setHoja(false); motor.seguir(); }} id="hoja-terminar">
          <Botones oscura b1="Seguir" onB1={() => { setHoja(false); motor.seguir(); }} b2="Terminar" onB2={() => { setHoja(false); motor.terminar(false); }} />
        </Hoja>
      )}
    </div>
  );
}

/* ---------- 9 · Listo ---------- */
function Fin() {
  const { t, d, set, ultimo, go } = useApp();
  const h = ultimo && d.historial.find((x) => x.id === ultimo.id);
  const [nota, setNota] = useState(h ? h.nota || "" : "");
  if (!h) return <Inicio />;
  const min = Math.max(1, Math.round(h.seg / 60));
  let frase = `${cap(minutosTxt(min))} para vos.`;
  if (h.tipo === "recorrido") {
    if (h.completa && h.dia >= LARGO) frase = "Veintiocho prácticas. Terminaste el recorrido.";
    else if (h.completa) frase += ` ${mananaDia(h.dia + 1, h.dia)}`;
    else frase += ` La próxima vez seguís en el día ${h.dia}.`;
  } else if (!h.completa) frase += " Quedó anotada, aunque haya sido un rato.";
  const guardarNota = () => set((s) => ({ historial: s.historial.map((x) => (x.id === h.id ? { ...x, nota: nota.trim() } : x)) }));
  const volver = () => { guardarNota(); if (h.tipo === "recorrido" && h.completa && h.dia >= LARGO) go("terminado", { replace: true, raiz: true }); else go("", { replace: true, raiz: true }); };
  return (
    <div style={{ minHeight: "100dvh", boxSizing: "border-box", display: "flex", flexDirection: "column", padding: "calc(env(safe-area-inset-top) + clamp(60px, 17dvh, 150px)) 28px calc(env(safe-area-inset-bottom) + 44px)", background: t.glow }}>
      <h1 style={{ margin: 0, fontFamily: DISP, fontSize: 56, fontWeight: 400, letterSpacing: "-0.04em", lineHeight: 1 }}>Listo.</h1>
      <p id="fin-frase" style={{ margin: "18px 0 0", fontSize: 20, lineHeight: 1.45, color: t.ink2 }}>{frase}</p>
      <label htmlFor="nota" style={{ marginTop: 64, fontSize: 15, color: t.muted }}>¿Algo para acordarte de hoy?</label>
      <input id="nota" type="text" value={nota} onChange={(e) => setNota(e.target.value)} onBlur={guardarNota} maxLength={140} placeholder="Escribilo acá, si querés" autoComplete="off"
        onKeyDown={(e) => { if (e.key === "Enter") e.target.blur(); }}
        style={{ marginTop: 10, minHeight: 52, padding: 0, border: 0, borderBottom: `1.5px solid ${t.line}`, borderRadius: 0, background: "transparent", color: t.ink, font: "inherit", fontSize: 18, outline: "none" }} />
      <span style={{ flex: 1, minHeight: 40 }} />
      <Boton id="fin-volver" onClick={volver}>Volver</Boton>
    </div>
  );
}

/* ---------- 11 · Recorrido terminado ---------- */
function Terminado() {
  const { t, set, go } = useApp();
  const [hoja, setHoja] = useState(false);
  const ir = (r) => { set({ cierreVisto: true }); go(r); };
  const filas = [["Elegir tu sesión", "La que vas a ver primero al abrir", () => ir("biblioteca")], ["Meditar en silencio", "Con campana, el tiempo que quieras", () => ir("silencio")], ["Repetir el recorrido", "Empezar otra vez desde el día 1", () => setHoja(true)]];
  return (
    <div style={{ minHeight: "100dvh", boxSizing: "border-box", display: "flex", flexDirection: "column", padding: "calc(env(safe-area-inset-top) + clamp(56px, 14dvh, 120px)) 28px calc(env(safe-area-inset-bottom) + 44px)", background: t.glow }}>
      <h1 style={{ margin: 0, fontFamily: DISP, fontSize: 46, fontWeight: 400, letterSpacing: "-0.04em", lineHeight: 1.05 }}>Terminaste el recorrido.</h1>
      <p style={{ margin: "18px 0 0", fontSize: 19, lineHeight: 1.45, color: t.ink2 }}>Cuatro semanas, veintiocho prácticas. Desde ahora elegís vos cómo seguir.</p>
      <div style={{ marginTop: 44, display: "flex", flexDirection: "column" }}>
        {filas.map(([l, sub, f]) => (
          <Fila key={l} onClick={f} style={{ padding: "16px 0" }}>
            <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 3 }}><span style={{ fontSize: 18 }}>{l}</span><span style={{ fontSize: 14, color: t.muted }}>{sub}</span></span><Chev />
          </Fila>
        ))}
      </div>
      <span style={{ flex: 1, minHeight: 40 }} />
      <Boton id="elegir-mi-sesion" onClick={() => ir("biblioteca")}>Elegir mi sesión</Boton>
      {hoja && (
        <Hoja titulo="¿Repetir el recorrido?" texto="Volvés al día 1. Tu práctica y tus notas no se borran." onClose={() => setHoja(false)}>
          <Botones b1="Empezar de nuevo" onB1={() => { set({ progreso: 0, cierreVisto: false }); setHoja(false); go("", { replace: true, raiz: true }); }} b2="Ahora no" onB2={() => setHoja(false)} />
        </Hoja>
      )}
    </div>
  );
}

/* ---------- 19 · Tu práctica ---------- */
function textoHist(h) {
  let s = h.tipo === "silencio" ? `En silencio, ${h.config ? h.config.minutos : Math.round(h.total / 60)} minutos` : h.titulo;
  if (!h.completa) s += ` · la dejaste en el minuto ${Math.max(1, Math.floor(h.seg / 60))}`;
  return s;
}
function Practica() {
  const { t, acc, d } = useApp();
  const H = d.historial, completas = H.filter((h) => h.completa);
  const [mes, setMes] = useState(() => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), 1); });
  const marca = porDia(H), hoyIso = X.isoDia();
  const sem = diasEstaSemana(H);
  let sub = "Cuando medites, vas a ver acá los días y tus notas.";
  if (completas.length) {
    const desde = new Date(completas[0].fecha);
    sub = `Meditaste ${completas.length === 1 ? "una vez" : `${completas.length} veces`} desde el ${X.fechaLarga(desde)}.${sem ? ` Esta semana, ${sem === 1 ? "un día" : `${sem} días`}.` : ""}`;
  }
  const nDias = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
  const vacios = (mes.getDay() + 6) % 7;
  const dots = [];
  for (let i = 0; i < vacios; i++) dots.push(null);
  const hechos = [], medias = [];
  for (let k = 1; k <= nDias; k++) {
    const iso = X.isoDia(new Date(mes.getFullYear(), mes.getMonth(), k)), m = marca[iso];
    if (m === "completo") hechos.push(k); else if (m === "medias") medias.push(k);
    dots.push({ k, m, hoy: iso === hoyIso });
  }
  const primerMes = H.length ? new Date(new Date(H[0].fecha).getFullYear(), new Date(H[0].fecha).getMonth(), 1) : mes;
  const esteMes = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const nombreMes = cap(X.MESES[mes.getMonth()]) + (mes.getFullYear() !== new Date().getFullYear() ? ` ${mes.getFullYear()}` : "");
  const lista = [...H].reverse().slice(0, 120);
  const flecha = (dir, dis) => <button type="button" aria-label={dir < 0 ? "Mes anterior" : "Mes siguiente"} disabled={dis} onClick={() => setMes(new Date(mes.getFullYear(), mes.getMonth() + dir, 1))} style={{ width: 36, height: 36, border: 0, background: "transparent", color: t.muted, opacity: dis ? 0.3 : 1, display: "flex", alignItems: "center", justifyContent: "center", cursor: dis ? "default" : "pointer" }}><Svg d={dir < 0 ? I.back : I.chevR} size={16} /></button>;
  return (
    <Interior titulo="Tu práctica" sub={sub}>
      <div role="img" aria-label={`${nombreMes}: ${hechos.length ? `meditaste los días ${X.cap(hechos.join(", "))}` : "todavía sin días"}${medias.length ? `; a medias el ${medias.join(", ")}` : ""}`} style={{ marginTop: 32, display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: -8 }}>
          <span style={{ fontSize: 14, color: t.muted }}>{nombreMes}</span>
          <span style={{ display: "flex", marginRight: -10 }}>{flecha(-1, mes <= primerMes)}{flecha(1, mes >= esteMes)}</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", rowGap: 14, justifyItems: "center" }}>
          {dots.map((x, i) => x ? <span key={i} title={String(x.k)} style={{ width: 12, height: 12, boxSizing: "border-box", borderRadius: "50%", background: x.m === "completo" ? acc.btn : "transparent", border: x.m === "completo" ? "none" : x.m === "medias" ? `1.5px solid ${acc.btn}` : x.hoy ? `1.5px solid ${t.ink2}` : `1px solid ${t.line}`, boxShadow: x.m === "completo" && t.dark ? `0 0 10px ${acc.glow}` : "none" }} /> : <span key={i} />)}
        </div>
      </div>
      <div style={{ marginTop: 36, display: "flex", flexDirection: "column" }}>
        {lista.map((h) => (
          <div key={h.id} style={{ padding: "16px 0", borderBottom: `1px solid ${t.line}`, display: "flex", flexDirection: "column", gap: 4 }}>
            <span style={{ fontSize: 14, color: t.muted }}>{X.diaSemana(new Date(h.fecha))}</span>
            <span style={{ fontSize: 17 }}>{textoHist(h)}</span>
            {h.nota && <span style={{ marginTop: 4, fontFamily: DISP, fontSize: 18, fontWeight: 300, fontStyle: "italic", lineHeight: 1.4, color: t.ink2 }}>“{h.nota}”</span>}
          </div>
        ))}
      </div>
    </Interior>
  );
}

/* ---------- 20 · Ajustes ---------- */
function Ajustes() {
  const { t, acc, d, set, go, swatch, avisar, cacheados, refrescarCache } = useApp();
  const [hoja, setHoja] = useState(null);
  const [nombre, setNombre] = useState(d.nombre);
  const [importado, setImportado] = useState(null);
  const [bajando, setBajando] = useState(null);
  const fileRef = useRef(null);
  const total = SESIONES.reduce((a, s) => a + s.bytes, 0);
  const faltan = SESIONES.filter((s) => !cacheados.has(s.archivo));
  const bajarTodo = async () => {
    if (bajando) return;
    if (!faltan.length) { avisar("Ya están todas guardadas en este celular."); return; }
    let n = 0, err = 0; setBajando({ n, de: faltan.length });
    for (const s of faltan) { try { await guardar(s.archivo); } catch (e) { err++; } n++; setBajando({ n, de: faltan.length }); }
    setBajando(null); refrescarCache();
    avisar(err ? `Se guardaron ${faltan.length - err}; ${err} no se pudieron bajar.` : "Listo: ya las podés usar sin internet.");
  };
  const exportar = () => {
    const blob = new Blob([JSON.stringify(copia(d), null, 1)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `meditacion-${X.isoDia()}.json`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  };
  const leerArchivo = (f) => { if (!f) return; const r = new FileReader(); r.onload = () => { try { setImportado(desdeCopia(r.result)); setHoja("importar"); } catch (e) { avisar(e.message || "No pudimos leer ese archivo."); } }; r.readAsText(f); };
  const fila = (id, l, { sub, val, chev = true, color, onClick, right } = {}) => (
    <Fila id={id} onClick={onClick}>
      <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 3 }}><span style={{ fontSize: 17, color: color || t.ink }}>{l}</span>{sub && <span style={{ fontSize: 13.5, color: t.muted }}>{sub}</span>}</span>
      {val && <span style={{ fontSize: 15, color: t.muted, textAlign: "right" }}>{val}</span>}{right}{chev && <Chev />}
    </Fila>
  );
  const sec = (titulo, children) => <section style={{ marginTop: 30, display: "flex", flexDirection: "column" }}>{titulo && <H2>{titulo}</H2>}{children}</section>;
  const v = Math.round(d.volumen * 100);
  return (
    <Interior titulo="Ajustes">
      {sec("Durante la sesión", <>
        <div style={{ minHeight: 56, padding: "10px 0", boxSizing: "border-box", borderBottom: `1px solid ${t.line}`, display: "flex", alignItems: "center", gap: 12 }}>
          <label htmlFor="volumen" style={{ flex: 1, fontSize: 17 }}>Volumen de la campana</label>
          <input id="volumen" type="range" min="10" max="100" step="5" value={v} onChange={(e) => set({ volumen: Number(e.target.value) / 100 })} onPointerUp={() => probarCampana(d.volumen)} onKeyUp={(e) => { if (e.key.startsWith("Arrow")) probarCampana(d.volumen); }}
            className="volumen" style={{ width: 120, "--p": `${((v - 10) / 90) * 100}%`, "--acc": acc.btn, "--track": t.soft }} />
        </div>
        {fila("aj-pantalla", "La pantalla", { val: d.pantalla === "encendida" ? "Siempre encendida" : "Se apaga sola", onClick: () => setHoja("pantalla") })}
        {fila("aj-idioma", "Idioma de las guías", { val: d.idioma === "en" ? "English" : "Español", onClick: () => setHoja("idioma") })}
      </>)}
      {sec("Apariencia", <>
        {fila("aj-nombre", "Tu nombre", { sub: "Para el saludo del inicio", val: d.nombre || "Sin nombre", onClick: () => { setNombre(d.nombre); setHoja("nombre"); } })}
        {fila("aj-tema", "Tema", { val: { auto: "Automático", claro: "Claro", oscuro: "Oscuro" }[d.tema], onClick: () => setHoja("tema") })}
        <div style={{ minHeight: 56, padding: "10px 0", boxSizing: "border-box", borderBottom: `1px solid ${t.line}`, display: "flex", alignItems: "center", gap: 12 }}>
          <span id="color-l" style={{ flex: 1, fontSize: 17 }}>Color</span>
          <span role="radiogroup" aria-labelledby="color-l" style={{ display: "flex", gap: 4, marginRight: -8 }}>
            {ACENTOS.map((k) => { const on = d.acento === k, c = swatch(k); return <button key={k} type="button" role="radio" aria-checked={on} aria-label={k} title={k} data-acento={k} onClick={() => set({ acento: k })} style={{ width: 34, height: 44, border: 0, padding: 0, background: "transparent", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}><span style={{ width: 22, height: 22, borderRadius: "50%", background: c, outline: on ? `2px solid ${c}` : "none", outlineOffset: 3 }} /></button>; })}
          </span>
        </div>
      </>)}
      {sec("Sin internet", fila("aj-bajar", bajando ? `Guardando… ${bajando.n} de ${bajando.de}` : faltan.length ? "Guardar todas las meditaciones" : "Están todas guardadas", { sub: faltan.length ? `Ocupan ${Math.round(total / 1e6)} MB. Mejor con wifi.` : `Ocupan ${Math.round(total / 1e6)} MB en este celular.`, chev: !!faltan.length && !bajando, onClick: bajarTodo }))}
      {sec("Tus datos", <>
        {fila("aj-exportar", "Hacer una copia", { sub: "Un archivo con tu práctica y tus notas", onClick: exportar })}
        {fila("aj-importar", "Recuperar una copia", { onClick: () => fileRef.current && fileRef.current.click() })}
        <input ref={fileRef} type="file" accept="application/json,.json" style={{ display: "none" }} onChange={(e) => { leerArchivo(e.target.files[0]); e.target.value = ""; }} />
        {fila("aj-reiniciar", "Volver a empezar el recorrido", { sub: "Tu práctica no se borra", color: t.warn, chev: false, onClick: () => setHoja("reiniciar") })}
      </>)}
      {sec("", fila("aj-creditos", "De dónde salen las meditaciones", { sub: "Créditos y licencias", onClick: () => go("creditos") }))}
      {hoja === "pantalla" && <Hoja titulo="La pantalla durante la sesión" texto="Con la pantalla apagada el audio sigue igual." onClose={() => setHoja(null)}><Opciones label="La pantalla" valor={d.pantalla} onElegir={(x) => { set({ pantalla: x }); setHoja(null); }} opciones={[{ v: "apagar", l: "Se apaga sola" }, { v: "encendida", l: "Siempre encendida" }]} /></Hoja>}
      {hoja === "idioma" && <Hoja titulo="Idioma de las guías" texto="Es el que ves primero en la biblioteca." onClose={() => setHoja(null)}><Opciones label="Idioma" valor={d.idioma} onElegir={(x) => { set({ idioma: x }); setHoja(null); }} opciones={[{ v: "es", l: "Español" }, { v: "en", l: "English" }]} /></Hoja>}
      {hoja === "tema" && <Hoja titulo="Tema" onClose={() => setHoja(null)}><Opciones label="Tema" valor={d.tema} onElegir={(x) => { set({ tema: x }); setHoja(null); }} opciones={[{ v: "auto", l: "Automático", r: "como el celular" }, { v: "claro", l: "Claro" }, { v: "oscuro", l: "Oscuro" }]} /></Hoja>}
      {hoja === "nombre" && (
        <Hoja titulo="Tu nombre" texto="Es opcional: solo se usa para saludarte." onClose={() => setHoja(null)}>
          <form onSubmit={(e) => { e.preventDefault(); set({ nombre: nombre.trim() }); setHoja(null); }} style={{ margin: 0 }}>
            <label htmlFor="aj-nombre-in" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>Tu nombre</label>
            <input id="aj-nombre-in" value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={30} placeholder="Cómo te llamamos" autoComplete="given-name" style={{ width: "100%", boxSizing: "border-box", marginTop: 20, minHeight: 52, padding: 0, border: 0, borderBottom: `1.5px solid ${t.line}`, borderRadius: 0, background: "transparent", color: t.ink, font: "inherit", fontSize: 18, outline: "none" }} />
            <Boton type="submit" id="aj-nombre-ok" style={{ marginTop: 28 }}>Guardar</Boton>
          </form>
        </Hoja>
      )}
      {hoja === "reiniciar" && <Hoja titulo="¿Volver a empezar el recorrido?" texto="Volvés al día 1. Tu práctica y tus notas no se borran." onClose={() => setHoja(null)}><Botones peligro b1="Volver a empezar" onB1={() => { set({ progreso: 0, cierreVisto: false }); setHoja(null); avisar("Listo: el recorrido empieza otra vez en el día 1."); }} b2="Cancelar" onB2={() => setHoja(null)} /></Hoja>}
      {hoja === "importar" && importado && (
        <Hoja titulo="¿Recuperar esta copia?" texto={`Tiene ${importado.historial.length} ${importado.historial.length === 1 ? "sesión" : "sesiones"} y va por el día ${Math.min(LARGO, importado.progreso + 1)} del recorrido. Reemplaza lo que hay ahora en este celular.`} onClose={() => setHoja(null)}>
          <Botones b1="Recuperar" onB1={() => { set(importado); setHoja(null); avisar("Listo: recuperaste tu copia."); }} b2="Cancelar" onB2={() => setHoja(null)} />
        </Hoja>
      )}
    </Interior>
  );
}

/* ---------- 21 · Créditos ---------- */
function Creditos() {
  const { t, acc } = useApp();
  const creds = [
    { name: "UCLA Mindful", who: "Mindful Awareness Research Center de UCLA. Contenido original de Diana Winston; las versiones en español son de Eric López, Ph.D. © The Regents of the University of California.",
      lic: "CC BY-NC-ND 4.0", licUrl: "https://creativecommons.org/licenses/by-nc-nd/4.0/", licTxt: "Se usan sin fines comerciales y tal cual: no se recortan ni se les agrega música.", url: "https://www.uclahealth.org/uclamindful/guided-meditations", urlTxt: "uclahealth.org/uclamindful",
      items: SESIONES.filter((s) => s.fuente.startsWith("UCLA")).map((s) => s.titulo).join(" · ") },
    { name: "The Free Mindfulness Project", who: "Reúne audios de Melbourne Mindfulness Centre & Still Mind, Vidyamala Burch (Breathworks), el UC San Diego Center for Mindfulness y Peter Morgan.",
      lic: "CC BY-NC-SA 3.0", licUrl: "https://creativecommons.org/licenses/by-nc-sa/3.0/", licTxt: "Sin fines comerciales; se pueden modificar si se comparten igual. De acá sale el sonido de la campana, recortado de una de sus pistas: la campana de esta app se comparte con la misma licencia.", url: "https://www.freemindfulness.org/download", urlTxt: "freemindfulness.org/download",
      items: "Escaneos del cuerpo de 4, 15, 23 y 48 minutos · Three minute mindfulness of sounds · Three Step Breathing Space · Seis pistas de silencio con campanas, de 5 a 45 minutos" },
  ];
  return (
    <Interior titulo="De dónde salen las meditaciones" fz={32} sub="Son audios libres para uso no comercial, de centros que estudian la atención plena. Gracias por compartirlos." fallback="ajustes">
      {creds.map((c) => (
        <section key={c.name} style={{ marginTop: 36, display: "flex", flexDirection: "column", gap: 10 }}>
          <h2 style={{ margin: 0, fontFamily: DISP, fontSize: 24, fontWeight: 500 }}>{c.name}</h2>
          <p style={{ margin: 0, fontSize: 15, lineHeight: 1.55, color: t.ink2 }}>{c.who}</p>
          <p style={{ margin: 0, fontSize: 15, lineHeight: 1.55, color: t.ink2 }}><a href={c.licUrl} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 600, color: t.ink, textDecoration: "none" }}>{c.lic}.</a> {c.licTxt}</p>
          <p style={{ margin: 0, fontSize: 14, lineHeight: 1.7, color: t.muted }}>{c.items}</p>
          <a href={c.url} target="_blank" rel="noopener noreferrer" style={{ fontSize: 15, color: acc.text }}>{c.urlTxt}</a>
        </section>
      ))}
    </Interior>
  );
}

/* ---------- App: datos, tema, rutas y sesión ---------- */
const leerRuta = () => decodeURI(location.hash.replace(/^#\/?/, "")).replace(/\/$/, "");
let profundidad = 0;

function App() {
  const [d, setD] = useState(leer);
  const set = useCallback((x) => setD((s) => { const n = { ...s, ...(typeof x === "function" ? x(s) : x) }; escribir(n); return n; }), []);
  const [sys, setSys] = useState(() => typeof matchMedia !== "undefined" && matchMedia("(prefers-color-scheme: dark)").matches);
  useEffect(() => { const mq = matchMedia("(prefers-color-scheme: dark)"); const f = (e) => setSys(e.matches); mq.addEventListener ? mq.addEventListener("change", f) : mq.addListener(f); return () => (mq.removeEventListener ? mq.removeEventListener("change", f) : mq.removeListener(f)); }, []);
  const dark = d.tema === "oscuro" || (d.tema === "auto" && sys);
  const tk = useMemo(() => tokens(dark, d.acento), [dark, d.acento]);
  const [ruta, setRuta] = useState(leerRuta);
  const [ses, setSes] = useState(null);
  const [ultimo, setUltimo] = useState(null);
  const [aviso, setAviso] = useState(null);
  const [online, setOnline] = useState(navigator.onLine !== false);
  const [cacheados, setCacheados] = useState(new Set());
  const motor = useMemo(() => { const m = new Motor(); window.__motor = m; return m; }, []);

  const avisar = useCallback((txt) => { setAviso(txt); clearTimeout(avisar.t); avisar.t = setTimeout(() => setAviso(null), 3200); }, []);
  const refrescarCache = useCallback(() => { guardados().then(setCacheados); }, []);
  useEffect(() => {
    refrescarCache(); cargarBase().catch(() => {});
    const on = () => setOnline(true), off = () => setOnline(false);
    addEventListener("online", on); addEventListener("offline", off);
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("/meditacion/sw.js", { scope: "/meditacion/" }).catch(() => {});
    return () => { removeEventListener("online", on); removeEventListener("offline", off); };
  }, []);
  useEffect(() => {
    const bg = ruta === "sesion" ? "#070707" : tk.t.plain;
    document.body.style.background = bg; document.documentElement.style.background = bg;
    document.documentElement.style.colorScheme = dark || ruta === "sesion" ? "dark" : "light";
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute("content", bg);
  }, [tk, ruta, dark]);

  // Navegación con el botón de atrás del sistema
  useEffect(() => { const f = () => { setRuta(leerRuta()); scrollTo(0, 0); }; addEventListener("hashchange", f); return () => removeEventListener("hashchange", f); }, []);
  const go = useCallback((p, o = {}) => {
    if (o.raiz) profundidad = 0;
    const h = `#/${p}`;
    if (o.replace) { history.replaceState(null, "", h); setRuta(leerRuta()); scrollTo(0, 0); } else { profundidad++; location.hash = h; }
  }, []);
  const back = useCallback((fb = "") => { if (profundidad > 0) { profundidad--; history.back(); } else go(fb, { replace: true }); }, [go]);

  const puede = useCallback((archivos) => online || archivos.every((a) => cacheados.has(a)), [online, cacheados]);

  // Empezar una sesión: se llama dentro del toque (iOS pide un gesto para el primer audio)
  const empezar = useCallback((s) => {
    motor.despertar();
    const inicio = Date.now();
    setSes({ ...s, inicio });
    go("sesion");
    const art = `/meditacion/luz-${sinTilde(d.acento)}.png`;
    motor.empezar(s.partes, { titulo: s.titulo, volumen: d.volumen, artwork: art });
  }, [motor, d.acento, d.volumen, go]);
  const empezarHoy = useCallback(() => { const h = hoy(d); empezar({ tipo: h.tipo, dia: h.dia, ref: h.ref, titulo: h.titulo, partes: h.partes }); }, [d, empezar]);
  const finSesion = useCallback(() => {
    const r = motor.resumen; const s = ses;
    if (!r || !s) { go("", { replace: true, raiz: true }); return; }
    const completa = r.completa || (r.total > 0 && r.escuchado / r.total >= 0.8);
    if (r.escuchado < 45 && !completa) { setSes(null); motor.limpiar(); go("", { replace: true, raiz: true }); avisar("No llegó al minuto: no la anotamos."); return; }
    const h = { id: Date.now(), fecha: Date.now(), tipo: s.tipo, ref: s.ref || null, dia: s.dia || null, config: s.config || null, titulo: s.titulo, seg: Math.round(completa ? Math.max(r.escuchado, r.total * 0.8) : r.escuchado), total: Math.round(r.total), completa, nota: "" };
    set((st) => ({ historial: [...st.historial, h], progreso: s.tipo === "recorrido" && completa && s.dia === st.progreso + 1 ? s.dia : st.progreso }));
    setUltimo(h); setSes(null); motor.limpiar(); refrescarCache();
    go("fin", { replace: true });
  }, [motor, ses, set, go, avisar, refrescarCache]);
  const cancelarSesion = useCallback(() => { motor.limpiar(); setSes(null); back(""); }, [motor, back]);
  // Si se cierra la sesión con el botón de atrás del sistema
  useEffect(() => {
    if (ruta === "sesion" || !ses) return;
    if (motor.estado === "fin") { finSesion(); return; }
    if (motor.escuchado() >= 45) { motor.terminar(false); finSesion(); } else { motor.limpiar(); setSes(null); }
  }, [ruta]);

  const ctx = { ...tk, d, set, go, back, ruta, motor, ses, empezar, empezarHoy, finSesion, cancelarSesion, ultimo, aviso, avisar, puede, cacheados, refrescarCache, online };
  const seg = ruta.split("/");
  let P;
  if (!d.bienvenida && ruta !== "sesion" && ruta !== "fin") P = <Bienvenida />;
  else switch (seg[0]) {
    case "sesion": P = ses ? <Sesion /> : <Inicio />; break;
    case "menu": P = <Menu />; break;
    case "recorrido": P = <Recorrido />; break;
    case "biblioteca": P = <Biblioteca />; break;
    case "s": P = <Detalle key={seg[1]} id={seg[1]} />; break;
    case "silencio": P = <EnSilencio />; break;
    case "practica": P = <Practica />; break;
    case "ajustes": P = <Ajustes />; break;
    case "creditos": P = <Creditos />; break;
    case "fin": P = <Fin />; break;
    case "terminado": P = <Terminado />; break;
    default: P = d.progreso >= LARGO && !d.cierreVisto ? <Terminado /> : <Inicio />;
  }
  return (
    <Ctx.Provider value={ctx}>
      <main style={{ maxWidth: 480, margin: "0 auto", color: tk.t.ink, fontFamily: "'Inter', system-ui, -apple-system, sans-serif", fontSize: 16 }}>{P}</main>
      <Aviso />
    </Ctx.Provider>
  );
}

createRoot(document.getElementById("root")).render(<App />);
