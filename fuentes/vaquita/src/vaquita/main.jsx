/* ---------- Vaquita: app (rutas, datos, tema, avisos) ---------- */
import { Ctx, TOK, PAL, I, Ico, Toast, useState, useEffect, useRef, useMemo, useCallback } from "./base.jsx";
import { modelo } from "./model.js";
import { Inicio, Archivados, Amigos, Amigo, Actividad, Grupo, GrupoAjustes, Gasto, Cuenta } from "./screens.jsx";
import { Entrar, Invitacion, NuevoGrupo, Invitar, NuevoGasto, Pagar, PagoOk, Instalar } from "./forms.jsx";

const KT = "vaquita-token", KE = "vaquita-estado", KTEMA = "vaquita-tema";
const ls = {
  get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set: (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* lleno o bloqueado */ } },
};
// /vaquita/i/CODE → /vaquita/#/i/CODE
(() => { const x = location.pathname.match(/\/vaquita\/i\/([A-Za-z0-9]+)/); if (x) history.replaceState(null, "", `/vaquita/#/i/${x[1]}`); })();

const leerRuta = () => {
  const h = decodeURI(location.hash.replace(/^#\/?/, ""));
  const [path, qs] = h.split("?");
  return { path: path.replace(/\/$/, ""), q: Object.fromEntries(new URLSearchParams(qs || "")) };
};
let profundidad = 0; // cuántas pantallas abrimos dentro de la app (para que "atrás" no salga de Vaquita)
let estadoNav = null;

function useTema() {
  const [tema, setTemaS] = useState(() => ls.get(KTEMA) || "auto");
  const mq = useMemo(() => window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)"), []);
  const [sys, setSys] = useState(() => !!(mq && mq.matches));
  useEffect(() => { if (!mq) return undefined; const f = (e) => setSys(e.matches); mq.addEventListener ? mq.addEventListener("change", f) : mq.addListener(f); return () => (mq.removeEventListener ? mq.removeEventListener("change", f) : mq.removeListener(f)); }, [mq]);
  const dark = tema === "oscuro" || (tema === "auto" && sys);
  const setTema = (t) => { ls.set(KTEMA, t); setTemaS(t); };
  useEffect(() => {
    document.body.style.background = dark ? TOK.dark.page : TOK.light.page;
    document.documentElement.style.colorScheme = dark ? "dark" : "light";
    document.querySelectorAll('meta[name="theme-color"]').forEach((x) => x.setAttribute("content", dark ? TOK.dark.page : TOK.light.page));
  }, [dark]);
  return { tema, setTema, dark };
}

function App() {
  const { tema, setTema, dark } = useTema();
  const T = dark ? TOK.dark : TOK.light, PALx = dark ? PAL.dark : PAL.light;
  const [token, setTokenS] = useState(() => ls.get(KT));
  const [st, setSt] = useState(() => { if (!ls.get(KT)) return null; try { return JSON.parse(ls.get(KE) || "null"); } catch (e) { return null; } });
  const [ruta, setRuta] = useState(leerRuta);
  const [toastV, setToast] = useState(null);
  const [falla, setFalla] = useState(null); // "db" si falta la base
  const etag = useRef(null);
  const tokenRef = useRef(token); tokenRef.current = token;

  const toast = useCallback((text, o = {}) => setToast({ text, ...o, k: Date.now() }), []);
  const guardar = (estado) => { if (!estado) return; setSt(estado); ls.set(KE, JSON.stringify(estado)); etag.current = null; };
  const setToken = (t) => { ls.set(KT, t); setTokenS(t); tokenRef.current = t; };
  const salir = async (yaBorrado) => {
    if (!yaBorrado) { try { await fetch("/api/vaquita", { method: "POST", headers: { "Content-Type": "application/json", "x-vaq-token": tokenRef.current || "" }, body: JSON.stringify({ op: "cerrar" }) }); } catch (e) { /* sin red */ } }
    setToken(null); ls.set(KE, null); setSt(null); location.hash = "";
  };

  // Llamada a la API: devuelve el cuerpo o null (y muestra el error)
  const api = useCallback(async (op, args = {}, o = {}) => {
    try {
      const r = await fetch("/api/vaquita", { method: "POST", headers: { "Content-Type": "application/json", "x-vaq-token": tokenRef.current || "" }, body: JSON.stringify({ op, ...args }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) {
        if (j.code === "db") setFalla("db");
        if (j.code === "token" && tokenRef.current) { setToken(null); setSt(null); ls.set(KE, null); }
        if (!o.silencioso) toast(j.error || "Algo falló. Probá de nuevo.");
        return o.conError ? { error: j.error || "Algo falló." } : null;
      }
      if (j.estado) guardar(j.estado);
      return j;
    } catch (e) {
      if (!o.silencioso) toast("Sin conexión. Probá de nuevo.");
      return o.conError ? { error: "Sin conexión. Probá de nuevo." } : null;
    }
  }, []);

  // Estado: al abrir, cada 30 s y al volver a la app (con ETag para no bajar todo de nuevo).
  // Al volver llegan juntos "focus" y "visibilitychange": se ignora un pedido si hubo otro hace menos de 3 s.
  const ultimoRef = useRef(0);
  const refrescar = useCallback(async (forzar) => {
    if (!tokenRef.current || (!forzar && Date.now() - ultimoRef.current < 3000)) return;
    ultimoRef.current = Date.now();
    try {
      const r = await fetch("/api/vaquita", { headers: { "x-vaq-token": tokenRef.current, ...(etag.current ? { "If-None-Match": etag.current } : {}) }, cache: "no-store" });
      if (r.status === 304) return;
      const j = await r.json().catch(() => ({}));
      if (r.status === 401) { setToken(null); setSt(null); ls.set(KE, null); return; }
      if (r.status === 503 && j.code === "db") { setFalla("db"); return; }
      if (r.ok && j.estado) { setSt(j.estado); ls.set(KE, JSON.stringify(j.estado)); etag.current = r.headers.get("ETag"); setFalla(null); }
    } catch (e) { /* sin red: seguimos con lo guardado */ }
  }, []);
  useEffect(() => {
    if (!token) return undefined;
    refrescar(true);
    const id = setInterval(() => { if (document.visibilityState === "visible") refrescar(); }, 30000);
    const vis = () => { if (document.visibilityState === "visible") refrescar(); };
    document.addEventListener("visibilitychange", vis); window.addEventListener("focus", vis);
    return () => { clearInterval(id); document.removeEventListener("visibilitychange", vis); window.removeEventListener("focus", vis); };
  }, [token]);
  // Sin cuenta: avisar si falta la base
  useEffect(() => { if (!token) fetch("/api/vaquita").then((r) => r.json().then((j) => { if (r.status === 503 && j.code === "db") setFalla("db"); })).catch(() => {}); }, [token]);

  // Navegación
  useEffect(() => { const f = () => { setRuta(leerRuta()); window.scrollTo(0, 0); }; window.addEventListener("hashchange", f); return () => window.removeEventListener("hashchange", f); }, []);
  const go = useCallback((p, o = {}) => {
    estadoNav = o.estado || null;
    const h = `#/${p}`;
    if (o.replace) { history.replaceState(null, "", h); setRuta(leerRuta()); window.scrollTo(0, 0); } else { profundidad++; location.hash = h; }
  }, []);
  const back = useCallback((fb) => { if (profundidad > 0) { profundidad--; history.back(); } else go(fb, { replace: true }); }, []);
  const tab = (p) => { profundidad = 0; go(p, { replace: true }); };

  // Entrar con la clave o con un link
  const registrar = async (nombre, clave) => {
    const r = await api("registrar", { nombre, clave }, { conError: true, silencioso: true });
    if (r && r.token) { setToken(r.token); guardar(r.estado); go("", { replace: true }); }
    return r;
  };
  const unirse = async (code, nombre) => {
    const r = await api("unirse", { code, nombre }, { conError: true, silencioso: true });
    if (r && !r.error) {
      if (r.token) setToken(r.token);
      guardar(r.estado);
      const g = r.groupId && r.estado.grupos.find((x) => x.id === r.groupId);
      profundidad = 0;
      go(g ? (g.par ? `a/${g.miembros.map((x) => x.userId).find((u) => u !== r.estado.yo.id)}` : `g/${g.id}`) : "", { replace: true });
      toast(g ? (g.par ? "Listo, ya pueden dividir gastos." : `Te sumaste a ${g.nombre}.`) : `Hola, ${r.estado.yo.nombre}.`);
    }
    return r;
  };

  // Fotos de tickets (privadas): se bajan con el token y se muestran como objectURL
  const fotos = useRef({});
  const ticketUrl = useCallback(async (key) => {
    if (fotos.current[key]) return fotos.current[key];
    const r = await fetch(`/api/vaquita?ticket=${encodeURIComponent(key)}`, { headers: { "x-vaq-token": tokenRef.current || "" } });
    if (!r.ok) return null;
    const u = URL.createObjectURL(await r.blob()); fotos.current[key] = u; return u;
  }, []);

  // Avisos (Web Push)
  const [permiso, setPermiso] = useState(() => (typeof Notification !== "undefined" ? Notification.permission : "no"));
  const soporta = "serviceWorker" in navigator && "PushManager" in window && typeof Notification !== "undefined";
  useEffect(() => { if ("serviceWorker" in navigator) navigator.serviceWorker.register("/vaquita/sw.js", { scope: "/vaquita/" }).catch(() => {}); }, []);
  const suscribir = async () => {
    if (!soporta || !st || !st.vapid) return false;
    const p = await Notification.requestPermission(); setPermiso(p);
    if (p !== "granted") return false;
    const reg = await navigator.serviceWorker.register("/vaquita/sw.js", { scope: "/vaquita/" });
    await navigator.serviceWorker.ready;
    const b = atob(st.vapid.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (st.vapid.length % 4)) % 4));
    const key = Uint8Array.from(b, (c) => c.charCodeAt(0));
    let sub = await reg.pushManager.getSubscription();
    if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
    const r = await api("push", { sub: sub.toJSON() });
    return !!r;
  };
  const setAviso = async (k, v) => {
    if (v) { try { const ok = await suscribir(); if (!ok && soporta && Notification.permission === "denied") toast("Los avisos están bloqueados en este navegador."); } catch (e) { toast("No se pudieron activar los avisos."); } }
    await api("yo", { avisos: { [k]: v } });
  };
  const standalone = navigator.standalone === true || !!(window.matchMedia && window.matchMedia("(display-mode: standalone)").matches);
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const pushInfo = !soporta ? (ios && !standalone ? "En iPhone, los avisos funcionan si agregás Vaquita a la pantalla de inicio (Compartir → Agregar a inicio)." : "Este navegador no puede mostrar avisos.")
    : permiso === "denied" ? "Bloqueaste los avisos para Vaquita. Se activan desde los ajustes del navegador." : "Te llegan como notificación a este dispositivo.";

  const m = useMemo(() => modelo(st), [st]);
  const marcarLeido = (hasta) => { setSt((s) => (s && hasta > s.leido ? { ...s, leido: hasta } : s)); api("leer", { hasta }, { silencioso: true }); };
  const ctx = { ios, standalone, T, PALx, dark, st, m, api, marcarLeido, go, back, toast, tema, setTema, salir, registrar, unirse, ticketUrl, setAviso, pushInfo };

  // Qué pantalla mostrar
  const { path, q } = ruta;
  const seg = path.split("/");
  let pantalla, tabs = false, foot = false, activa = null;
  if (falla === "db") pantalla = <FaltaBase />;
  else if (seg[0] === "i" && seg[1]) pantalla = <Invitacion code={seg[1]} />;
  else if (!token || !st || !m) pantalla = token && !st ? <p style={{ margin: "60px 0", textAlign: "center", color: T.muted }}>Cargando…</p> : <Entrar />;
  else {
    const R = {
      "": () => { tabs = true; activa = ""; return <Inicio />; },
      amigos: () => { tabs = true; activa = "amigos"; return <Amigos />; },
      actividad: () => { tabs = true; activa = "actividad"; return <Actividad />; },
      cuenta: () => { tabs = true; activa = "cuenta"; return <Cuenta />; },
      archivados: () => <Archivados />,
      "nuevo-grupo": () => { foot = true; return <NuevoGrupo />; },
      "nuevo-gasto": () => { foot = true; return <NuevoGasto key={`${q.g || ""}${q.a || ""}`} gid={q.g} amigo={q.a} />; },
      instalar: () => { foot = true; return <Instalar />; },
      "invitar-amigo": () => { foot = true; return <Invitar tipo="amigo" />; },
      dispositivo: () => { foot = true; return <Invitar tipo="dispositivo" code={q.code} para={q.para} />; },
      pagar: () => { foot = true; return <Pagar key={path + JSON.stringify(q)} u={q.u} de={q.de} gid={q.g} montoSug={q.monto} />; },
      "pago-ok": () => { foot = true; return <PagoOk e={estadoNav} />; },
      g: () => {
        if (seg[2] === "ajustes") return <GrupoAjustes key={seg[1]} gid={seg[1]} />;
        if (seg[2] === "invitar") { foot = true; return <Invitar key={seg[1]} tipo="grupo" gid={seg[1]} nuevo={q.nuevo} />; }
        tabs = true; activa = ""; return <Grupo gid={seg[1]} tab={seg[2] === "saldos" ? "saldos" : "gastos"} />;
      },
      a: () => { tabs = true; activa = "amigos"; return <Amigo uid={seg[1]} />; },
      x: () => { if (seg[2] === "editar") { foot = true; return <NuevoGasto key={seg[1]} editar={seg[1]} />; } return <Gasto key={seg[1]} xid={seg[1]} />; },
    };
    pantalla = (R[seg[0]] || R[""])();
  }
  const sinLeer = m ? m.sinLeer.length : 0;
  const nuevoGasto = () => {
    if (!m.visibles.length && !m.amigos.length) { toast("Primero creá un grupo o agregá un amigo."); return; }
    const g = seg[0] === "g" && m.gById[seg[1]] ? `?g=${seg[1]}` : seg[0] === "a" && seg[1] ? `?a=${seg[1]}` : "";
    go(`nuevo-gasto${g}`);
  };
  return (
    <Ctx.Provider value={ctx}>
      <main style={{ maxWidth: 480, margin: "0 auto", minHeight: "100vh", boxSizing: "border-box", padding: `calc(env(safe-area-inset-top) + 62px) 20px ${tabs ? 112 : foot ? 120 : 48}px`, display: "flex", flexDirection: "column", gap: foot ? 18 : 16, background: T.page, color: T.ink }}>
        {pantalla}
      </main>
      {tabs && <TabBar activa={activa} onTab={tab} onMas={nuevoGasto} sinLeer={sinLeer} />}
      <Toast toast={toastV} onClose={() => setToast(null)} abajo={tabs ? 98 : foot ? 150 : 24} />
    </Ctx.Provider>
  );
}

// Barra de abajo: Inicio · Amigos · + · Actividad · Cuenta
function TabBar({ activa, onTab, onMas, sinLeer }) {
  const { T } = React.useContext(Ctx);
  const items = [["", "Inicio", I.home], ["amigos", "Amigos", I.users], null, ["actividad", "Actividad", I.bell], ["cuenta", "Cuenta", I.user]];
  return (
    <nav aria-label="Secciones" style={{ position: "fixed", left: 0, right: 0, bottom: 0, zIndex: 20, background: T.tab, borderTop: `1px solid ${T.tabLine}`, backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)" }}>
      <div style={{ maxWidth: 480, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 4, padding: "8px 12px calc(8px + max(18px, env(safe-area-inset-bottom)))", boxSizing: "border-box" }}>
        {items.map((it) => {
          if (!it) return (
            <button key="mas" type="button" id="tab-nuevo" aria-label="Agregar gasto" onClick={onMas} style={{ justifySelf: "center", alignSelf: "center", width: 52, height: 52, border: 0, borderRadius: "50%", background: T.acc.btn, color: T.acc.onBtn, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
              <Ico d={I.plus} size={24} sw={2.6} />
            </button>
          );
          const [k, l, d] = it, on = activa === k;
          return (
            <button key={k} type="button" data-tab={k || "inicio"} aria-current={on ? "page" : undefined} onClick={() => onTab(k)} style={{ position: "relative", minHeight: 52, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 3, border: 0, borderRadius: 16, background: on ? T.strong : "transparent", color: on ? T.onStrong : T.ink2, font: "inherit", fontSize: 11, fontWeight: on ? 700 : 500, cursor: "pointer" }}>
              <Ico d={d} size={22} sw={on ? 2.3 : 2} />{l}
              {k === "actividad" && sinLeer > 0 && <span aria-label={`${sinLeer} sin leer`} style={{ position: "absolute", top: 6, left: "calc(50% + 6px)", minWidth: 16, height: 16, padding: "0 4px", boxSizing: "border-box", borderRadius: 8, background: T.acc.btn, color: T.acc.onBtn, fontSize: 10, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>{sinLeer > 9 ? "9+" : sinLeer}</span>}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

function FaltaBase() {
  const { T } = React.useContext(Ctx);
  return (
    <section style={{ marginTop: 40, padding: 22, borderRadius: 24, background: T.surf, display: "flex", flexDirection: "column", gap: 10 }}>
      <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800 }}>Falta conectar la base de datos</h1>
      <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5, color: T.ink2 }}>En Vercel: proyecto → Storage → Create Database → Neon (gratis) → Connect. Después hacé Redeploy y volvé a abrir esta página.</p>
    </section>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
