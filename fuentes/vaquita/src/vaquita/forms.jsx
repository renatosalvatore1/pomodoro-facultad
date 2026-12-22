/* ---------- Vaquita: entrada, invitaciones y formularios ---------- */
import qrcode from "qrcode-generator";
import * as V from "../../cloud-src/lib/vaquita-core.js";
import {
  useState, useEffect, useRef, useMemo, useApp, I, TIPO_ICON, CAT_ICON, DISP, Ico, Pie, Avatar, Tile, GrupoTile, H2, Card, Row, Section, Seg, Btn, Note,
  ModalHead, PushHead, Foot, Sheet, SheetTitle, Field, Swatches, plata, diaCorto, hoyIso, lista, cap, PAL, TOK,
} from "./base.jsx";

const linkDe = (code) => `${location.origin}/vaquita/i/${code}`;
const sinPeso = (c) => plata(c).replace(/^\$\s/, "");
async function copiar(txt) {
  try { await navigator.clipboard.writeText(txt); return true; } catch (e) {
    const t = document.createElement("textarea"); t.value = txt; t.style.position = "fixed"; t.style.opacity = "0"; document.body.appendChild(t); t.select();
    let ok = false; try { ok = document.execCommand("copy"); } catch (x) { /* noop */ } t.remove(); return ok;
  }
}

/* Logo: torta naranja */
export function Marca({ size = 72 }) {
  const { T } = useApp();
  return <span aria-hidden="true" style={{ width: size, height: size, borderRadius: Math.round(size * 0.3), background: T.acc.btn, color: T.acc.onBtn, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}><Pie size={Math.round(size * 0.44)} /></span>;
}
// Avatar a partir de nombre y color (para gente que todavía no está en el estado)
function AvSuelto({ nombre, color, size = 30, ring }) {
  const { PALx } = useApp();
  const [bg, fg] = PALx[color] || PALx.gris;
  return <span aria-hidden="true" style={{ flex: "none", width: size, height: size, borderRadius: "50%", background: bg, color: fg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: Math.round(size * 0.4), fontWeight: 800, boxSizing: "border-box", ...(ring ? { border: `2px solid ${ring}` } : {}) }}>{(nombre || "?").charAt(0).toUpperCase()}</span>;
}

/* ---- 1 · Entrar (sin cuenta: hace falta un link; la primera cuenta se crea con la clave del proyecto) ---- */
// Saca el código de un link de Vaquita (o acepta el código solo)
export const codigoDe = (txt) => { const s = (txt || "").trim(); const x = s.match(/\/i\/([A-Za-z0-9]{6,32})/) || s.match(/^([A-Za-z0-9]{6,32})$/); return x ? x[1] : null; };

/* Pegar un link (de acceso o de invitación) para entrar sin abrirlo desde Safari */
function PegarLink() {
  const { T, go, toast } = useApp();
  const [txt, setTxt] = useState("");
  const code = codigoDe(txt);
  const pegar = async () => {
    try { const t = await navigator.clipboard.readText(); if (codigoDe(t)) { setTxt(t.trim()); go(`i/${codigoDe(t)}`); return; } toast("Lo que copiaste no es un link de Vaquita."); }
    catch (e) { toast("Mantené apretado el campo de abajo y elegí Pegar."); }
  };
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (code) go(`i/${code}`); }} style={{ display: "flex", flexDirection: "column", gap: 10, margin: 0 }}>
      <Btn id="pegar-link" icon={I.link} onClick={pegar}>Pegar link</Btn>
      <Field id="link-pegado" label="O pegalo acá" value={txt} onChange={setTxt} placeholder="pomodoro-facultad.vercel.app/vaquita/i/…" maxLength={200} style={{ background: T.page }} />
      {txt && <Btn type="submit" kind="soft" id="link-entrar" disabled={!code}>{code ? "Entrar" : "Ese link no parece de Vaquita"}</Btn>}
    </form>
  );
}

export function Entrar() {
  const { T, PALx, registrar, standalone } = useApp();
  const [pegar, setPegar] = useState(false);
  const [abrir, setAbrir] = useState(false);
  const [nombre, setNombre] = useState("");
  const [clave, setClave] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const enviar = async (e) => {
    e.preventDefault(); setErr(""); setBusy(true);
    const r = await registrar(nombre, clave); setBusy(false);
    if (r && r.error) setErr(r.error);
  };
  const ej = [["T", "turquesa"], ["N", null], ["F", "azul"], ["M", "gris"], ["J", "amarillo"]];
  return (
    <>
      <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 10 }}>
        <Marca />
        <h1 style={{ margin: "8px 0 0", fontFamily: DISP, fontSize: 44, fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1 }}>Vaquita</h1>
        <p style={{ margin: 0, fontSize: 17, lineHeight: 1.45, color: T.ink2 }}>Dividí gastos con tus amigos sin hacer cuentas.</p>
      </div>
      {standalone && (
        <section aria-labelledby="con-t" style={{ padding: "18px 18px 20px", borderRadius: 24, background: T.surf, display: "flex", flexDirection: "column", gap: 12 }}>
          <h2 id="con-t" style={{ margin: 0, fontFamily: DISP, fontSize: 22, fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1.15 }}>Conectá la app con tu cuenta</h2>
          <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.5, color: T.ink2 }}>El iPhone guarda la app del inicio aparte de Safari, así que la primera vez hay que conectarla:</p>
          <ol style={{ margin: 0, paddingLeft: 20, display: "flex", flexDirection: "column", gap: 6, fontSize: 14.5, lineHeight: 1.45 }}>
            <li>Abrí Vaquita en <b>Safari</b>, andá a <b>Cuenta</b> y tocá <b>Agregar a la pantalla de inicio</b> (o <b>Usar en otro dispositivo</b>). Copiá el link.</li>
            <li>Volvé acá y tocá <b>Pegar link</b>.</li>
          </ol>
          <Note>¿Todavía no te sumaste a ningún grupo? Pegá el link de invitación que te mandaron.</Note>
          <PegarLink />
        </section>
      )}
      {!standalone && <div aria-hidden="true" style={{ padding: 18, borderRadius: 24, background: T.surf, display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <Tile d={I.flame} color="naranja" size={42} r={13} />
          <span style={{ display: "flex", flexDirection: "column", gap: 2 }}><span style={{ fontSize: 15, fontWeight: 700 }}>Asado del sábado</span><span style={{ fontSize: 12.5, color: T.muted }}>Pagó Tomi · $ 50.000 entre 5</span></span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 6 }}>
          {ej.map(([l, c]) => { const [bg, fg] = c ? PALx[c] : [T.strong, T.onStrong]; return (
            <span key={l} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, padding: "10px 0", borderRadius: 14, background: T.surf2 }}>
              <span style={{ width: 28, height: 28, borderRadius: "50%", background: bg, color: fg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 800 }}>{l}</span>
              <span style={{ fontSize: 12, fontWeight: 700, whiteSpace: "nowrap" }}>$ 10.000</span>
            </span>); })}
        </div>
      </div>}
      {!standalone && <div style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: "16px", borderRadius: 20, background: T.acc.tint }}>
        <span aria-hidden="true" style={{ flex: "none", color: T.acc.text, marginTop: 1 }}><Ico d={I.link} size={20} sw={2.2} /></span>
        <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.45, color: T.ink }}><b>Para entrar, abrí el link que te mandó un amigo.</b> Vaquita no usa mail ni contraseña: el link te suma directo a su grupo.</p>
      </div>}
      {!standalone && (pegar ? <PegarLink /> : <button type="button" id="abrir-pegar" onClick={() => setPegar(true)} style={{ alignSelf: "center", border: 0, background: "transparent", color: T.acc.text, font: "inherit", fontSize: 14, fontWeight: 700, padding: 8, cursor: "pointer" }}>Tengo un link copiado</button>)}
      {!abrir ? (
        <button type="button" id="crear-principal" onClick={() => setAbrir(true)} style={{ alignSelf: "center", border: 0, background: "transparent", color: T.muted, font: "inherit", fontSize: 13.5, fontWeight: 600, padding: 8, cursor: "pointer" }}>¿Sos quien instaló la app? Creá tu cuenta</button>
      ) : (
        <form onSubmit={enviar} style={{ display: "flex", flexDirection: "column", gap: 12, margin: 0 }}>
          <Field id="r-nombre" label="Tu nombre" value={nombre} onChange={setNombre} maxLength={40} autoFocus />
          <Field id="r-clave" label="Clave del proyecto (la de Vercel)" value={clave} onChange={setClave} type="password" maxLength={200} />
          {err && <p role="alert" style={{ margin: 0, padding: "0 4px", fontSize: 13.5, fontWeight: 600, color: T.neg.fg }}>{err}</p>}
          <Btn type="submit" id="r-crear" disabled={!nombre.trim() || !clave.trim() || busy}>{busy ? "Creando…" : "Crear mi cuenta"}</Btn>
          <Note style={{ textAlign: "center" }}>Se hace una sola vez. Después invitás a tus amigos con links.</Note>
        </form>
      )}
    </>
  );
}

/* ---- 3 · Invitación (grupo, amigo u otro dispositivo) ---- */
export function Invitacion({ code }) {
  const { T, st, unirse, go } = useApp();
  const [info, setInfo] = useState(null);
  const [nombre, setNombre] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let ok = true;
    fetch(`/api/vaquita?invite=${encodeURIComponent(code)}`).then((r) => r.json()).then((j) => { if (ok) setInfo(j); }).catch(() => { if (ok) setInfo({ estado: "red" }); });
    return () => { ok = false; };
  }, [code]);
  if (!info) return <p style={{ margin: "40px 0", textAlign: "center", color: T.muted }}>Abriendo el link…</p>;
  const de = info.de || "tu amigo";
  const yaEsta = st && info.grupo && st.grupos.some((g) => g.id === info.grupo.id);
  const entrar = async (e) => {
    e && e.preventDefault(); setErr(""); setBusy(true);
    const r = await unirse(code, nombre); setBusy(false);
    if (r && r.error) setErr(r.error);
  };
  const fallo = { vencido: ["Este link venció", `Los links duran 7 días. Pedile a ${de} uno nuevo.`], usado: ["Este link ya se usó", "Sirve una sola vez. Generá otro desde el dispositivo donde tenés Vaquita abierta."],
    archivado: ["Ese grupo está archivado", `Ya no se puede sumar gente. Si querés entrar igual, pedile a ${de} que lo desarchive.`], "no-existe": ["Ese link no existe", "Revisá que esté completo, o pedí uno nuevo."], red: ["No pudimos abrir el link", "Revisá tu conexión y probá de nuevo."] }[info.estado];
  if (info.estado === "vencido" && info.tipo === "login") fallo[1] = "Sirve 24 horas. Generá otro desde el dispositivo donde tenés Vaquita abierta.";
  const pedirNombre = !st && info.tipo !== "login";
  const boton = info.tipo === "login" ? `Entrar como ${info.nombre}` : info.tipo === "amigo" ? "Aceptar" : "Sumarme al grupo";
  const sobre = info.tipo === "grupo"
    ? (st ? "Vas a ver los gastos del grupo y cuánto te toca de cada uno." : "Poné tu nombre para sumarte. Vas a ver los gastos del grupo y cuánto te toca de cada uno.")
    : info.tipo === "amigo" ? `Van a poder dividir gastos sueltos, sin armar un grupo.${st ? "" : " Poné tu nombre para empezar."}`
      : `Este link abre la cuenta de ${info.nombre} en este dispositivo. Sirve una sola vez.${st && st.yo.id ? " Vas a salir de la cuenta que tenés abierta acá." : ""}`;
  return (
    <>
      <div style={{ marginTop: 0 }}><Marca size={44} /></div>
      {fallo ? (
        <>
          <section role="alert" style={{ padding: "22px 20px", borderRadius: 24, background: T.surf, display: "flex", flexDirection: "column", gap: 10 }}>
            <span aria-hidden="true" style={{ width: 52, height: 52, borderRadius: 16, background: T.neg.bg, color: T.neg.fg, display: "flex", alignItems: "center", justifyContent: "center" }}><Ico d={I.link} size={24} sw={2.2} /></span>
            <h1 style={{ margin: 0, fontFamily: DISP, fontSize: 28, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.1 }}>{fallo[0]}</h1>
            <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5, color: T.ink2 }}>{fallo[1]}</p>
          </section>
          <Btn kind="outline" onClick={() => go("", { replace: true })}>{st ? "Ir a Vaquita" : "Volver"}</Btn>
        </>
      ) : (
        <form onSubmit={entrar} style={{ display: "flex", flexDirection: "column", gap: 16, margin: 0 }}>
          <p style={{ margin: "6px 0 0", fontSize: 16, color: T.ink2 }}>{info.tipo === "login" ? "Link para entrar a tu cuenta" : <><b style={{ color: T.ink }}>{de}</b> {info.tipo === "grupo" ? "te invitó a" : "quiere dividir gastos con vos"}</>}</p>
          <section aria-label="Invitación" style={{ padding: 22, borderRadius: 24, background: T.surf, display: "flex", flexDirection: "column", gap: 14 }}>
            {info.tipo === "grupo" ? (
              <>
                <GrupoTile g={info.grupo} size={64} r={20} icon={30} />
                <h1 style={{ margin: 0, fontFamily: DISP, fontSize: 34, fontWeight: 800, letterSpacing: "-0.035em", lineHeight: 1.05 }}>{info.grupo.nombre}</h1>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ display: "flex" }}>{info.grupo.miembros.slice(0, 5).map((u) => <span key={u.id} style={{ marginRight: -6 }}><AvSuelto nombre={u.nombre} color={u.color} ring={T.surf} /></span>)}</span>
                  <span style={{ marginLeft: 6, fontSize: 13.5, color: T.ink2 }}>{lista(info.grupo.miembros.map((u) => u.nombre))} · {info.grupo.gastos === 1 ? "1 gasto" : `${info.grupo.gastos} gastos`}</span>
                </div>
              </>
            ) : (
              <>
                <span aria-hidden="true" style={{ width: 64, height: 64, borderRadius: 20, background: T.acc.tint, color: T.acc.text, display: "flex", alignItems: "center", justifyContent: "center" }}><Ico d={info.tipo === "login" ? I.phone : I.users} size={30} sw={2.1} /></span>
                <h1 style={{ margin: 0, fontFamily: DISP, fontSize: 32, fontWeight: 800, letterSpacing: "-0.035em", lineHeight: 1.08 }}>{info.tipo === "login" ? `Hola, ${info.nombre}` : `${de} y vos`}</h1>
              </>
            )}
          </section>
          <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5, color: T.ink2 }}>{sobre}</p>
          {pedirNombre && <Field id="inv-nombre" label="Tu nombre" value={nombre} onChange={setNombre} maxLength={40} placeholder="Como te conocen tus amigos" />}
          {err && <p role="alert" style={{ margin: 0, padding: "0 4px", fontSize: 13.5, fontWeight: 600, color: T.neg.fg }}>{err}</p>}
          {yaEsta ? <Btn id="inv-ir" onClick={() => go(`g/${info.grupo.id}`, { replace: true })}>Ya estás: ir al grupo</Btn>
            : <Btn type="submit" id="inv-ok" disabled={busy || (pedirNombre && !nombre.trim())}>{busy ? "Entrando…" : boton}</Btn>}
          {info.tipo !== "login" && <Note style={{ textAlign: "center" }}>¿No conocés a {de}? Ignorá este link.</Note>}
        </form>
      )}
    </>
  );
}

/* ---- 5 · Nuevo grupo ---- */
export function NuevoGrupo() {
  const { T, m, api, go, back } = useApp();
  const [nombre, setNombre] = useState("");
  const [tipo, setTipo] = useState("viaje");
  const [color, setColor] = useState("turquesa");
  const [sel, setSel] = useState([]);
  const [busy, setBusy] = useState(false);
  const tipos = [["viaje", "Viaje"], ["casa", "Casa"], ["pareja", "Pareja"], ["salidas", "Salidas"], ["otro", "Otro"]];
  const crear = async () => {
    setBusy(true);
    let moneda = "ARS"; try { moneda = localStorage.getItem("vaquita-moneda") || "ARS"; } catch (e) { /* noop */ }
    const r = await api("grupoNuevo", { nombre, tipo, color, miembros: sel, moneda });
    setBusy(false);
    if (r) go(`g/${r.groupId}/invitar?nuevo=1`, { replace: true });
  };
  return (
    <>
      <ModalHead title="Nuevo grupo" onLeft={() => back("")} />
      <Field id="ng-nombre" label="Nombre" value={nombre} onChange={setNombre} big placeholder="Bariloche 2026" autoFocus style={{ fontWeight: 700 }} />
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <span id="ng-tipo" style={{ padding: "0 4px", fontSize: 13, fontWeight: 600, color: T.muted }}>Para qué es</span>
        <div role="radiogroup" aria-labelledby="ng-tipo" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {tipos.map(([v, l]) => { const on = v === tipo; return (
            <button key={v} type="button" role="radio" aria-checked={on} data-v={v} onClick={() => setTipo(v)} style={{ minHeight: 40, display: "flex", alignItems: "center", gap: 7, padding: "0 15px", border: 0, borderRadius: 20, background: on ? T.acc.tint : T.surf, color: on ? T.acc.text : T.ink, font: "inherit", fontSize: 14.5, fontWeight: on ? 700 : 500, cursor: "pointer" }}>
              <Ico d={TIPO_ICON[v]} size={15} sw={2.2} />{l}
            </button>); })}
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <span style={{ padding: "0 4px", fontSize: 13, fontWeight: 600, color: T.muted }}>Color</span>
        <Swatches value={color} onChange={setColor} />
      </div>
      {m.amigos.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <span id="ng-con" style={{ padding: "0 4px", fontSize: 13, fontWeight: 600, color: T.muted }}>Con quién · amigos que ya usan Vaquita</span>
          <div role="group" aria-labelledby="ng-con" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", rowGap: 12, padding: "12px 8px", borderRadius: 18, background: T.surf }}>
            {m.amigos.map((a) => { const on = sel.includes(a.id); return (
              <button key={a.id} type="button" aria-pressed={on} data-u={a.id} onClick={() => setSel(on ? sel.filter((x) => x !== a.id) : [...sel, a.id])} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, border: 0, background: "transparent", color: T.ink, font: "inherit", cursor: "pointer", padding: 0, minWidth: 0 }}>
                <span style={{ position: "relative", padding: 3, borderRadius: "50%", border: `2px solid ${on ? T.acc.c : "transparent"}` }}>
                  <Avatar uid={a.id} size={52} />
                  {on && <span aria-hidden="true" style={{ position: "absolute", right: -2, bottom: -2, width: 22, height: 22, borderRadius: "50%", background: T.acc.btn, color: T.acc.onBtn, border: `2px solid ${T.surf}`, display: "flex", alignItems: "center", justifyContent: "center" }}><Ico d={I.check} size={12} sw={3} /></span>}
                </span>
                <span style={{ fontSize: 13, fontWeight: on ? 700 : 500, color: on ? T.ink : T.ink2, maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{a.nombre.split(" ")[0]}</span>
              </button>); })}
          </div>
          <Note>¿Falta alguien? En el paso siguiente lo invitás con un link.</Note>
        </div>
      )}
      {!m.amigos.length && <Note>En el paso siguiente invitás a tus amigos con un link o un QR.</Note>}
      <Foot><Btn id="ng-crear" onClick={crear} disabled={!nombre.trim() || busy}>{busy ? "Creando…" : "Crear grupo"}</Btn></Foot>
    </>
  );
}

/* ---- 6 · Invitar (a un grupo, a un amigo o a otro dispositivo) ---- */
function QR({ text, size = 196 }) {
  const { T } = useApp();
  const q = useMemo(() => { const x = qrcode(0, "M"); x.addData(text); x.make(); return x; }, [text]);
  const n = q.getModuleCount(), parts = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) parts.push(`M${c} ${r}h1v1h-1z`);
  return (
    <div style={{ position: "relative", width: size, height: size, padding: 10, borderRadius: 16, background: "#FFFFFF" }}>
      <svg role="img" aria-label="Código QR del link" width={size} height={size} viewBox={`0 0 ${n} ${n}`} shapeRendering="crispEdges"><path d={parts.join("")} fill="#18181B" /></svg>
      <span aria-hidden="true" style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)", width: 40, height: 40, borderRadius: 11, background: TOK.light.acc.btn, color: "#FFF", display: "flex", alignItems: "center", justifyContent: "center", border: "3px solid #FFFFFF" }}><Pie size={20} /></span>
    </div>
  );
}
export function Invitar({ gid, tipo, code: codeDado, para, nuevo }) {
  const { T, m, api, go, back, toast } = useApp();
  const g = gid ? m.gById[gid] : null;
  const [code, setCode] = useState(codeDado || null);
  const [copiado, setCopiado] = useState(false);
  useEffect(() => { if (!codeDado) api(tipo === "grupo" ? "invitar" : "invitar", gid ? { groupId: gid } : {}).then((r) => r && setCode(r.code)); }, [gid, codeDado]);
  const link = code ? linkDe(code) : "";
  const disp = tipo === "dispositivo";
  const titulo = disp ? (para ? `Link para ${m.nombreReal(para)}` : "Usar en otro dispositivo") : g ? `Invitar a ${g.nombre}` : "Agregar un amigo";
  const volver = () => (g && nuevo ? go(`g/${gid}`, { replace: true }) : g ? back(`g/${gid}`) : disp && para ? back(`a/${para}`) : back(disp ? "cuenta" : "amigos"));
  const cp = async () => { if (await copiar(link)) { setCopiado(true); setTimeout(() => setCopiado(false), 1800); } };
  const compartir = async () => {
    const text = disp ? "Abrí este link para entrar a Vaquita:" : g ? `Sumate a “${g.nombre}” en Vaquita para dividir los gastos:` : "Sumate a Vaquita para dividir gastos conmigo:";
    if (navigator.share) { try { await navigator.share({ title: "Vaquita", text, url: link }); } catch (e) { /* cancelado */ } } else { await cp(); toast("Link copiado."); }
  };
  const renovar = async () => { const r = await api("invitar", { groupId: gid, renovar: true }); if (r) { setCode(r.code); toast("Listo: el link anterior ya no sirve."); } };
  const ayuda = disp ? "Lo que hace este QR" : "";
  const nota = disp
    ? (para ? `Mandáselo solo a ${m.nombreReal(para)}: entra a su cuenta. Sirve una vez y vence en 24 horas.` : "Abrilo o escanealo en el otro celular. Entra a tu cuenta, así que no lo compartas. Sirve una vez y vence en 24 horas.")
    : g ? "Cualquiera con el link puede entrar al grupo. Vence en 7 días; podés generar uno nuevo acá abajo."
      : "Cuando lo abra, quedan conectados y pueden dividir gastos sin armar un grupo. Vence en 7 días.";
  const sub = (mb) => mb.userId === m.yo ? (mb.via === "creo" ? "Creaste el grupo" : "Te sumaste con el link")
    : mb.via === "creo" ? "Creó el grupo" : mb.via === "link" ? "Se sumó con el link" : mb.invitadoPor === m.yo ? "Lo agregaste vos" : `Lo agregó ${m.nombreReal(mb.invitadoPor)}`;
  return (
    <>
      <ModalHead left={nuevo || disp ? "" : "Atrás"} chev title={titulo} onLeft={volver} />
      <section aria-label={ayuda || "Link de invitación"} style={{ padding: "22px 20px 20px", borderRadius: 26, background: T.surf, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
        {code ? <QR text={link} /> : <div style={{ width: 216, height: 216, borderRadius: 16, background: T.surf2 }} />}
        <p style={{ margin: 0, fontSize: 14, lineHeight: 1.45, color: T.ink2, textAlign: "center" }}>{disp ? "Escanealo con la cámara del otro celular, o mandá el link." : "Que lo escaneen con la cámara, o mandales el link."}</p>
        <div style={{ width: "100%", display: "flex", alignItems: "center", gap: 8, minHeight: 48, padding: "0 6px 0 14px", borderRadius: 16, background: T.surf2, boxSizing: "border-box" }}>
          <span id="inv-link" style={{ flex: 1, minWidth: 0, fontSize: 14.5, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{link.replace(/^https?:\/\//, "")}</span>
          <button type="button" id="inv-copiar" onClick={cp} disabled={!code} style={{ flex: "none", minHeight: 36, padding: "0 12px", border: 0, borderRadius: 11, background: T.surf, color: T.ink, font: "inherit", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>{copiado ? "Copiado" : "Copiar"}</button>
        </div>
        <Btn id="inv-compartir" icon={I.share} onClick={compartir} disabled={!code} style={{ width: "100%", minHeight: 50 }}>Compartir link</Btn>
      </section>
      {g && (
        <Section title="Ya están en el grupo">
          {g.miembros.filter((mb) => !mb.salio).map((mb, i, a) => <Row key={mb.userId} h={56} ic={<Avatar uid={mb.userId} size={34} />} title={m.nombre(mb.userId)} sub={sub(mb)} last={i === a.length - 1} />)}
        </Section>
      )}
      <Note>{nota}</Note>
      {g && <button type="button" id="inv-renovar" onClick={renovar} style={{ alignSelf: "center", border: 0, background: "transparent", color: T.acc.text, font: "inherit", fontSize: 13.5, fontWeight: 700, padding: 6, cursor: "pointer", marginTop: -8 }}>Generar un link nuevo</button>}
      <Foot><Btn id="inv-listo" onClick={volver}>Listo</Btn></Foot>
    </>
  );
}

/* ---- Moneda de carga: pagar en reales o dólares aunque el grupo esté en pesos ---- */
// "220" · "1.200" (miles) · "1,08" · "1.08" → número
export function leerCot(t) {
  let x = String(t || "").trim().replace(/\s/g, "");
  if (!x) return 0;
  if (x.includes(",")) x = x.replace(/\./g, "").replace(",", ".");
  else if (/^[1-9]\d{0,2}(\.\d{3})+$/.test(x)) x = x.replace(/\./g, "");
  const v = parseFloat(x);
  return isFinite(v) && v > 0 ? v : 0;
}
const claveCot = (de, a) => `vaquita-cot-${de}-${a}`;
const cotGuardada = (de, a) => { try { return localStorage.getItem(claveCot(de, a)) || ""; } catch (e) { return ""; } };
const guardarCot = (de, a, v) => { try { localStorage.setItem(claveCot(de, a), v); } catch (e) { /* noop */ } };
const cotDe = V.numCot;
// Símbolo grande tocable + hoja para elegir moneda
function SimboloMoneda({ moneda, base, onElegir, gris }) {
  const { T } = useApp();
  const [hoja, setHoja] = useState(false);
  const ops = [base, ...V.MONEDAS.filter((c) => c !== base)];
  return (
    <>
      <button type="button" id="moneda-carga" aria-label={`Moneda: ${V.NOMBRE_MONEDA[moneda]}. Cambiar`} onClick={() => setHoja(true)}
        style={{ display: "inline-flex", alignItems: "baseline", gap: 2, padding: 0, border: 0, background: "transparent", color: gris ? T.faint : T.ink, fontFamily: DISP, fontSize: 52, fontWeight: 800, letterSpacing: "-0.04em", cursor: "pointer" }}>
        {V.simbolo(moneda)}<Ico d={I.down} size={18} sw={2.6} color={T.muted} style={{ alignSelf: "center", marginRight: 6 }} />
      </button>
      {hoja && (
        <Sheet onClose={() => setHoja(false)} label="Moneda">
          <SheetTitle>¿En qué moneda?</SheetTitle>
          <div role="radiogroup" aria-label="Moneda">
            {ops.map((c, i) => (
              <button key={c} type="button" role="radio" aria-checked={moneda === c} data-moneda={c} onClick={() => { onElegir(c); setHoja(false); }}
                style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, minHeight: 56, border: 0, borderBottom: i < ops.length - 1 ? `1px solid ${T.line}` : 0, background: "transparent", color: T.ink, font: "inherit", fontSize: 16, fontWeight: moneda === c ? 700 : 500, textAlign: "left", cursor: "pointer" }}>
                <span style={{ width: 48, fontWeight: 700 }}>{V.simbolo(c)}</span><span style={{ flex: 1 }}>{V.NOMBRE_MONEDA[c]}{c === base ? " · la del grupo" : ""}</span>
                <span aria-hidden="true" style={{ width: 24, height: 24, boxSizing: "border-box", borderRadius: "50%", border: moneda === c ? `7px solid ${T.acc.btn}` : `2px solid ${T.faint}`, background: moneda === c ? T.sheet : "transparent" }} />
              </button>
            ))}
          </div>
          <Note>Si elegís otra moneda, ponés la cotización y los saldos se siguen viendo en {V.NOMBRE_MONEDA[base].toLowerCase()}.</Note>
        </Sheet>
      )}
    </>
  );
}
// Fila de cotización: "1 R$ = $ [220]" y cuánto da en la moneda del grupo
function FilaCot({ moneda, base, valor, onChange, monto }) {
  const { T } = useApp();
  const cot = leerCot(valor);
  return (
    <div id="fila-cot" style={{ display: "flex", flexDirection: "column", gap: 6, padding: "12px 14px", borderRadius: 16, background: T.surf }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <label htmlFor="cot" style={{ flex: 1, fontSize: 14.5, color: T.ink2 }}>Cotización</label>
        <span style={{ fontSize: 15, fontWeight: 600 }}>1 {V.simbolo(moneda)} = {V.simbolo(base)}</span>
        <input id="cot" value={valor} onChange={(e) => onChange(e.target.value.replace(/[^\d.,]/g, ""))} inputMode="decimal" placeholder="0" autoComplete="off" maxLength={12}
          style={{ width: 96, height: 40, boxSizing: "border-box", padding: "0 10px", border: 0, borderRadius: 10, background: T.surf2, color: T.ink, font: "inherit", fontSize: 16, fontWeight: 700, textAlign: "right", outline: "none" }} />
      </div>
      <span id="cot-total" style={{ fontSize: 13, color: cot ? T.muted : T.neg.fg }}>{!cot ? "Poné cuánto vale en " + V.NOMBRE_MONEDA[base].toLowerCase() + "." : monto > 0 ? `Son ${plata(Math.round(monto * cot), base)} para los saldos del grupo.` : "Con esa cotización se pasa a la moneda del grupo."}</span>
    </div>
  );
}

/* ---- 11 a 13 · Nuevo gasto / Editar gasto ---- */
const MODO_TXT = { iguales: "En partes iguales", exactos: "Montos exactos", porcentaje: "Por porcentaje", partes: "Por partes" };
const decimal = (s) => { const v = V.leerMonto(String(s)); return v == null ? 0 : v; };
const pct = (bp) => (bp % 100 ? (bp / 100).toFixed(2).replace(".", ",") : String(bp / 100));

export function NuevoGasto({ editar, gid: gidInicial, amigo }) {
  const { T, m, st, api, go, back, toast } = useApp();
  const prev = editar ? st.gastos.find((x) => x.id === editar) : null;
  // Dónde: grupo visible o "sin grupo" con un amigo
  const inicial = () => {
    if (prev) return { gid: prev.groupId };
    if (gidInicial && m.gById[gidInicial]) return { gid: gidInicial };
    if (amigo) { const a = m.amigos.find((x) => x.id === amigo); return a && a.par ? { gid: a.par.id } : { amigo }; }
    return m.visibles[0] ? { gid: m.visibles[0].id } : m.amigos[0] ? (m.amigos[0].par ? { gid: m.amigos[0].par.id } : { amigo: m.amigos[0].id }) : {};
  };
  const [donde, setDonde] = useState(inicial);
  const g = donde.gid ? m.gById[donde.gid] : null;
  const miembros = g ? (prev ? [...new Set([...m.activos(g), ...prev.reparto.partes.map((p) => p.userId), ...prev.pagos.map((p) => p.userId)])] : m.activos(g)) : [m.yo, donde.amigo].filter(Boolean);
  const orden = [m.yo, ...miembros.filter((u) => u !== m.yo)];
  const base = g ? g.moneda : "ARS";
  const po = prev && prev.original;
  // Moneda en la que se carga (puede no ser la del grupo) y su cotización
  const [carga, setCarga] = useState(po ? po.moneda : base);
  const [cotTxt, setCotTxt] = useState(po ? cotDe(po.cotizacion) : "");
  const moneda = carga === base ? base : carga;
  const ajena = moneda !== base;
  const [montoTxt, setMontoTxt] = useState(po ? sinPeso(po.monto) : prev ? sinPeso(prev.monto) : "");
  const [desc, setDesc] = useState(prev ? prev.descripcion : "");
  const [fecha, setFecha] = useState(prev ? prev.fecha : hoyIso());
  const [pagos, setPagos] = useState(po ? po.pagos.map((p) => ({ ...p })) : prev ? prev.pagos.map((p) => ({ ...p })) : [{ userId: m.yo, monto: 0 }]);
  // Mientras no se toque, el reparto es "todos en partes iguales" con los integrantes actuales (si alguien se suma, entra)
  const [repartoS, setRepartoS] = useState(po ? { modo: po.reparto.modo, partes: po.reparto.partes.map((p) => ({ ...p })) } : prev ? { modo: prev.reparto.modo, partes: prev.reparto.partes.map((p) => ({ ...p })) } : null);
  const reparto = repartoS || { modo: "iguales", partes: orden.map((u) => ({ userId: u, valor: 1 })) };
  const setReparto = setRepartoS;
  const [ticket, setTicket] = useState(prev ? prev.ticket || null : null);
  const [subiendo, setSubiendo] = useState(false);
  const [vista, setVista] = useState(null); // "dividir" | "varios"
  const [hoja, setHoja] = useState(null); // "donde" | "pago" | "fecha"
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const fileRef = useRef(null);
  const monto = decimal(montoTxt);
  // Al cambiar de grupo, todos los integrantes entran en partes iguales y paga "vos"
  const elegirMoneda = (c) => {
    if (c === carga) return;
    setCarga(c);
    if (c !== base) setCotTxt(cotGuardada(c, base));
    // Lo cargado en montos (varios pagadores o montos exactos) estaba en la otra moneda
    if (pagos.length > 1) setPagos([{ userId: pagos[0].userId, monto: 0 }]);
    if (repartoS && repartoS.modo === "exactos") setRepartoS(null);
  };
  const cambiarDonde = (d) => {
    setDonde(d); setHoja(null);
    const gg = d.gid ? m.gById[d.gid] : null, nb = gg ? gg.moneda : "ARS";
    if (carga !== nb && carga === base) setCarga(nb);
    else if (carga !== nb) setCotTxt(cotGuardada(carga, nb));
    setReparto(null);
    setPagos([{ userId: m.yo, monto: 0 }]);
  };
  const pagosFinal = pagos.length === 1 ? [{ userId: pagos[0].userId, monto }] : pagos;
  const gastoFinal = { descripcion: desc.trim(), monto, fecha, pagos: pagosFinal, reparto };
  const partes = monto > 0 && reparto.partes.length ? V.partes({ monto, reparto }) : {};
  const iguales = reparto.modo === "iguales";
  const enIguales = iguales ? reparto.partes.map((p) => p.userId) : [];
  const toggle = (u) => {
    const on = enIguales.includes(u);
    const nuevos = on ? reparto.partes.filter((p) => p.userId !== u) : orden.filter((x) => x === u || enIguales.includes(x)).map((x) => ({ userId: x, valor: 1 }));
    setReparto({ modo: "iguales", partes: nuevos });
  };
  const nombreDonde = g ? (g.par ? m.nombreReal(m.otroDe(g)) : g.nombre) : donde.amigo ? m.nombreReal(donde.amigo) : "Elegí un grupo";
  const quienPago = pagos.length > 1 ? lista(pagos.map((p) => m.nombre(p.userId))) : m.nombre(pagos[0].userId);
  const cot = ajena ? leerCot(cotTxt) : 1;
  const listo = monto > 0 && desc.trim() && (g || donde.amigo) && cot > 0 && !V.revisarGasto(gastoFinal, orden);

  const subirFoto = async (file) => {
    if (!file) return;
    setSubiendo(true);
    try {
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file); });
      const k = Math.min(1, 1600 / Math.max(img.width, img.height));
      const c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      const data = c.toDataURL("image/jpeg", 0.8);
      const r = await api("ticket", { data });
      if (r) setTicket(r.ticket);
    } catch (e) { toast("No pudimos leer esa foto."); }
    setSubiendo(false);
  };
  const guardar = async () => {
    setErr("");
    const e = V.revisarGasto(gastoFinal, orden);
    if (e) { setErr(e); return; }
    setBusy(true);
    let groupId = donde.gid;
    if (!groupId && donde.amigo) { const r = await api("par", { userId: donde.amigo }); if (!r) { setBusy(false); return; } groupId = r.groupId; }
    let envio = gastoFinal;
    if (ajena) {
      guardarCot(moneda, base, cotTxt);
      envio = { ...V.convertir(gastoFinal, cot), original: { moneda, cotizacion: cot, monto: gastoFinal.monto, pagos: gastoFinal.pagos, reparto: gastoFinal.reparto } };
    }
    const r = await api("gasto", { id: prev ? prev.id : undefined, groupId, ...envio, ticket });
    setBusy(false);
    if (!r) return;
    const gg = m.gById[groupId];
    toast(prev ? "Guardaste los cambios." : `Agregaste “${gastoFinal.descripcion}”.`);
    if (prev) back(`x/${prev.id}`);
    else go(gg && !gg.par ? `g/${groupId}` : `a/${donde.amigo || (gg && m.otroDe(gg))}`, { replace: true });
  };

  if (vista === "dividir") return <Dividir monto={monto} moneda={moneda} orden={orden} reparto={reparto} onListo={(r) => { setReparto(r); setVista(null); }} onAtras={() => setVista(null)} />;
  if (vista === "varios") return <PagaronVarios monto={monto} moneda={moneda} orden={orden} pagos={pagos} onListo={(p) => { setPagos(p); setVista(null); }} onAtras={() => setVista(null)} />;

  const fila = (lbl, val, onClick, id, ic) => (
    <button type="button" id={id} onClick={onClick} style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, minHeight: 52, padding: 0, border: 0, borderBottom: id === "f-fecha" ? 0 : `1px solid ${T.line}`, background: "transparent", color: T.ink, font: "inherit", textAlign: "left", cursor: "pointer" }}>
      <span style={{ width: 74, flex: "none", fontSize: 14.5, color: T.ink2 }}>{lbl}</span>
      {ic}
      <span style={{ flex: 1, minWidth: 0, fontSize: 15.5, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{val}</span>
      <Ico d={I.right} size={16} sw={2.4} color={T.faint} style={{ flex: "none" }} />
    </button>
  );
  const destinos = [...m.visibles.map((x) => ({ gid: x.id })), ...m.amigos.map((a) => (a.par ? { gid: a.par.id } : { amigo: a.id }))];
  return (
    <>
      <ModalHead title={prev ? "Editar gasto" : "Nuevo gasto"} onLeft={() => back(prev ? `x/${prev.id}` : g && !g.par ? `g/${g.id}` : "")} />
      <button type="button" id="f-donde" onClick={() => !prev && setHoja("donde")} disabled={!!prev} style={{ alignSelf: "center", display: "flex", alignItems: "center", gap: 8, minHeight: 40, padding: "0 12px 0 5px", border: 0, borderRadius: 20, background: T.surf, color: T.ink, font: "inherit", fontSize: 15, fontWeight: 700, cursor: prev ? "default" : "pointer", maxWidth: "100%" }}>
        {g && !g.par ? <GrupoTile g={g} size={30} r={10} icon={15} /> : donde.amigo || (g && g.par) ? <Avatar uid={donde.amigo || m.otroDe(g)} size={30} /> : null}
        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{g && g.par ? `Con ${nombreDonde}` : donde.amigo ? `Con ${nombreDonde}` : nombreDonde}</span>
        {!prev && <Ico d={I.down} size={16} sw={2.4} color={T.muted} />}
      </button>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, marginTop: -4 }}>
        <label htmlFor="f-monto" style={{ fontSize: 13.5, fontWeight: 600, color: T.muted }}>¿Cuánto fue?</label>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "center", maxWidth: "100%" }}>
          <SimboloMoneda moneda={moneda} base={base} onElegir={elegirMoneda} gris={!montoTxt} />
          <input id="f-monto" value={montoTxt} inputMode="decimal" placeholder="0" autoComplete="off" autoFocus={!prev} maxLength={14}
            onChange={(e) => setMontoTxt(e.target.value.replace(/[^\d.,]/g, ""))} onBlur={() => { if (monto > 0) setMontoTxt(sinPeso(monto)); }}
            style={{ width: `${Math.max(1, montoTxt.length || 1) * 0.62 + 0.3}em`, maxWidth: 260, border: 0, padding: 0, background: "transparent", color: T.ink, fontFamily: DISP, fontSize: 52, fontWeight: 800, letterSpacing: "-0.04em", outline: "none", textAlign: "left" }} />
        </div>
      </div>
      {ajena && <FilaCot moneda={moneda} base={base} valor={cotTxt} onChange={setCotTxt} monto={monto} />}
      <div style={{ display: "flex", alignItems: "center", gap: 12, minHeight: 52, padding: "0 14px 0 12px", borderRadius: 16, background: T.surf }}>
        <Tile d={CAT_ICON[V.categoria(desc)] || I.ticket} size={32} r={10} icon={15} />
        <label htmlFor="f-desc" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>Descripción</label>
        <input id="f-desc" value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="¿En qué?" maxLength={80} autoComplete="off"
          style={{ flex: 1, minWidth: 0, height: 48, border: 0, background: "transparent", color: T.ink, font: "inherit", fontSize: 16, fontWeight: 500, outline: "none" }} />
      </div>
      <Card pad="0 14px 0 16px">
        {fila("Pagó", quienPago, () => setHoja("pago"), "f-pago", pagos.length === 1 ? <Avatar uid={pagos[0].userId} size={28} /> : <Tile d={I.users} size={28} r={14} icon={14} />)}
        {fila("Dividir", MODO_TXT[reparto.modo], () => setVista("dividir"), "f-dividir")}
        {fila("Fecha", diaCorto(fecha), () => setHoja("fecha"), "f-fecha")}
      </Card>
      <section aria-labelledby="f-entre" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <H2 id="f-entre" right={iguales && enIguales.length > 0 && monto > 0 && <span style={{ fontSize: 13, fontWeight: 700 }}>{plata(Math.floor(monto / enIguales.length), moneda)} cada uno</span>}>
          Entre quiénes · {iguales ? `${enIguales.length} de ${orden.length}` : MODO_TXT[reparto.modo].toLowerCase()}
        </H2>
        <Card>
          {orden.map((u, i) => {
            const on = iguales ? enIguales.includes(u) : partes[u] != null;
            return (
              <div key={u} data-u={u} style={{ display: "flex", alignItems: "center", gap: 12, minHeight: 52, borderBottom: i === orden.length - 1 ? 0 : `1px solid ${T.line}` }}>
                <Avatar uid={u} size={32} />
                <span style={{ flex: 1, fontSize: 15, fontWeight: 600, color: on ? T.ink : T.muted }}>{m.nombre(u)}</span>
                <span style={{ fontSize: 15, fontWeight: 600, color: on ? T.ink : T.muted }}>{on && monto > 0 ? plata(partes[u] || 0, moneda) : on ? "" : "—"}</span>
                {iguales && <button type="button" role="checkbox" aria-checked={on} aria-label={`Incluir a ${m.nombre(u)}`} onClick={() => toggle(u)} style={{ flex: "none", width: 44, height: 44, marginRight: -10, border: 0, padding: 0, background: "transparent", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                  <span aria-hidden="true" style={{ width: 24, height: 24, boxSizing: "border-box", borderRadius: 7, background: on ? T.acc.btn : "transparent", border: on ? 0 : `2px solid ${T.faint}`, color: T.acc.onBtn, display: "flex", alignItems: "center", justifyContent: "center" }}>{on && <Ico d={I.check} size={14} sw={3} />}</span>
                </button>}
              </div>
            );
          })}
        </Card>
        {!iguales && <Note>Para cambiar cuánto le toca a cada uno, tocá Dividir.</Note>}
      </section>
      <input ref={fileRef} type="file" accept="image/*" capture="environment" style={{ display: "none" }} onChange={(e) => { subirFoto(e.target.files[0]); e.target.value = ""; }} />
      {ticket ? (
        <div style={{ display: "flex", alignItems: "center", gap: 12, minHeight: 52, padding: "0 6px 0 14px", borderRadius: 16, background: T.surf }}>
          <Ico d={I.camera} size={18} sw={2.2} color={T.pos.fg} />
          <span style={{ flex: 1, fontSize: 15, fontWeight: 600 }}>Foto del ticket cargada</span>
          <button type="button" onClick={() => setTicket(null)} style={{ minHeight: 38, padding: "0 12px", border: 0, borderRadius: 11, background: T.surf2, color: T.ink, font: "inherit", fontSize: 14, fontWeight: 600, cursor: "pointer" }}>Sacar</button>
        </div>
      ) : (
        <button type="button" id="f-foto" onClick={() => fileRef.current && fileRef.current.click()} disabled={subiendo} style={{ minHeight: 50, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, border: `1.5px dashed ${T.faint}`, borderRadius: 16, background: "transparent", color: T.ink2, font: "inherit", fontSize: 15, fontWeight: 600, cursor: "pointer" }}>
          <Ico d={I.camera} size={18} sw={2.2} />{subiendo ? "Subiendo…" : "Agregar foto del ticket"}
        </button>
      )}
      {err && <p role="alert" style={{ margin: 0, padding: "0 4px", fontSize: 13.5, fontWeight: 600, color: T.neg.fg }}>{err}</p>}
      <Foot><Btn id="f-guardar" onClick={guardar} disabled={!listo || busy || subiendo}>{busy ? "Guardando…" : prev ? "Guardar cambios" : "Guardar gasto"}</Btn></Foot>

      {hoja === "donde" && (
        <Sheet onClose={() => setHoja(null)} label="Dónde va el gasto">
          <SheetTitle>¿Con quién es?</SheetTitle>
          <div>
            {m.visibles.length > 0 && <H2 style={{ padding: "4px 0 2px" }}>Grupos</H2>}
            {m.visibles.map((x, i) => <Row key={x.id} data={x.id} ic={<GrupoTile g={x} size={36} r={11} icon={16} />} h={56} title={x.nombre} sub={`${m.activos(x).length} personas`} right={donde.gid === x.id ? <Ico d={I.check} size={20} sw={2.6} color={T.acc.c} /> : null} last={i === m.visibles.length - 1} onClick={() => cambiarDonde({ gid: x.id })} />)}
            {m.amigos.length > 0 && <H2 style={{ padding: "14px 0 2px" }}>Sin grupo, con un amigo</H2>}
            {m.amigos.map((a, i) => { const d = a.par ? { gid: a.par.id } : { amigo: a.id }; const on = (d.gid && d.gid === donde.gid) || (d.amigo && d.amigo === donde.amigo);
              return <Row key={a.id} data={a.id} ic={<Avatar uid={a.id} size={36} />} h={56} title={a.nombre} right={on ? <Ico d={I.check} size={20} sw={2.6} color={T.acc.c} /> : null} last={i === m.amigos.length - 1} onClick={() => cambiarDonde(d)} />; })}
            {!destinos.length && <Note>Primero creá un grupo o agregá un amigo.</Note>}
          </div>
        </Sheet>
      )}
      {hoja === "pago" && (
        <Sheet onClose={() => setHoja(null)} label="Quién pagó">
          <SheetTitle>¿Quién pagó?</SheetTitle>
          <div role="radiogroup" aria-label="Quién pagó">
            {orden.map((u) => { const on = pagos.length === 1 && pagos[0].userId === u; return (
              <button key={u} type="button" role="radio" aria-checked={on} data-u={u} onClick={() => { setPagos([{ userId: u, monto: 0 }]); setHoja(null); }} style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, minHeight: 57, padding: 0, border: 0, borderBottom: `1px solid ${T.line}`, background: "transparent", color: T.ink, font: "inherit", textAlign: "left", cursor: "pointer" }}>
                <Avatar uid={u} size={36} /><span style={{ flex: 1, fontSize: 16, fontWeight: 600 }}>{m.nombre(u)}</span>
                <span aria-hidden="true" style={{ width: 24, height: 24, boxSizing: "border-box", borderRadius: "50%", border: on ? `7px solid ${T.acc.btn}` : `2px solid ${T.faint}`, background: on ? T.sheet : "transparent" }} />
              </button>); })}
            <Row id="pagaron-varios" ic={<Tile d={I.users} size={36} r={18} icon={17} />} h={60} title="Pagaron varios" sub="Poné cuánto puso cada uno" chev last onClick={() => { setHoja(null); setVista("varios"); }} />
          </div>
        </Sheet>
      )}
      {hoja === "fecha" && <HojaFecha fecha={fecha} onClose={() => setHoja(null)} onChange={(f) => { setFecha(f); setHoja(null); }} />}
    </>
  );
}
function HojaFecha({ fecha, onChange, onClose }) {
  const { T } = useApp();
  const hoy = hoyIso(), ayer = hoyIso(new Date(Date.now() - 864e5)), anteayer = hoyIso(new Date(Date.now() - 2 * 864e5));
  return (
    <Sheet onClose={onClose} label="Fecha">
      <SheetTitle>¿Cuándo fue?</SheetTitle>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {[[hoy, "Hoy"], [ayer, "Ayer"], [anteayer, "Anteayer"]].map(([d, l]) => <button key={d} type="button" onClick={() => onChange(d)} aria-pressed={fecha === d}
          style={{ minHeight: 40, padding: "0 16px", border: 0, borderRadius: 20, background: fecha === d ? T.acc.tint : T.surf2, color: fecha === d ? T.acc.text : T.ink, font: "inherit", fontSize: 14.5, fontWeight: fecha === d ? 700 : 500, cursor: "pointer" }}>{l}</button>)}
      </div>
      <label htmlFor="f-fecha-in" style={{ fontSize: 13, fontWeight: 600, color: T.muted, padding: "0 4px" }}>Otra fecha</label>
      <input id="f-fecha-in" type="date" value={fecha} max={hoy} onChange={(e) => e.target.value && onChange(e.target.value)}
        style={{ height: 50, boxSizing: "border-box", border: 0, borderRadius: 16, padding: "0 14px", background: T.surf2, color: T.ink, font: "inherit", fontSize: 16, fontWeight: 600, colorScheme: T.page === "#15161A" ? "dark" : "light" }} />
    </Sheet>
  );
}

/* ---- 13 · Cómo dividir ---- */
function Dividir({ monto, moneda, orden, reparto, onListo, onAtras }) {
  const { T, m } = useApp();
  const [modo, setModo] = useState(reparto.modo);
  const desde = (md) => {
    const r = reparto.modo === md ? Object.fromEntries(reparto.partes.map((p) => [p.userId, p.valor])) : {};
    if (md === "iguales") return Object.fromEntries(orden.map((u) => [u, reparto.modo === "iguales" ? (r[u] ? "1" : "") : "1"]));
    if (md === "exactos") { const base = reparto.modo === "exactos" ? r : V.partes({ monto, reparto }); return Object.fromEntries(orden.map((u) => [u, base[u] ? sinPeso(base[u]) : ""])); }
    if (md === "porcentaje") { if (reparto.modo === "porcentaje") return Object.fromEntries(orden.map((u) => [u, r[u] ? pct(r[u]) : ""])); const n = orden.length, b = Math.floor(10000 / n); return Object.fromEntries(orden.map((u, i) => [u, pct(b + (i < 10000 - b * n ? 1 : 0))])); }
    return Object.fromEntries(orden.map((u) => [u, reparto.modo === "partes" ? (r[u] ? String(r[u]) : "") : "1"]));
  };
  const [vals, setVals] = useState(() => ({ iguales: desde("iguales"), exactos: desde("exactos"), porcentaje: desde("porcentaje"), partes: desde("partes") }));
  const v = vals[modo];
  const set = (u, x) => setVals({ ...vals, [modo]: { ...v, [u]: x } });
  const num = (u) => {
    const s = v[u] || "";
    if (modo === "exactos") return decimal(s);
    if (modo === "porcentaje") { const x = parseFloat(s.replace(",", ".")); return isFinite(x) ? Math.round(x * 100) : 0; }
    const x = parseInt(s, 10); return isFinite(x) && x > 0 ? x : 0;
  };
  const partes = orden.map((u) => ({ userId: u, valor: num(u) })).filter((p) => p.valor > 0);
  const suma = partes.reduce((a, p) => a + p.valor, 0);
  const meta = modo === "exactos" ? monto : modo === "porcentaje" ? 10000 : null;
  const ok = partes.length > 0 && (meta == null || suma === meta);
  const fmt = (x) => (modo === "exactos" ? plata(x, moneda) : `${pct(x)} %`);
  const calc = ok || modo === "partes" || modo === "iguales" ? (partes.length && monto ? V.partes({ monto, reparto: { modo, partes } }) : {}) : {};
  const ayuda = { iguales: "Elegí entre quiénes se divide. A todos les toca lo mismo.", exactos: <>Poné cuánto le toca a cada uno. Tienen que sumar <b style={{ color: T.ink }}>{plata(monto, moneda)}</b>.</>,
    porcentaje: "Poné el porcentaje de cada uno. Tienen que sumar 100 %.", partes: "Poné cuántas partes le tocan a cada uno. Sirve si alguien vino con pareja, por ejemplo." }[modo];
  const falta = meta != null ? meta - suma : 0;
  const tabs = [{ value: "iguales", label: "Iguales" }, { value: "exactos", label: "Exactos" }, { value: "porcentaje", label: "%" }, { value: "partes", label: "Partes" }];
  return (
    <>
      <ModalHead left="Atrás" chev title="Cómo dividir" onLeft={onAtras} />
      <Seg tabs label="Cómo dividir" value={modo} onChange={setModo} options={tabs} h={40} />
      <p style={{ margin: "0 4px", fontSize: 14, lineHeight: 1.45, color: T.ink2 }}>{ayuda}</p>
      <Card>
        {orden.map((u, i) => (
          <div key={u} data-u={u} style={{ display: "flex", alignItems: "center", gap: 12, minHeight: 62, borderBottom: i === orden.length - 1 ? 0 : `1px solid ${T.line}` }}>
            <Avatar uid={u} size={34} />
            <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 1 }}>
              <span style={{ fontSize: 15, fontWeight: 600 }}>{m.nombre(u)}</span>
              {modo !== "exactos" && calc[u] != null && monto > 0 && <span style={{ fontSize: 12.5, color: T.muted }}>{plata(calc[u], moneda)}</span>}
            </span>
            {modo === "iguales" ? (
              <button type="button" role="checkbox" aria-checked={!!num(u)} aria-label={`Incluir a ${m.nombre(u)}`} onClick={() => set(u, num(u) ? "" : "1")} style={{ flex: "none", width: 44, height: 44, marginRight: -10, border: 0, padding: 0, background: "transparent", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
                <span aria-hidden="true" style={{ width: 24, height: 24, boxSizing: "border-box", borderRadius: 7, background: num(u) ? T.acc.btn : "transparent", border: num(u) ? 0 : `2px solid ${T.faint}`, color: T.acc.onBtn, display: "flex", alignItems: "center", justifyContent: "center" }}>{!!num(u) && <Ico d={I.check} size={14} sw={3} />}</span>
              </button>
            ) : (
              <EntradaNum id={`d-${u}`} label={`${modo === "exactos" ? "Monto" : modo === "porcentaje" ? "Porcentaje" : "Partes"} de ${m.nombre(u)}`} value={v[u] || ""} onChange={(x) => set(u, x)}
                pre={modo === "exactos" ? "$" : ""} post={modo === "porcentaje" ? "%" : ""} entero={modo === "partes"} />
            )}
          </div>
        ))}
      </Card>
      {meta != null && (
        <div id="d-estado" role="status" style={{ padding: "14px 16px", borderRadius: 18, background: ok ? T.pos.bg : T.neg.bg, display: "flex", flexDirection: "column", gap: 10 }}>
          <span style={{ fontSize: 14.5, color: T.ink2 }}>
            <b style={{ color: ok ? T.pos.fg : T.neg.fg }}>{ok ? "Cierra justo" : falta > 0 ? `Faltan asignar ${fmt(falta)}` : `Te pasaste por ${fmt(-falta)}`}</b>{" "}
            {fmt(suma)} de {fmt(meta)}
          </span>
          <span aria-hidden="true" style={{ height: 8, borderRadius: 4, background: T.surf, overflow: "hidden" }}><span style={{ display: "block", height: "100%", width: `${Math.min(100, meta ? (suma / meta) * 100 : 0)}%`, borderRadius: 4, background: ok ? T.pos.bar : T.neg.bar }} /></span>
        </div>
      )}
      {modo === "partes" && partes.length > 0 && monto > 0 && <Note>Cada parte vale {plata(Math.floor(monto / suma), moneda)}. Son {suma} partes en total.</Note>}
      <Foot><Btn id="d-listo" onClick={() => onListo({ modo, partes })} disabled={!ok}>Listo</Btn></Foot>
    </>
  );
}
function EntradaNum({ id, label, value, onChange, pre, post, entero }) {
  const { T } = useApp();
  const [f, setF] = useState(false);
  const ref = useRef(null);
  const salir = () => { setF(false); if (pre === "$") { const c = decimal(value); if (c > 0) onChange(sinPeso(c)); } };
  return (
    <span onClick={() => ref.current && ref.current.focus()} style={{ flex: "none", width: 124, height: 44, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 4, padding: "0 12px", borderRadius: 12, background: T.surf2, border: `2px solid ${f ? T.acc.c : "transparent"}`, cursor: "text" }}>
      {pre && <span aria-hidden="true" style={{ fontSize: 15.5, fontWeight: 700, color: value ? T.ink : T.muted }}>{pre}</span>}
      <label htmlFor={id} style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>{label}</label>
      <input id={id} ref={ref} value={value} inputMode={entero ? "numeric" : "decimal"} placeholder="0" autoComplete="off" maxLength={12} onFocus={() => setF(true)} onBlur={salir}
        onChange={(e) => onChange(e.target.value.replace(entero ? /[^\d]/g : /[^\d.,]/g, ""))}
        style={{ width: `${Math.max(1, (value || "0").length) * 0.6 + 0.3}em`, maxWidth: 84, minWidth: 0, border: 0, padding: 0, background: "transparent", color: T.ink, font: "inherit", fontSize: 15.5, fontWeight: 700, textAlign: "right", outline: "none" }} />
      {post && <span aria-hidden="true" style={{ fontSize: 15.5, fontWeight: 700, color: T.muted }}>{post}</span>}
    </span>
  );
}
function PagaronVarios({ monto, moneda, orden, pagos, onListo, onAtras }) {
  const { T, m } = useApp();
  const [v, setV] = useState(() => Object.fromEntries(orden.map((u) => { const p = pagos.find((x) => x.userId === u); return [u, p && pagos.length > 1 ? sinPeso(p.monto) : ""]; })));
  const lst = orden.map((u) => ({ userId: u, monto: decimal(v[u] || "") })).filter((p) => p.monto > 0);
  const suma = lst.reduce((a, p) => a + p.monto, 0), falta = monto - suma, ok = lst.length > 0 && falta === 0;
  return (
    <>
      <ModalHead left="Atrás" chev title="Pagaron varios" onLeft={onAtras} />
      <p style={{ margin: "0 4px", fontSize: 14, lineHeight: 1.45, color: T.ink2 }}>Poné cuánto puso cada uno. Tiene que sumar <b style={{ color: T.ink }}>{plata(monto, moneda)}</b>.</p>
      <Card>
        {orden.map((u, i) => (
          <div key={u} data-u={u} style={{ display: "flex", alignItems: "center", gap: 12, minHeight: 62, borderBottom: i === orden.length - 1 ? 0 : `1px solid ${T.line}` }}>
            <Avatar uid={u} size={34} /><span style={{ flex: 1, fontSize: 15, fontWeight: 600 }}>{m.nombre(u)}</span>
            <EntradaNum id={`pv-${u}`} label={`Lo que puso ${m.nombre(u)}`} value={v[u]} onChange={(x) => setV({ ...v, [u]: x })} pre="$" />
          </div>
        ))}
      </Card>
      <div role="status" style={{ padding: "14px 16px", borderRadius: 18, background: ok ? T.pos.bg : T.neg.bg, display: "flex", flexDirection: "column", gap: 10 }}>
        <span style={{ fontSize: 14.5, color: T.ink2 }}><b style={{ color: ok ? T.pos.fg : T.neg.fg }}>{ok ? "Cierra justo" : falta > 0 ? `Faltan ${plata(falta, moneda)}` : `Te pasaste por ${plata(-falta, moneda)}`}</b> {plata(suma, moneda)} de {plata(monto, moneda)}</span>
        <span aria-hidden="true" style={{ height: 8, borderRadius: 4, background: T.surf, overflow: "hidden" }}><span style={{ display: "block", height: "100%", width: `${Math.min(100, monto ? (suma / monto) * 100 : 0)}%`, borderRadius: 4, background: ok ? T.pos.bar : T.neg.bar }} /></span>
      </div>
      <Foot><Btn id="pv-listo" onClick={() => onListo(lst.length === 1 ? [{ userId: lst[0].userId, monto: 0 }] : lst)} disabled={!ok}>Listo</Btn></Foot>
    </>
  );
}

/* ---- Agregar a la pantalla de inicio (iPhone): la app del inicio no ve lo que guardó Safari ---- */
export function Instalar() {
  const { T, api, back, standalone } = useApp();
  const [code, setCode] = useState(null);
  const [copiado, setCopiado] = useState(false);
  useEffect(() => { api("linkDispositivo", {}).then((r) => r && setCode(r.code)); }, []);
  const cp = async () => { if (code && (await copiar(linkDe(code)))) setCopiado(true); };
  const paso = (n, titulo, extra) => (
    <div style={{ display: "flex", gap: 14, alignItems: "flex-start", padding: "14px 0", borderBottom: n < 3 ? `1px solid ${T.line}` : 0 }}>
      <span aria-hidden="true" style={{ flex: "none", width: 30, height: 30, borderRadius: "50%", background: T.acc.tint, color: T.acc.text, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 800 }}>{n}</span>
      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 10, paddingTop: 4 }}><span style={{ fontSize: 15, lineHeight: 1.45 }}>{titulo}</span>{extra}</div>
    </div>
  );
  return (
    <>
      <ModalHead left="Cerrar" title="Agregar al inicio" onLeft={() => back("cuenta")} />
      <p style={{ margin: "0 4px", fontSize: 14.5, lineHeight: 1.5, color: T.ink2 }}>En el iPhone, la app de la pantalla de inicio guarda sus datos aparte de Safari. Por eso la primera vez hay que conectarla con tu cuenta. Son tres pasos:</p>
      <Card pad="0 16px">
        {paso(1, <><b>Copiá tu link de acceso.</b></>, <Btn id="inst-copiar" kind={copiado ? "soft" : "primary"} icon={copiado ? I.check : I.link} onClick={cp} disabled={!code} style={{ minHeight: 46, fontSize: 15 }}>{!code ? "Generando…" : copiado ? "Copiado" : "Copiar link"}</Btn>)}
        {paso(2, <>Tocá <b>Compartir</b> <span aria-hidden="true" style={{ display: "inline-flex", verticalAlign: "-3px", color: T.acc.text }}><Ico d={I.share} size={17} sw={2.2} /></span> abajo en Safari y elegí <b>Agregar a inicio</b>.</>)}
        {paso(3, <>Abrí Vaquita desde la pantalla de inicio y tocá <b>Pegar link</b>. Listo, queda conectada.</>)}
      </Card>
      <Note>El link sirve una sola vez y dura 24 horas. No se lo mandes a nadie: entra a tu cuenta.{standalone ? "" : " Si lo perdés, volvé a esta pantalla y se genera otro."}</Note>
      <Foot><Btn id="inst-listo" kind="outline" onClick={() => back("cuenta")}>Listo</Btn></Foot>
    </>
  );
}

/* ---- 18 · Registrar pago ---- */
export function Pagar({ u, de, gid, montoSug, mon }) {
  const { T, m, st, api, go, back } = useApp();
  const a = m.amigos.find((x) => x.id === u);
  const g = gid ? m.gById[gid] : null;
  const para = de === m.yo ? u : m.yo;
  const otroN = m.nombreReal(u), n1 = otroN.split(" ")[0];
  const base = g ? g.moneda : V.MONEDAS.includes(mon) ? mon : "ARS";
  // Lo que hay entre los dos: en un grupo puntual, o sumando todos los grupos de la misma moneda
  const porGrupo = useMemo(() => {
    if (!a) return {};
    const pg = g ? { [g.id]: a.porGrupo[g.id] || 0 } : Object.fromEntries(Object.entries(a.porGrupo).filter(([k]) => (m.gById[k] || {}).moneda === base));
    return pg;
  }, [a, g, base]);
  const neto = Object.values(porGrupo).reduce((s, x) => s + x, 0); // + = me debe
  const deuda = de === m.yo ? Math.max(0, -neto) : Math.max(0, neto);
  const [carga, setCarga] = useState(base);
  const [cotTxt, setCotTxt] = useState("");
  const [tocado, setTocado] = useState(false);
  const ajena = carga !== base;
  const [montoTxt, setMontoTxt] = useState(() => { const x = montoSug ? Number(montoSug) : deuda; return x ? sinPeso(x) : ""; });
  const sugerido = montoSug ? Number(montoSug) : deuda;
  // Si no tocó el monto, al cambiar de moneda o de cotización se muestra lo que debe en esa moneda
  const elegir = (c) => {
    setCarga(c);
    const ct = c === base ? "" : cotGuardada(c, base); setCotTxt(ct);
    if (!tocado) { const k = c === base ? 1 : leerCot(ct); setMontoTxt(sugerido && k ? sinPeso(Math.round(sugerido / k)) : ""); }
  };
  const cambiarCot = (v) => { setCotTxt(v); if (!tocado) { const k = leerCot(v); setMontoTxt(sugerido && k ? sinPeso(Math.round(sugerido / k)) : ""); } };
  const [metodo, setMetodo] = useState("transferencia");
  const [busy, setBusy] = useState(false);
  const [copiado, setCopiado] = useState(false);
  if (!a) return <><ModalHead title="Registrar pago" onLeft={() => back("amigos")} /><Note>Esa persona ya no comparte grupos con vos.</Note></>;
  const montoCarga = decimal(montoTxt);
  const cot = ajena ? leerCot(cotTxt) : 1;
  const monto = Math.round(montoCarga * cot); // en la moneda del grupo, para los saldos
  const moneda = base;
  const donde = g ? g.nombre : Object.keys(porGrupo).length === 1 ? (m.gById[Object.keys(porGrupo)[0]].par ? "" : m.gById[Object.keys(porGrupo)[0]].nombre) : "";
  const enDonde = donde ? ` en ${donde}` : Object.keys(porGrupo).length > 1 ? " sumando todos los grupos" : "";
  const sub = !deuda ? (de === m.yo ? `No le debés nada a ${n1}${enDonde}.` : `${n1} no te debe nada${enDonde}.`)
    : ajena && !cot ? "Poné la cotización para saber cuánto descuenta."
    : Math.abs(monto - deuda) <= (ajena ? Math.ceil(cot) : 0) ? (de === m.yo ? `Es todo lo que le debés${enDonde}` : `Es todo lo que te debe${enDonde}`)
      : monto < deuda ? `Quedan ${plata(deuda - monto, moneda)} por saldar` : `Es más de lo que ${de === m.yo ? "le debés" : "te debe"} (${plata(deuda, moneda)})`;
  const alias = para !== m.yo ? (st.usuarios[para] || {}).alias : "";
  const metodos = [["transferencia", "Transferencia", I.bank], ["efectivo", "Efectivo", I.cash], ["otro", "Otro", I.dots]];
  const registrar = async () => {
    setBusy(true);
    // En otra moneda: si da justo lo que debe (salvo redondeo), salda todo
    const m2 = ajena && Math.abs(monto - deuda) <= Math.ceil(cot) ? deuda : monto;
    const pagos = g ? [{ groupId: g.id, de, a: para, monto: m2 }] : V.repartirPago(porGrupo, de, para, m2, m.yo);
    const antes = Object.fromEntries(pagos.map((p) => [p.groupId, porGrupo[p.groupId] || 0]));
    const original = ajena ? { moneda: carga, monto: montoCarga, cotizacion: cot } : undefined;
    if (ajena) guardarCot(carga, base, cotTxt);
    const r = await api("pagar", { pagos, metodo, fecha: hoyIso(), original });
    setBusy(false);
    if (r) go("pago-ok", { replace: true, estado: { lote: r.lote, u, de, moneda: base, monto: m2, original, metodo, antes, grupos: pagos.map((p) => p.groupId), desde: gid ? `g/${gid}/saldos` : `a/${u}` } });
  };
  return (
    <>
      <ModalHead title="Registrar pago" onLeft={() => back(gid ? `g/${gid}/saldos` : `a/${u}`)} />
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <Avatar uid={de} size={56} /><Ico d={I.arrow} size={22} sw={2.4} color={T.muted} /><Avatar uid={para} size={56} />
        </div>
        <p style={{ margin: 0, fontSize: 15.5, color: T.ink2 }}>{de === m.yo ? <>Vos le pagaste a <b style={{ color: T.ink }}>{n1}</b></> : <><b style={{ color: T.ink }}>{n1}</b> te pagó</>}</p>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "center" }}>
          <SimboloMoneda moneda={carga} base={base} onElegir={elegir} />
          <label htmlFor="p-monto" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>Monto</label>
          <input id="p-monto" value={montoTxt} inputMode="decimal" placeholder="0" autoComplete="off" maxLength={14}
            onChange={(e) => { setTocado(true); setMontoTxt(e.target.value.replace(/[^\d.,]/g, "")); }} onBlur={() => { if (montoCarga > 0) setMontoTxt(sinPeso(montoCarga)); }}
            style={{ width: `${Math.max(1, montoTxt.length || 1) * 0.62 + 0.3}em`, maxWidth: 260, border: 0, padding: 0, background: "transparent", color: T.ink, fontFamily: DISP, fontSize: 52, fontWeight: 800, letterSpacing: "-0.04em", outline: "none" }} />
        </div>
        {ajena && <div style={{ alignSelf: "stretch" }}><FilaCot moneda={carga} base={base} valor={cotTxt} onChange={cambiarCot} monto={montoCarga} /></div>}
        <p id="p-sub" style={{ margin: "-4px 0 0", fontSize: 14, color: T.muted, textAlign: "center" }}>{sub}</p>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <span id="p-como" style={{ padding: "0 4px", fontSize: 13, fontWeight: 600, color: T.muted }}>{de === m.yo ? "¿Cómo le pagaste?" : "¿Cómo te pagó?"}</span>
        <div role="radiogroup" aria-labelledby="p-como" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
          {metodos.map(([k, l, d]) => { const on = metodo === k; return (
            <button key={k} type="button" role="radio" aria-checked={on} data-v={k} onClick={() => setMetodo(k)} style={{ minHeight: 64, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 5, border: 0, borderRadius: 16, background: on ? T.acc.tint : T.surf, boxShadow: on ? `inset 0 0 0 2px ${T.acc.c}` : "none", color: on ? T.acc.text : T.ink, font: "inherit", fontSize: 14, fontWeight: on ? 700 : 500, cursor: "pointer" }}>
              <Ico d={d} size={18} sw={2.1} />{l}
            </button>); })}
        </div>
      </div>
      {alias && (
        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 12px 12px 16px", borderRadius: 18, background: T.surf }}>
          <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 1 }}><span style={{ fontSize: 12.5, color: T.muted }}>Alias de {n1}</span><span id="p-alias" style={{ fontSize: 16, fontWeight: 700, overflowWrap: "anywhere" }}>{alias}</span></span>
          <button type="button" onClick={async () => { if (await copiar(alias)) { setCopiado(true); setTimeout(() => setCopiado(false), 1800); } }} style={{ flex: "none", minHeight: 38, padding: "0 14px", border: 0, borderRadius: 12, background: T.surf2, color: T.ink, font: "inherit", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>{copiado ? "Copiado" : "Copiar"}</button>
        </div>
      )}
      <Note style={{ fontSize: 13.5 }}>{de === m.yo ? `Vaquita no mueve plata: ${metodo === "transferencia" ? "transferile desde tu banco" : "pagale como arreglaron"} y registrá el pago acá. Le avisamos a ${n1}.` : `Anotá lo que te pagó ${n1} y los saldos se actualizan para los dos. Le avisamos.`}</Note>
      <Foot><Btn id="p-registrar" onClick={registrar} disabled={!(monto > 0) || busy}>{busy ? "Registrando…" : monto > 0 ? `Registrar pago de ${plata(montoCarga, carga)}` : "Registrar pago"}</Btn></Foot>
    </>
  );
}

/* ---- 19 · Pago registrado ---- */
export function PagoOk({ e }) {
  const { T, m, api, go, toast } = useApp();
  const [deshecho, setDeshecho] = useState(false);
  if (!e) { setTimeout(() => go("", { replace: true }), 0); return null; }
  const a = m.amigos.find((x) => x.id === e.u);
  const n1 = m.nombreReal(e.u).split(" ")[0];
  const ahora = a ? Object.fromEntries(e.grupos.map((gid) => [gid, a.porGrupo[gid] || 0])) : {};
  const aMano = e.grupos.every((gid) => !ahora[gid]);
  const met = { transferencia: "por transferencia", efectivo: "en efectivo", otro: "" }[e.metodo];
  const g1 = e.desde.startsWith("g/") ? m.gById[e.desde.split("/")[1]] : null;
  const volver = g1 ? `Volver a ${g1.nombre}` : `Volver a ${n1}`;
  const deshacer = async () => { const r = await api("pagoDeshacer", { lote: e.lote }); if (r) { setDeshecho(true); toast("Deshiciste el pago."); go(e.desde, { replace: true }); } };
  const cuanto = e.original ? `${plata(e.original.monto, e.original.moneda)} (${plata(e.monto, e.moneda)})` : plata(e.monto, e.moneda);
  const lbl = (v) => (v > 0 ? `te debía ${plata(v, e.moneda)}` : v < 0 ? `debías ${plata(-v, e.moneda)}` : "a mano");
  return (
    <>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 16, minHeight: "calc(100vh - 260px)" }}>
        <span aria-hidden="true" style={{ width: 76, height: 76, borderRadius: 22, background: T.pos.bg, color: T.pos.fg, display: "flex", alignItems: "center", justifyContent: "center" }}><Ico d={I.check} size={34} sw={2.8} /></span>
        <h1 style={{ margin: "4px 0 0", fontFamily: DISP, fontSize: 34, fontWeight: 800, letterSpacing: "-0.035em", lineHeight: 1.05 }}>{aMano ? `Quedaste a mano con ${n1}` : "Pago registrado"}</h1>
        <p style={{ margin: 0, fontSize: 16, lineHeight: 1.5, color: T.ink2 }}>
          {e.de === m.yo ? <>Anotamos que le pagaste <b style={{ color: T.ink }}>{cuanto}</b>{met ? ` ${met}` : ""}. Ya le avisamos.</> : <>Anotamos que {n1} te pagó <b style={{ color: T.ink }}>{cuanto}</b>{met ? ` ${met}` : ""}. Ya le avisamos.</>}
        </p>
        <Card>
          {e.grupos.map((gid, i) => { const g = m.gById[gid]; if (!g) return null; const v = ahora[gid];
            return <Row key={gid} ic={g.par ? <Avatar uid={e.u} size={42} /> : <GrupoTile g={g} />} title={g.par ? "Sin grupo" : g.nombre} sub={`Antes: ${lbl(e.antes[gid])}`} val={v ? plata(Math.abs(v), g.moneda) : "a mano"} top={v > 0 ? "te debe" : v < 0 ? "le debés" : ""} kind={v > 0 ? "pos" : v < 0 ? "neg" : "muted"} last={i === e.grupos.length - 1} />; })}
        </Card>
      </div>
      <Foot>
        <Btn id="ok-volver" onClick={() => go(e.desde, { replace: true })}>{volver}</Btn>
        {!deshecho && <Btn kind="ghost" id="ok-deshacer" onClick={deshacer} style={{ minHeight: 44, fontSize: 15 }}>Deshacer</Btn>}
      </Foot>
    </>
  );
}
