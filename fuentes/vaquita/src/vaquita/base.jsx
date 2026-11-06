/* ---------- Vaquita: diseño base (tokens de GUIA-VAQUITA.md y los mockups Vaq-*.dc.html) ---------- */
import { plata, categoria } from "../../cloud-src/lib/vaquita-core.js";
export const { useState, useEffect, useRef, useMemo, useCallback, createContext, useContext } = React;

export const TOK = {
  light: {
    page: "#F6F6F3", surf: "#FFFFFF", surf2: "#F1F1EE", seg: "#ECECE8", segOn: "#FFFFFF", ink: "#18181B", ink2: "#3F3F46", muted: "#5F5F66", faint: "#C9C9C4",
    line: "#F1F1EE", line2: "#E7E7E2", tab: "rgba(246,246,243,0.95)", tabLine: "#E7E7E2", strong: "#18181B", onStrong: "#FFFFFF", scrim: "rgba(24,24,27,0.38)", sheet: "#FFFFFF", off: "#C9C9C4",
    acc: { tint: "#FFE3CC", c: "#F07A1A", text: "#9A4300", btn: "#B84A00", onBtn: "#FFFFFF" },
    pos: { bg: "#D6F2DF", fg: "#136B3A", bar: "#22A35A" }, neg: { bg: "#FFDCE8", fg: "#A3204F", bar: "#E0427A" },
    info: { bg: "#E6EDFF", fg: "#1E3FB0" }, warn: { bg: "#FFF6D6", c: "#E0B000", on: "#18181B" },
  },
  dark: {
    page: "#15161A", surf: "#1E1F24", surf2: "#2C2D34", seg: "#1E1F24", segOn: "#34353D", ink: "#F2F2F0", ink2: "#D4D4D8", muted: "#A1A1AA", faint: "#4A4B53",
    line: "#2A2B31", line2: "#34353D", tab: "#1B1C21", tabLine: "#26272D", strong: "#F2F2F0", onStrong: "#15161A", scrim: "rgba(0,0,0,0.6)", sheet: "#1E1F24", off: "#3A3B42",
    acc: { tint: "#3A2C22", c: "#FFA766", text: "#FFA766", btn: "#FFA766", onBtn: "#15161A" },
    pos: { bg: "#1F3328", fg: "#5FD08A", bar: "#5FD08A" }, neg: { bg: "#3A2530", fg: "#FF86AE", bar: "#FF86AE" },
    info: { bg: "#272D45", fg: "#D3DEFF" }, warn: { bg: "#2B2820", c: "#F2CC4D", on: "#15161A" },
  },
};
// Colores de personas y grupos: [fondo, texto] en claro y en oscuro
export const PAL = {
  light: { violeta: ["#E8DEFF", "#5530B0"], turquesa: ["#D2F1EF", "#0D6B65"], amarillo: ["#FFF1B8", "#7A5A00"], azul: ["#DCE7FF", "#1E3FB0"], gris: ["#ECECE8", "#3F3F46"], naranja: ["#FFE3CC", "#9A4300"], verde: ["#D6F2DF", "#136B3A"], rosa: ["#FFDCE8", "#A3204F"] },
  dark: { violeta: ["#2E2843", "#B79BFF"], turquesa: ["#1C3533", "#4FD1C5"], amarillo: ["#363121", "#F2CC4D"], azul: ["#272D45", "#8AA6FF"], gris: ["#2C2D34", "#D4D4D8"], naranja: ["#3A2C22", "#FFA766"], verde: ["#1F3328", "#5FD08A"], rosa: ["#3A2530", "#FF86AE"] },
};
// Muestras del selector de color del grupo (fuerte en claro y en oscuro)
export const SWATCH = [["turquesa", "#129A92", "#4FD1C5"], ["azul", "#2F5BEA", "#8AA6FF"], ["violeta", "#7B4FE0", "#B79BFF"], ["rosa", "#E0427A", "#FF86AE"], ["naranja", "#F07A1A", "#FFA766"], ["amarillo", "#E0B000", "#F2CC4D"], ["verde", "#22A35A", "#5FD08A"], ["gris", "#8A8A93", "#A1A1AA"]];
export const COLORES_PERSONA = ["violeta", "turquesa", "amarillo", "azul", "gris"];

export const I = {
  home: "M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z", users: "M16 20v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M21 20v-1a4 4 0 0 0-3-3.9M15.5 4.1a3.5 3.5 0 0 1 0 6.8",
  bell: "M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10 21h4", user: "M20 21a8 8 0 0 0-16 0M12 13a5 5 0 1 0 0-10 5 5 0 0 0 0 10",
  mountain: "M3 20 9.5 8l4 7 2.5-4L21 20z", house: "M4 10v10h16V10M2 12 12 3l10 9M10 20v-5h4v5", flame: "M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-4 2.5-5 .5 2 1.5 3 2.5 3 0-3-1-5 0-8z",
  cart: "M3 4h2l2.4 11h10.6L20 8H6.2M9 20h0M17 20h0", fork: "M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 0-3 3-3 6s1 4 3 4v8",
  fuel: "M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v16M3 21h13M15 10h2a2 2 0 0 1 2 2v5a1.5 1.5 0 0 0 3 0V9l-3-3M7 8h5", ticket: "M3 7h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4zM14 7v10",
  chat: "M4 5h16v11H9l-5 4z", arrow: "M5 12h14M13 6l6 6-6 6", trash: "M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6", pencil: "M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4",
  gear: "M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M18 6a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM12 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM20 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0z",
  link: "M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1", plus: "M12 5v14M5 12h14",
  cash: "M3 7h18v10H3zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6", theater: "M4 4h16v7a8 8 0 0 1-16 0zM9 9h0M15 9h0M9 14a4 4 0 0 0 6 0", bolt: "M13 3 5 14h6l-1 7 8-11h-6z",
  wifi: "M2 9a15 15 0 0 1 20 0M5.5 12.5a10 10 0 0 1 13 0M9 16a5 5 0 0 1 6 0M12 19.5h0", heart: "M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z",
  glass: "M7 3h10l-1 7a4 4 0 0 1-8 0zM12 14v7M8 21h8", dots: "M5 12h0M12 12h0M19 12h0", bank: "M3 10 12 4l9 6M5 10v8M10 10v8M14 10v8M19 10v8M3 20h18",
  bus: "M6 3h12a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM4 11h16M7 21v-3M17 21v-3M8 14.5h0M16 14.5h0",
  left: "m15 18-6-6 6-6", right: "m9 18 6-6-6-6", down: "m6 9 6 6 6-6", check: "m5 12 5 5 9-10", x: "M18 6 6 18M6 6l12 12",
  share: "M12 3v12M8 7l4-4 4 4M5 13v7h14v-7", camera: "M4 8h3l2-3h6l2 3h3v11H4zM12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7", send: "M12 19V5M5 12l7-7 7 7",
  mail: "M3 6h18v12H3zM3 7l9 6 9-6", undo: "M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5", phone: "M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zM11 18h2",
  key: "M15 7a4 4 0 1 1-3.9 4.9L3 20v-3l1-1h2v-2h2l1.1-1.1A4 4 0 0 1 15 7zM16 9h0", palette: "M12 3a9 9 0 1 0 0 18c1 0 1.5-.8 1.5-1.5 0-1.2-1-1.5-1-2.5s.8-1.5 2-1.5H17a4 4 0 0 0 4-4c0-4.7-4-8.5-9-8.5zM7.5 11h0M10 7h0M15 7h0",
};
export const CAT_ICON = { cart: I.cart, fork: I.fork, fuel: I.fuel, flame: I.flame, glass: I.glass, bolt: I.bolt, wifi: I.wifi, theater: I.theater, house: I.house, bus: I.bus, ticket: I.ticket };
export const TIPO_ICON = { viaje: I.mountain, casa: I.house, pareja: I.heart, salidas: I.glass, otro: I.dots };
export const PIE = ["M11 4.06A8.5 8.5 0 1 0 19.94 13H11z", "M13 2a9 9 0 0 1 9 9h-9z"];

export const DISP = "'Bricolage Grotesque', system-ui, -apple-system, sans-serif";
export const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);
export const useT = () => useApp().T;

export const Ico = ({ d, size = 22, sw = 2, style, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color || "currentColor"} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={style}><path d={d} /></svg>
);
export const Pie = ({ size = 22 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{PIE.map((d) => <path key={d} d={d} />)}</svg>;

/* ---- Texto y fechas ---- */
const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
export const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
export const pad = (n) => String(n).padStart(2, "0");
export const hoyIso = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const isoTs = (iso) => { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d).getTime(); };
const difDias = (iso) => Math.round((isoTs(hoyIso()) - isoTs(iso)) / 864e5);
// "Hoy · sábado 31", "Ayer · viernes 30", "Jueves 29", "Jueves 15 de octubre"
export function diaTitulo(iso) {
  const d = new Date(isoTs(iso)), k = difDias(iso), base = `${DIAS[d.getDay()]} ${d.getDate()}`;
  if (k === 0) return `Hoy · ${base}`;
  if (k === 1) return `Ayer · ${base}`;
  if (k > 1 && k < 7) return cap(base);
  return cap(`${base} de ${MESES[d.getMonth()]}${d.getFullYear() !== new Date().getFullYear() ? ` de ${d.getFullYear()}` : ""}`);
}
// "Hoy, sábado 31" (para la fila Fecha)
export function diaCorto(iso) {
  const d = new Date(isoTs(iso)), k = difDias(iso), base = `${DIAS[d.getDay()]} ${d.getDate()}`;
  return k === 0 ? `Hoy, ${base}` : k === 1 ? `Ayer, ${base}` : cap(`${base} de ${MESES[d.getMonth()]}`);
}
export const diaLargo = (iso) => { const d = new Date(isoTs(iso)); return `${DIAS[d.getDay()]} ${d.getDate()} de ${MESES[d.getMonth()]}`; };
export const ddmm = (iso) => { const [, m, d] = iso.split("-"); return `${d}/${m}`; };
export const hora = (ts) => { const d = new Date(ts); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
export const ultimoGasto = (iso) => { const k = difDias(iso); return k <= 0 ? "último gasto hoy" : k === 1 ? "último gasto ayer" : `último gasto el ${ddmm(iso)}`; };
// "Vos, Lucía, Tomi y Juli"
export const lista = (xs) => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} y ${xs[xs.length - 1]}`);
export const P = (c, moneda, signo) => plata(c, moneda, signo);
export { plata, categoria };

/* ---- Piezas ---- */
export function Avatar({ uid, size = 40, ring, style }) {
  const { T, PALx, st } = useApp();
  const u = (st && st.usuarios[uid]) || { nombre: "?", color: "gris" };
  const yo = st && uid === st.yo.id;
  const [bg, fg] = yo ? [T.strong, T.onStrong] : PALx[u.color] || PALx.gris;
  return (
    <span aria-hidden="true" style={{ flex: "none", width: size, height: size, borderRadius: "50%", background: bg, color: fg, display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: Math.round(size * 0.38), fontWeight: 800, boxSizing: "border-box", ...(ring ? { border: `2px solid ${ring}` } : {}), ...style }}>{(u.nombre || "?").trim().charAt(0).toUpperCase()}</span>
  );
}
export function Tile({ d, color, size = 42, r = 13, icon = 18, bg, fg }) {
  const { T, PALx } = useApp();
  const [b, f] = color ? PALx[color] || PALx.gris : [bg || T.surf2, fg || T.ink2];
  return <span aria-hidden="true" style={{ flex: "none", width: size, height: size, borderRadius: r, background: b, color: f, display: "flex", alignItems: "center", justifyContent: "center" }}><Ico d={d} size={icon} sw={2.1} /></span>;
}
export const GrupoTile = ({ g, size = 42, r, icon }) => <Tile d={TIPO_ICON[g.tipo] || I.dots} color={g.color} size={size} r={r || (size >= 56 ? 18 : size >= 52 ? 16 : 13)} icon={icon || Math.round(size * 0.45)} />;

export function H2({ children, right, id, style }) {
  const T = useT();
  return (
    <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 10, padding: "0 4px", ...style }}>
      <h2 id={id} style={{ margin: 0, fontSize: 13, fontWeight: 600, color: T.muted }}>{children}</h2>{right}
    </div>
  );
}
export const Card = ({ children, style, pad = "0 14px 0 16px", r = 22, ...rest }) => { const T = useT(); return <div style={{ borderRadius: r, background: T.surf, padding: pad, ...style }} {...rest}>{children}</div>; };

// Fila de lista como en los mockups: ícono, título y bajada, y a la derecha un monto con su etiqueta (te deben / debés)
export function Row({ ic, title, sub, top, val, kind, onClick, last, h = 64, chev, right, bold, dot, op = 1, tfg, id, data, label }) {
  const T = useT();
  const fgTop = kind === "pos" ? T.pos.fg : kind === "neg" ? T.neg.fg : T.muted;
  const fgVal = kind === "pos" ? T.pos.fg : kind === "neg" ? T.neg.fg : kind === "muted" ? T.muted : T.ink;
  const Tag = onClick ? "button" : "div";
  return (
    <Tag type={onClick ? "button" : undefined} onClick={onClick} id={id} data-row={data} aria-label={label}
      style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, minHeight: h, padding: "8px 0", boxSizing: "border-box", border: 0, borderBottom: last ? 0 : `1px solid ${T.line}`,
        background: "transparent", color: T.ink, font: "inherit", textAlign: "left", cursor: onClick ? "pointer" : "default", opacity: op }}>
      {ic}
      <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
        <span style={{ fontSize: 15, fontWeight: bold ? 700 : 600, color: tfg || T.ink, lineHeight: 1.3, overflowWrap: "anywhere" }}>{title}</span>
        {sub && <span style={{ fontSize: 12.5, color: T.muted, lineHeight: 1.35, overflowWrap: "anywhere" }}>{sub}</span>}
      </span>
      {(top || val) && (
        <span style={{ flex: "none", display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 1, maxWidth: "48%" }}>
          {top && <span style={{ fontSize: 11.5, fontWeight: 600, color: fgTop }}>{top}</span>}
          {val && <span style={{ fontSize: 15, fontWeight: 700, color: fgVal, whiteSpace: "nowrap" }}>{val}</span>}
        </span>
      )}
      {right}
      {dot && <span role="img" aria-label="Nuevo" style={{ flex: "none", width: 8, height: 8, borderRadius: "50%", background: T.acc.c }} />}
      {chev && <Ico d={I.right} size={16} sw={2.4} color={T.faint} style={{ flex: "none" }} />}
    </Tag>
  );
}
export function Section({ title, link, onLink, note, children, id, pad, style }) {
  const T = useT();
  return (
    <section style={{ display: "flex", flexDirection: "column", gap: 8, ...style }} id={id}>
      {title && <H2 right={link && <button type="button" onClick={onLink} style={{ border: 0, background: "transparent", padding: 0, font: "inherit", fontSize: 13.5, fontWeight: 700, color: T.acc.text, cursor: "pointer" }}>{link}</button>}>{title}</H2>}
      <Card pad={pad}>{children}</Card>
      {note && <p style={{ margin: 0, padding: "0 4px", fontSize: 12.5, lineHeight: 1.45, color: T.muted }}>{note}</p>}
    </section>
  );
}
export function Switch({ on, onChange, label, disabled }) {
  const T = useT();
  return (
    <button type="button" role="switch" aria-checked={!!on} aria-label={label} disabled={disabled} onClick={() => onChange(!on)}
      style={{ flex: "none", width: 46, height: 28, border: 0, padding: 0, borderRadius: 14, background: on ? T.acc.btn : T.off, position: "relative", cursor: "pointer", opacity: disabled ? 0.5 : 1, transition: "background .2s" }}>
      <span style={{ position: "absolute", left: on ? 21 : 3, top: 3, width: 22, height: 22, borderRadius: "50%", background: "#FFFFFF", transition: "left .2s" }} />
    </button>
  );
}
// Control segmentado (pestañas o radios)
export function Seg({ value, options, onChange, label, tabs, h = 38, small, style }) {
  const T = useT();
  return (
    <div role={tabs ? "tablist" : "radiogroup"} aria-label={label} style={{ display: "grid", gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))`, gap: small ? 2 : 3, padding: 3, borderRadius: small ? 11 : 14, background: T.seg, ...style }}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button key={o.value} type="button" role={tabs ? "tab" : "radio"} {...(tabs ? { "aria-selected": on } : { "aria-checked": on })} onClick={() => onChange(o.value)} data-v={o.value}
            style={{ minHeight: small ? 30 : h, padding: small ? "0 9px" : 0, border: 0, borderRadius: small ? 8 : 11, background: on ? T.segOn : "transparent", color: on ? T.ink : T.ink2, font: "inherit", fontSize: small ? 12.5 : 14, fontWeight: on ? 700 : 500, cursor: "pointer" }}>{o.label}</button>
        );
      })}
    </div>
  );
}
export function Btn({ children, onClick, kind = "primary", disabled, style, type = "button", id, icon, label }) {
  const T = useT();
  const k = {
    primary: { background: T.acc.btn, color: T.acc.onBtn, fontWeight: 700 },
    soft: { background: T.surf2, color: T.ink, fontWeight: 600 },
    surf: { background: T.surf, color: T.ink, fontWeight: 600 },
    outline: { background: T.surf, color: T.ink, fontWeight: 600, border: `1px solid ${T.line2}` },
    danger: { background: T.neg.bg, color: T.neg.fg, fontWeight: 700 },
    ghost: { background: "transparent", color: T.ink2, fontWeight: 600 },
    tint: { background: T.acc.tint, color: T.acc.text, fontWeight: 700 },
  }[kind];
  return (
    <button type={type} id={id} onClick={onClick} disabled={disabled} aria-disabled={disabled || undefined} aria-label={label}
      style={{ minHeight: 52, border: 0, borderRadius: 16, font: "inherit", fontSize: 16, cursor: disabled ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: "0 16px", opacity: disabled ? 0.45 : 1, ...k, ...style }}>
      {icon && <Ico d={icon} size={18} sw={2.4} />}{children}
    </button>
  );
}
export const Note = ({ children, style }) => { const T = useT(); return <p style={{ margin: 0, padding: "0 4px", fontSize: 12.5, lineHeight: 1.45, color: T.muted, ...style }}>{children}</p>; };

// Tarjeta de saldo: verde si te deben, rosa si debés, superficie si estás a mano
export function Saldo({ label, monto, moneda = "ARS", children, sub, id }) {
  const T = useT();
  const c = monto > 0 ? T.pos : monto < 0 ? T.neg : { bg: T.surf, fg: T.muted };
  return (
    <section aria-label="Saldo" id={id} style={{ padding: "16px 18px", borderRadius: 22, background: c.bg, display: "flex", flexDirection: "column", gap: 4 }}>
      <span style={{ fontSize: 13.5, fontWeight: 600, color: c.fg }}>{label}</span>
      <span className="saldo-monto" style={{ fontFamily: DISP, fontSize: 44, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.05, color: T.ink, whiteSpace: "nowrap" }}>{plata(Math.abs(monto), moneda)}</span>
      {sub && <span style={{ fontSize: 13.5, color: T.ink2 }}>{sub}</span>}
      {children}
    </section>
  );
}
// Monto con su sentido para el costado de una fila
export function parteTxt(v, moneda, tercera) {
  if (v == null) return { top: "", val: "no participás", kind: "muted" };
  if (v > 0) return { top: tercera ? "te debe" : "te deben", val: plata(v, moneda), kind: "pos" };
  if (v < 0) return { top: tercera ? "le debés" : "debés", val: plata(-v, moneda), kind: "neg" };
  return { top: "", val: "a mano", kind: "muted" };
}

/* ---- Encabezados ---- */
export function RootHead({ title, btn, onBtn, btnId }) {
  const T = useT();
  return (
    <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
      <h1 style={{ margin: 0, fontFamily: DISP, fontSize: 30, fontWeight: 800, letterSpacing: "-0.03em", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{title}</h1>
      {btn && <button type="button" id={btnId} onClick={onBtn} style={{ flex: "none", minHeight: 38, display: "flex", alignItems: "center", gap: 6, padding: "0 14px", border: 0, borderRadius: 19, background: T.acc.tint, color: T.acc.text, font: "inherit", fontSize: 14, fontWeight: 700, cursor: "pointer" }}><Ico d={I.plus} size={15} sw={2.6} />{btn}</button>}
    </header>
  );
}
export function PushHead({ back, onBack, action, actionD, onAction }) {
  const T = useT();
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginTop: -8 }}>
      <button type="button" onClick={onBack} style={{ minHeight: 40, display: "flex", alignItems: "center", gap: 2, marginLeft: -8, paddingRight: 8, border: 0, background: "transparent", color: T.acc.text, font: "inherit", fontSize: 15, fontWeight: 600, cursor: "pointer", minWidth: 0 }}>
        <Ico d={I.left} size={22} sw={2.4} /><span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{back}</span>
      </button>
      {action && <button type="button" aria-label={action} onClick={onAction} style={{ flex: "none", width: 40, height: 40, border: 0, borderRadius: "50%", background: T.surf, color: T.ink, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}><Ico d={actionD} size={18} sw={2.2} /></button>}
    </div>
  );
}
// Cabecera de las pantallas modales: Cancelar / título / (derecha)
export function ModalHead({ left = "Cancelar", chev, onLeft, title, right, onRight }) {
  const T = useT();
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", alignItems: "center", minHeight: 40 }}>
      {left ? (
        <button type="button" onClick={onLeft} style={{ justifySelf: "start", display: "flex", alignItems: "center", gap: 2, marginLeft: chev ? -8 : 0, minHeight: 40, border: 0, padding: 0, background: "transparent", color: T.acc.text, font: "inherit", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>
          {chev && <Ico d={I.left} size={22} sw={2.4} />}{left}
        </button>
      ) : <span />}
      <h1 style={{ margin: 0, fontSize: 16, fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: 230 }}>{title}</h1>
      {right ? <button type="button" onClick={onRight} style={{ justifySelf: "end", border: 0, padding: 0, background: "transparent", color: T.acc.text, font: "inherit", fontSize: 15, fontWeight: 700, cursor: "pointer" }}>{right}</button> : <span />}
    </div>
  );
}
// Pie fijo con el botón principal
export function Foot({ children }) {
  const T = useT();
  return (
    <div style={{ position: "fixed", left: 0, right: 0, bottom: 0, zIndex: 20 }}>
      <div style={{ maxWidth: 480, margin: "0 auto", padding: "12px 20px calc(14px + max(20px, env(safe-area-inset-bottom)))", background: T.page, borderTop: `1px solid ${T.line2}`, display: "flex", flexDirection: "column", gap: 6, boxSizing: "border-box" }}>{children}</div>
    </div>
  );
}

/* ---- Hoja desde abajo ---- */
export function Sheet({ onClose, children, label, alert, id }) {
  const T = useT();
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current, prev = document.activeElement;
    const f = el && el.querySelector("button, input, [tabindex]");
    if (f) try { f.focus({ preventScroll: true }); } catch (e) { /* noop */ }
    const key = (e) => {
      if (e.key === "Escape") { e.preventDefault(); onClose(); return; }
      if (e.key === "Tab" && el) {
        const fs = [...el.querySelectorAll("button, input, textarea, a[href]")].filter((x) => !x.disabled);
        if (!fs.length) return;
        if (e.shiftKey && document.activeElement === fs[0]) { e.preventDefault(); fs[fs.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === fs[fs.length - 1]) { e.preventDefault(); fs[0].focus(); }
      }
    };
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("keydown", key); try { prev && prev.focus && prev.focus({ preventScroll: true }); } catch (e) { /* noop */ } };
  }, []);
  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 50 }}>
      <div aria-hidden="true" onClick={onClose} style={{ position: "absolute", inset: 0, background: T.scrim }} />
      <section role={alert ? "alertdialog" : "dialog"} aria-modal="true" aria-label={label} id={id} ref={ref}
        style={{ position: "absolute", left: 0, right: 0, bottom: 0, maxWidth: 480, margin: "0 auto", maxHeight: "88vh", overflow: "auto", boxSizing: "border-box",
          padding: "10px 20px calc(20px + max(14px, env(safe-area-inset-bottom)))", borderRadius: "28px 28px 0 0", background: T.sheet, display: "flex", flexDirection: "column", gap: 14 }}>
        <span aria-hidden="true" style={{ alignSelf: "center", width: 40, height: 5, borderRadius: 3, background: T.faint, flex: "none" }} />
        {children}
      </section>
    </div>
  );
}
export const SheetTitle = ({ children, id }) => <h2 id={id} style={{ margin: 0, fontFamily: DISP, fontSize: 24, fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1.15 }}>{children}</h2>;

export function Field({ id, label, value, onChange, placeholder, big, focusRing, style, inputMode, onBlur, maxLength = 60, autoFocus, type = "text" }) {
  const T = useT();
  const [f, setF] = useState(false);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {label && <label htmlFor={id} style={{ padding: "0 4px", fontSize: 13, fontWeight: 600, color: T.muted }}>{label}</label>}
      <input id={id} type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} inputMode={inputMode} maxLength={maxLength} autoFocus={autoFocus} autoComplete="off"
        onFocus={() => setF(true)} onBlur={(e) => { setF(false); if (onBlur) onBlur(e); }}
        style={{ height: big ? 54 : 50, boxSizing: "border-box", border: `2px solid ${f || focusRing ? T.acc.c : "transparent"}`, borderRadius: 16, padding: "0 14px", background: T.surf, color: T.ink, font: "inherit", fontSize: big ? 18 : 16, fontWeight: 600, outline: "none", width: "100%", ...style }} />
    </div>
  );
}
// Selector de color (8 círculos de 30 px; el elegido con anillo de su color)
export function Swatches({ value, onChange, label = "Color del grupo", only }) {
  const { T, dark } = useApp();
  const list = only ? SWATCH.filter((s) => only.includes(s[0])) : SWATCH;
  return (
    <div role="radiogroup" aria-label={label} style={{ display: "flex", justifyContent: "space-between", padding: "12px 14px", borderRadius: 18, background: T.surf }}>
      {list.map(([n, l, d]) => {
        const c = dark ? d : l, on = n === value;
        return <button key={n} type="button" role="radio" aria-checked={on} aria-label={n} data-color={n} onClick={() => onChange(n)}
          style={{ width: 30, height: 30, padding: 0, border: 0, borderRadius: "50%", background: c, outline: on ? `2px solid ${c}` : "none", outlineOffset: 3, cursor: "pointer" }} />;
      })}
    </div>
  );
}

// Aviso abajo (con Deshacer)
export function Toast({ toast, onClose, abajo = 98 }) {
  const T = useT();
  useEffect(() => { if (!toast) return undefined; const id = setTimeout(onClose, toast.ms || 5000); return () => clearTimeout(id); }, [toast]);
  if (!toast) return null;
  return (
    <div role="status" style={{ position: "fixed", left: 0, right: 0, bottom: `calc(${abajo}px + env(safe-area-inset-bottom))`, zIndex: 60, display: "flex", justifyContent: "center", padding: "0 16px", pointerEvents: "none" }}>
      <div style={{ pointerEvents: "auto", maxWidth: 448, width: "100%", boxSizing: "border-box", display: "flex", alignItems: "center", gap: 12, minHeight: 52, padding: "6px 8px 6px 16px", borderRadius: 16, background: T.strong, color: T.onStrong, fontSize: 14.5, fontWeight: 600 }}>
        <span style={{ flex: 1 }}>{toast.text}</span>
        {toast.undo && <button type="button" id="toast-undo" onClick={() => { toast.undo(); onClose(); }} style={{ minHeight: 40, padding: "0 14px", border: 0, borderRadius: 12, background: "transparent", color: T.page === "#15161A" ? "#B84A00" : "#FFA766", font: "inherit", fontSize: 14.5, fontWeight: 800, cursor: "pointer" }}>Deshacer</button>}
      </div>
    </div>
  );
}

