/* ---------- Vaquita: pantallas de las pestañas y de los grupos ---------- */
import * as V from "../../cloud-src/lib/vaquita-core.js";
import { entreDos } from "./model.js";
import {
  useState, useEffect, useRef, useMemo, useApp, I, CAT_ICON, TIPO_ICON, DISP, Ico, Avatar, Tile, GrupoTile, H2, Card, Row, Section, Switch, Seg, Btn, Note, Saldo,
  parteTxt, RootHead, PushHead, Sheet, SheetTitle, Field, Swatches, plata, diaTitulo, diaLargo, hora, ultimoGasto, lista, ddmm, cap, COLORES_PERSONA,
} from "./base.jsx";

const avIc = (uid, size) => <Avatar uid={uid} size={size} />;

/* ---- 4 y 7 · Inicio ---- */
export function Inicio() {
  const { T, m, go } = useApp();
  const yo = m.st.yo;
  const vacio = !m.visibles.length && !m.pares.length && !m.archivados.length;
  const { ios, standalone } = useApp();
  const [oculto, setOculto] = useState(() => { try { return !!localStorage.getItem("vaquita-instalar-oculto"); } catch (e) { return false; } });
  const ocultar = () => { try { localStorage.setItem("vaquita-instalar-oculto", "1"); } catch (e) { /* noop */ } setOculto(true); };
  const aviso = ios && !standalone && !oculto && (
    <div id="aviso-instalar" style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 8px 12px 14px", borderRadius: 20, background: T.acc.tint }}>
      <span aria-hidden="true" style={{ flex: "none", color: T.acc.text }}><Ico d={I.home} size={20} sw={2.2} /></span>
      <button type="button" onClick={() => go("instalar")} style={{ flex: 1, minWidth: 0, border: 0, padding: 0, background: "transparent", color: T.ink, font: "inherit", textAlign: "left", cursor: "pointer", display: "flex", flexDirection: "column", gap: 1 }}>
        <span style={{ fontSize: 14.5, fontWeight: 700 }}>Tenela en la pantalla de inicio</span>
        <span style={{ fontSize: 12.5, color: T.ink2 }}>Se abre como una app y te llegan los avisos. <b style={{ color: T.acc.text }}>Ver cómo</b></span>
      </button>
      <button type="button" aria-label="Ocultar" onClick={ocultar} style={{ flex: "none", width: 36, height: 36, border: 0, borderRadius: "50%", background: "transparent", color: T.ink2, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}><Ico d={I.x} size={16} sw={2.4} /></button>
    </div>
  );
  const head = <><RootHead title={`Hola, ${yo.nombre.split(" ")[0]}`} />{aviso}</>;
  if (vacio) return (
    <>
      {head}
      <section aria-labelledby="iv-t" style={{ marginTop: 24, padding: "28px 22px", borderRadius: 26, background: T.surf, display: "flex", flexDirection: "column", alignItems: "center", gap: 12, textAlign: "center" }}>
        <span aria-hidden="true" style={{ width: 68, height: 68, borderRadius: 22, background: T.acc.tint, color: T.acc.c, display: "flex", alignItems: "center", justifyContent: "center" }}><Ico d={I.users} size={34} /></span>
        <h2 id="iv-t" style={{ margin: 0, fontFamily: DISP, fontSize: 24, fontWeight: 800, letterSpacing: "-0.02em", lineHeight: 1.15 }}>Todavía no compartís gastos con nadie</h2>
        <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.5, color: T.ink2 }}>Armá un grupo para un viaje, la casa o las juntadas, o sumá a un amigo para dividir un gasto suelto.</p>
        <Btn id="crear-grupo" onClick={() => go("nuevo-grupo")} style={{ width: "100%", minHeight: 50, marginTop: 6 }}>Crear un grupo</Btn>
        <Btn kind="soft" id="agregar-amigo" onClick={() => go("invitar-amigo")} style={{ width: "100%", minHeight: 50 }}>Agregar un amigo</Btn>
      </section>
      <div style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: "14px 16px", borderRadius: 20, background: T.surf }}>
        <span aria-hidden="true" style={{ flex: "none", width: 32, height: 32, borderRadius: 10, background: T.surf2, color: T.ink2, display: "flex", alignItems: "center", justifyContent: "center" }}><Ico d={I.link} size={16} sw={2.2} /></span>
        <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.45, color: T.ink2 }}><b style={{ color: T.ink }}>¿Te invitaron?</b> Abrí el link que te mandaron y entrás directo al grupo.</p>
      </div>
    </>
  );
  const { teDeben, debes, neto } = m.totales;
  const otras = Object.entries(m.otras);
  const rowGrupo = (g, i, arr) => {
    const r = m.resumen[g.id], s = r.saldos[m.yo] || 0, p = parteTxt(s, g.moneda), act = m.activos(g);
    const u = m.ultimo[g.id];
    const quien = act.length === 2 ? `Con ${m.nombreReal(act.find((x) => x !== m.yo))}` : `${act.length} personas`;
    return <Row key={g.id} data={g.id} ic={<GrupoTile g={g} />} title={g.nombre} sub={`${quien}${u ? ` · ${ultimoGasto(u.fecha)}` : " · sin gastos"}`} top={p.top} val={p.val} kind={p.kind} last={i === arr.length - 1} onClick={() => go(`g/${g.id}`)} />;
  };
  return (
    <>
      {head}
      <Saldo id="saldo-total" label={neto > 0 ? "En total te deben" : neto < 0 ? "En total debés" : otras.length ? "En pesos estás a mano" : "Estás a mano con todos"} monto={neto}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 8 }}>
          <div style={{ padding: "10px 12px", borderRadius: 14, background: T.surf, display: "flex", flexDirection: "column", gap: 1 }}><span style={{ fontSize: 12, fontWeight: 600, color: T.pos.fg }}>Te deben</span><span id="te-deben" style={{ fontSize: 16, fontWeight: 700 }}>{plata(teDeben)}</span></div>
          <div style={{ padding: "10px 12px", borderRadius: 14, background: T.surf, display: "flex", flexDirection: "column", gap: 1 }}><span style={{ fontSize: 12, fontWeight: 600, color: T.neg.fg }}>Debés</span><span id="debes" style={{ fontSize: 16, fontWeight: 700 }}>{plata(debes)}</span></div>
        </div>
        {otras.length > 0 && <span style={{ fontSize: 12.5, color: T.ink2, marginTop: 6 }}>En otras monedas: {otras.flatMap(([mo, o]) => [o.teDeben && `te deben ${plata(o.teDeben, mo)}`, o.debes && `debés ${plata(o.debes, mo)}`]).filter(Boolean).join(" · ")}</span>}
      </Saldo>
      <Section title="Grupos" link="Nuevo grupo" onLink={() => go("nuevo-grupo")} id="lista-grupos">
        {m.visibles.length ? m.visibles.map(rowGrupo) : <p style={{ margin: 0, padding: "16px 0", fontSize: 14, color: T.muted }}>No tenés grupos activos.</p>}
      </Section>
      {m.pares.length > 0 && (
        <Section title="Sin grupo" id="sin-grupo">
          {m.pares.map((g, i, arr) => {
            const otro = m.otroDe(g), s = m.resumen[g.id].saldos[m.yo] || 0, p = parteTxt(s, g.moneda, true);
            const gs = m.gastos.filter((x) => x.groupId === g.id).sort((a, b) => (a.fecha < b.fecha ? 1 : -1));
            return <Row key={g.id} data={g.id} ic={avIc(otro)} title={m.nombreReal(otro)} sub={gs.length ? lista(gs.slice(0, 2).map((x) => x.descripcion)) + (gs.length > 2 ? "…" : "") : "Todavía sin gastos"} top={p.top} val={p.val} kind={p.kind} last={i === arr.length - 1} onClick={() => go(`a/${otro}`)} />;
          })}
        </Section>
      )}
      {m.archivados.length > 0 && <button type="button" onClick={() => go("archivados")} style={{ alignSelf: "center", border: 0, background: "transparent", color: T.muted, font: "inherit", fontSize: 13.5, fontWeight: 600, padding: 8, cursor: "pointer" }}>Ver grupos archivados ({m.archivados.length})</button>}
    </>
  );
}
export function Archivados() {
  const { m, go, back } = useApp();
  return (
    <>
      <PushHead back="Inicio" onBack={() => back("")} />
      <h1 style={{ margin: 0, fontFamily: DISP, fontSize: 30, fontWeight: 800, letterSpacing: "-0.03em" }}>Archivados</h1>
      <Section note="Los grupos archivados no aparecen en Inicio. Sus gastos y saldos siguen guardados; podés desarchivarlos desde sus ajustes.">
        {m.archivados.map((g, i, a) => { const p = parteTxt(m.resumen[g.id].saldos[m.yo] || 0, g.moneda); return <Row key={g.id} ic={<GrupoTile g={g} />} title={g.nombre} sub={`${m.activos(g).length} personas`} top={p.top} val={p.val} kind={p.kind} last={i === a.length - 1} onClick={() => go(`g/${g.id}`)} />; })}
      </Section>
    </>
  );
}

/* ---- 16 · Amigos ---- */
export function Amigos() {
  const { T, m, go } = useApp();
  const sub = (a) => (a.comunes.length ? `En ${lista(a.comunes.map((g) => g.nombre))}` : "Sin grupo");
  const sec = (title, l, kind) => l.length > 0 && (
    <Section title={title} key={title}>
      {l.map((a, i) => { const p = parteTxt(a.saldo.monto, a.saldo.moneda, true); return <Row key={a.id} data={a.id} ic={avIc(a.id)} title={a.nombre} sub={sub(a)} top={p.top} val={p.val} kind={kind} last={i === l.length - 1} onClick={() => go(`a/${a.id}`)} />; })}
    </Section>
  );
  return (
    <>
      <RootHead title="Amigos" btn="Agregar" btnId="amigos-agregar" onBtn={() => go("invitar-amigo")} />
      {!m.amigos.length && <Card pad="18px"><p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.5, color: T.ink2 }}>Todavía no tenés amigos en Vaquita. Tocá <b>Agregar</b> y mandales el link, o invitalos a un grupo.</p></Card>}
      {sec("Te deben", m.amigos.filter((a) => a.saldo.monto > 0), "pos")}
      {sec("Debés", m.amigos.filter((a) => a.saldo.monto < 0), "neg")}
      {sec("A mano", m.amigos.filter((a) => !a.saldo.monto), "muted")}
    </>
  );
}

/* ---- 17 · Un amigo ---- */
export function Amigo({ uid }) {
  const { T, m, go, back, api, toast, st } = useApp();
  const a = m.amigos.find((x) => x.id === uid);
  if (!a) return <><PushHead back="Amigos" onBack={() => back("amigos")} /><Note>Esa persona ya no comparte grupos con vos.</Note></>;
  const n1 = a.nombre.split(" ")[0];
  const grupos = Object.keys(a.porGrupo).map((gid) => m.gById[gid]).filter(Boolean);
  const ngr = a.comunes.length;
  // Saldo principal (pesos si hay); lo que haya en otras monedas va aparte, porque no se mezcla
  const { moneda: mon, monto: sal, resto } = a.saldo;
  const enMon = grupos.filter((g) => g.moneda === mon && a.porGrupo[g.id]);
  const extra = resto.map(([mo, v]) => `${v > 0 ? "te debe" : "le debés"} ${plata(Math.abs(v), mo)}`).join(" y ");
  const label = sal > 0 ? `${n1} te debe` : sal < 0 ? `Le debés a ${n1}` : `Estás a mano con ${n1}`;
  const sub = (enMon.length > 1 ? `Sumando lo de ${enMon.length === 2 ? "los dos" : `los ${enMon.length}`} grupos` : enMon.length === 1 ? (enMon[0].par ? "Sin grupo" : `En ${enMon[0].nombre}`) : "") + (extra ? ` · además ${extra}` : "");
  const compensa = sal !== 0 && enMon.some((g) => a.porGrupo[g.id] > 0) && enMon.some((g) => a.porGrupo[g.id] < 0);
  const comp = m.gastos.filter((g) => { const ids = [...g.pagos.map((p) => p.userId), ...g.reparto.partes.map((p) => p.userId)]; return ids.includes(uid) && ids.includes(m.yo); })
    .filter((g) => entreDos(g, m.yo, uid) !== 0).sort((x, y) => (x.fecha < y.fecha ? 1 : x.fecha > y.fecha ? -1 : y.creado - x.creado)).slice(0, 8);
  const recordar = async () => { const r = await api("recordar", { userId: uid }); if (r) toast(`Le mandamos un recordatorio a ${n1}.`); };
  const recuperar = async () => { const r = await api("linkDispositivo", { userId: uid }); if (r) go(`dispositivo?code=${r.code}&para=${uid}`); };
  return (
    <>
      <PushHead back="Amigos" onBack={() => back("amigos")} />
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <Avatar uid={uid} size={60} />
        <div style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
          <h1 style={{ margin: 0, fontFamily: DISP, fontSize: 30, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1 }}>{a.nombre}</h1>
          <span style={{ fontSize: 13.5, color: T.muted }}>{ngr ? `En ${ngr === 1 ? "1 grupo" : `${ngr} grupos`} con vos` : "Sin grupos en común"}</span>
        </div>
      </div>
      <Saldo id="saldo-amigo" label={label} monto={sal} moneda={mon} sub={sal ? sub : ""} />
      <div style={{ display: "grid", gridTemplateColumns: sal > 0 ? "1.3fr 1fr" : "1fr", gap: 8, marginTop: -4 }}>
        {sal > 0 && <Btn id="me-pago" onClick={() => go(`pagar?u=${uid}&de=${uid}&mon=${mon}`)} style={{ minHeight: 48, fontSize: 15 }}>{n1} me pagó</Btn>}
        {sal > 0 && <Btn kind="surf" id="recordarle" icon={I.bell} onClick={recordar} style={{ minHeight: 48, fontSize: 15 }}>Recordarle</Btn>}
        {sal < 0 && <Btn id="registrar-pago" onClick={() => go(`pagar?u=${uid}&de=${m.yo}&mon=${mon}`)} style={{ minHeight: 48, fontSize: 15 }}>Registrar pago</Btn>}
        {!sal && <Btn kind="surf" icon={I.plus} onClick={() => go(`nuevo-gasto?a=${uid}`)} style={{ minHeight: 48, fontSize: 15 }}>Agregar un gasto con {n1}</Btn>}
      </div>
      {grupos.length > 0 && (
        <Section title="Por grupo" note={compensa ? `Se compensan entre grupos: con un solo pago de ${plata(Math.abs(sal), mon)} quedan a mano en ${enMon.length === 2 ? "los dos" : "todos"}.` : ""}>
          {grupos.map((g, i) => {
            const v = a.porGrupo[g.id];
            return <Row key={g.id} ic={g.par ? avIc(uid) : <GrupoTile g={g} />} title={g.par ? "Sin grupo" : g.nombre} sub={v > 0 ? `${n1} te debe` : "Vos le debés"} val={plata(v, g.moneda, true)} kind={v > 0 ? "pos" : "neg"} last={i === grupos.length - 1} onClick={() => go(`g/${g.id}/saldos/${m.yo}`)} />;
          })}
        </Section>
      )}
      {comp.length > 0 && (
        <Section title={`Últimos gastos con ${n1}`}>
          {comp.map((g, i) => {
            const gr = m.gById[g.groupId], v = entreDos(g, m.yo, uid), p = parteTxt(v, gr.moneda, true);
            const quien = g.pagos.length > 1 ? "pagaron varios" : g.pagos[0].userId === m.yo ? "pagaste vos" : `pagó ${m.nombreReal(g.pagos[0].userId)}`;
            return <Row key={g.id} ic={<Tile d={CAT_ICON[g.categoria] || I.ticket} />} title={g.descripcion} sub={`${gr.par ? "Sin grupo" : gr.nombre} · ${quien} · ${ddmm(g.fecha)}`} top={p.top} val={p.val} kind={p.kind} last={i === comp.length - 1} onClick={() => go(`x/${g.id}`)} />;
          })}
        </Section>
      )}
      {sal !== 0 && <Btn kind="ghost" icon={I.plus} onClick={() => go(`nuevo-gasto?a=${uid}`)} style={{ minHeight: 44, fontSize: 15 }}>Agregar un gasto con {n1}</Btn>}
      {st.yo.admin && <button type="button" id="recuperar" onClick={recuperar} style={{ alignSelf: "center", border: 0, background: "transparent", color: T.muted, font: "inherit", fontSize: 13, fontWeight: 600, padding: 8, cursor: "pointer" }}>¿{n1} perdió el acceso? Mandale un link para volver a entrar</button>}
    </>
  );
}

/* ---- 20 · Actividad ---- */
export function textoEvento(e, m) {
  const yo = m.yo, actor = e.actor === yo, quien = actor ? "" : m.nombreReal(e.actor), d = e.data || {};
  const v = (vos, otro) => (actor ? vos : `${quien} ${otro}`);
  switch (e.tipo) {
    case "gasto": {
      const acc = { agregó: ["Agregaste", "agregó"], editó: ["Editaste", "editó"], eliminó: ["Eliminaste", "eliminó"], restauró: ["Recuperaste", "recuperó"] }[d.accion] || ["Cambiaste", "cambió"];
      return v(`${acc[0]} “${d.descripcion}”`, `${acc[1]} “${d.descripcion}”`);
    }
    case "comentario": return v(`Comentaste en “${d.descripcion}”`, `comentó en “${d.descripcion}”`);
    case "pago": {
      const mon = m.gById[e.groupId].moneda, monto = plata(d.monto, mon);
      if (d.a === yo) return `${m.nombreReal(d.de)} te pagó ${monto}`;
      if (d.de === yo) return `Le pagaste ${monto} a ${m.nombreReal(d.a)}`;
      return `${m.nombreReal(d.de)} le pagó ${monto} a ${m.nombreReal(d.a)}`;
    }
    case "pago-deshecho": return v(`Deshiciste un pago de ${plata(d.monto, m.gById[e.groupId].moneda)}`, `deshizo un pago de ${plata(d.monto, m.gById[e.groupId].moneda)}`);
    case "unido": return v("Te sumaste al grupo", "se sumó al grupo");
    case "salio": return v("Saliste del grupo", "salió del grupo");
    case "creado": return v("Creaste el grupo", "creó el grupo");
    case "archivado": return v(d.archivado ? "Archivaste el grupo" : "Desarchivaste el grupo", d.archivado ? "archivó el grupo" : "desarchivó el grupo");
    case "amistad": { const otro = d.a === yo ? d.b : d.a; return `${m.nombreReal(otro)} y vos ya pueden compartir gastos`; }
    default: return v("Hiciste un cambio", "hizo un cambio");
  }
}
export function Actividad() {
  const { T, m, go, marcarLeido } = useApp();
  const [visto] = useState(m.st.leido);
  useEffect(() => { const max = m.eventos.length ? m.eventos[0].id : 0; if (max > m.st.leido) marcarLeido(max); }, [m.eventos.length && m.eventos[0].id]);
  const dias = [];
  m.eventos.slice(0, 150).forEach((e) => { const iso = new Date(e.creado - 0).toLocaleDateString("sv-SE"); const d = dias[dias.length - 1]; if (d && d.iso === iso) d.l.push(e); else dias.push({ iso, l: [e] }); });
  return (
    <>
      <RootHead title="Actividad" />
      {!dias.length && <Card pad="18px"><p style={{ margin: 0, fontSize: 14.5, color: T.ink2 }}>Acá vas a ver los gastos, pagos y comentarios de tus grupos.</p></Card>}
      {dias.map((d) => (
        <Section key={d.iso} title={diaTitulo(d.iso)}>
          {d.l.map((e, i) => {
            const g = m.gById[e.groupId], gasto = e.tipo === "gasto" || e.tipo === "comentario" ? m.st.gastos.find((x) => x.id === e.ref) : null;
            const lugar = g.par ? `Con ${m.nombreReal(m.otroDe(g))}` : g.nombre;
            const sub = e.tipo === "comentario" ? `“${e.data.texto}” · ${hora(e.creado)}` : `${lugar} · ${hora(e.creado)}`;
            const p = gasto && !gasto.eliminado && e.tipo === "gasto" && e.data.accion !== "eliminó" ? parteTxt(V.miParte(gasto, m.yo), g.moneda, g.par) : null;
            const nuevo = e.id > visto && e.actor !== m.yo;
            return <Row key={e.id} data={String(e.id)} ic={avIc(e.actor)} title={textoEvento(e, m)} sub={sub} top={p && p.kind !== "muted" ? p.top : ""} val={p && p.kind !== "muted" ? p.val : ""} kind={p && p.kind}
              bold={nuevo} dot={nuevo} last={i === d.l.length - 1} onClick={() => (gasto && !gasto.eliminado ? go(`x/${gasto.id}`) : g.par ? go(`a/${m.otroDe(g)}`) : go(`g/${g.id}`))} />;
          })}
        </Section>
      ))}
    </>
  );
}

/* ---- 8 y 9 · Grupo ---- */
export function Grupo({ gid, tab }) {
  const { T, m, go, back } = useApp();
  const g = m.gById[gid];
  if (!g) return <><PushHead back="Inicio" onBack={() => back("")} /><Note>Ya no sos parte de ese grupo.</Note></>;
  if (g.par) { setTimeout(() => go(`a/${m.otroDe(g)}`, { replace: true }), 0); return null; }
  const r = m.resumen[gid], mio = r.saldos[m.yo] || 0, act = m.activos(g);
  const nombres = [m.yo, ...act.filter((u) => u !== m.yo)];
  return (
    <>
      <PushHead back="Inicio" onBack={() => back("")} action="Ajustes del grupo" actionD={I.gear} onAction={() => go(`g/${gid}/ajustes`)} />
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <GrupoTile g={g} size={56} icon={28} />
        <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 6 }}>
          <h1 style={{ margin: 0, fontFamily: DISP, fontSize: 28, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1 }}>{g.nombre}</h1>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ display: "flex", flex: "none" }}>{nombres.slice(0, 5).map((u) => <Avatar key={u} uid={u} size={24} ring={T.page} style={{ marginRight: -6, fontSize: 10.5 }} />)}</span>
            <span style={{ marginLeft: 6, fontSize: 13, color: T.muted, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{lista(nombres.map(m.nombre))}</span>
          </div>
        </div>
      </div>
      <Saldo id="saldo-grupo" label={mio > 0 ? "En este grupo te deben" : mio < 0 ? "En este grupo debés" : "En este grupo estás a mano"} monto={mio} moneda={g.moneda} />
      <Seg tabs label="Grupo" value={tab} onChange={(v) => go(v === "gastos" ? `g/${gid}` : `g/${gid}/saldos`, { replace: true })} options={[{ value: "gastos", label: "Gastos" }, { value: "saldos", label: "Saldos" }]} />
      {tab === "gastos" ? <GrupoGastos g={g} r={r} /> : <GrupoSaldos g={g} r={r} />}
    </>
  );
}
function GrupoGastos({ g, r }) {
  const { T, m, go } = useApp();
  const items = [
    ...m.gastos.filter((x) => x.groupId === g.id).map((x) => ({ k: "g", x, fecha: x.fecha, t: x.creado })),
    ...m.pagos.filter((x) => x.groupId === g.id).map((x) => ({ k: "p", x, fecha: x.fecha, t: x.creado })),
  ].sort((a, b) => (a.fecha < b.fecha ? 1 : a.fecha > b.fecha ? -1 : b.t - a.t));
  const dias = [];
  items.forEach((it) => { const d = dias[dias.length - 1]; if (d && d.iso === it.fecha) d.l.push(it); else dias.push({ iso: it.fecha, l: [it] }); });
  if (!items.length) return <Card pad="18px"><p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.5, color: T.ink2 }}>Todavía no hay gastos. Tocá <b>+</b> para cargar el primero.</p></Card>;
  return (
    <>
      <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", padding: "0 4px", marginBottom: -6 }}>
        <span style={{ fontSize: 13.5, color: T.ink2 }}>Gastaron <b style={{ color: T.ink }}>{plata(r.total, g.moneda)}</b> en total</span>
        <span style={{ fontSize: 12.5, color: T.muted }}>{r.cantidad === 1 ? "1 gasto" : `${r.cantidad} gastos`}</span>
      </div>
      {dias.map((d) => (
        <Section key={d.iso} title={diaTitulo(d.iso)}>
          {d.l.map((it, i) => {
            const last = i === d.l.length - 1;
            if (it.k === "p") {
              const p = it.x, txt = p.a === m.yo ? `${m.nombreReal(p.de)} te pagó` : p.de === m.yo ? `Le pagaste a ${m.nombreReal(p.a)}` : `${m.nombreReal(p.de)} le pagó a ${m.nombreReal(p.a)}`;
              return <Row key={p.id} ic={<Tile d={I.cash} />} title={txt} sub={cap(p.metodo) + (p.original && m.pagos.filter((q) => q.lote === p.lote).length === 1 ? ` · ${plata(p.original.monto, p.original.moneda)}` : "")} val={plata(p.monto, g.moneda)} kind="muted" last={last} op={0.85} />;
            }
            const x = it.x, pt = parteTxt(V.miParte(x, m.yo), g.moneda);
            const quien = x.pagos.length > 1 ? `Pagaron ${lista(x.pagos.map((p) => m.nombreReal(p.userId)))}` : x.pagos[0].userId === m.yo ? "Pagaste vos" : `Pagó ${m.nombreReal(x.pagos[0].userId)}`;
            return <Row key={x.id} data={x.id} ic={<Tile d={CAT_ICON[x.categoria] || I.ticket} />} title={x.descripcion} sub={`${quien} · ${x.original ? plata(x.original.monto, x.original.moneda) : plata(x.monto, g.moneda)}`} top={pt.top} val={pt.val} kind={pt.kind} last={last} onClick={() => go(`x/${x.id}`)} />;
          })}
        </Section>
      ))}
    </>
  );
}
function GrupoSaldos({ g, r }) {
  const { T, m, go } = useApp();
  const act = m.activos(g);
  const ids = [...new Set([...act, ...Object.keys(r.saldos).filter((u) => r.saldos[u])])];
  const orden = ids.sort((a, b) => (r.saldos[b] || 0) - (r.saldos[a] || 0));
  const mio = V.desglose(g, m.gastos, m.pagos, m.yo);
  return (
    <>
      {mio.movs.length > 0 && (
        <section aria-labelledby="gs-yo" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <H2 id="gs-yo">De dónde sale tu saldo</H2>
          <CuentaSaldo g={g} u={m.yo} d={mio} onVer={() => go(`g/${g.id}/saldos/${m.yo}`)} />
        </section>
      )}
      <section aria-labelledby="gs-t" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <H2 id="gs-t">Quién le paga a quién</H2>
        <Card pad="0 16px" id="deudas">
          {!r.deudas.length && <p style={{ margin: 0, padding: "18px 0", fontSize: 14.5, color: T.ink2 }}>Están todos a mano.</p>}
          {r.deudas.map((d, i) => <Deuda key={`${d.de}>${d.a}`} g={g} d={d} last={i === r.deudas.length - 1} />)}
        </Card>
      </section>
      <Section title="Saldo de cada uno" id="saldos-personas" note="Tocá a una persona para ver de dónde sale su saldo.">
        {orden.map((u, i) => {
          const v = r.saldos[u] || 0, yo = u === m.yo;
          return <Row key={u} data={u} ic={<Avatar uid={u} size={40} />} title={m.nombre(u)} top={v > 0 ? (yo ? "te deben" : "le deben") : v < 0 ? (yo ? "debés" : "debe") : ""} val={v ? plata(Math.abs(v), g.moneda) : "a mano"}
            kind={v > 0 ? "pos" : v < 0 ? "neg" : "muted"} chev last={i === orden.length - 1} onClick={() => go(`g/${g.id}/saldos/${u}`)} />;
        })}
      </Section>
      <Note>{g.simplificar === false ? "Cada uno le paga directo a quien puso la plata. Para que haya menos pagos, prendé \"Simplificar deudas\" en los ajustes del grupo." : "Simplificamos las deudas para que haya menos pagos: puede tocarte pagarle a alguien que no puso tu gasto, pero el total es el mismo. Se puede apagar en los ajustes del grupo."}</Note>
    </>
  );
}

// Una deuda y su porqué: los gastos (con título y quién pagó) que la forman
function Deuda({ g, d, last }) {
  const { T, m, go } = useApp();
  const conmigo = d.a === m.yo || d.de === m.yo, mon = g.moneda;
  const [abierta, setAbierta] = useState(conmigo);
  const txt = d.a === m.yo ? `${m.nombreReal(d.de)} te paga` : d.de === m.yo ? `Le pagás a ${m.nombreReal(d.a)}` : `${m.nombreReal(d.de)} le paga a ${m.nombreReal(d.a)}`;
  const q = V.porQueDebe(g, m.gastos, m.pagos, d);
  const linea = (k, tit, sub, v, onClick) => {
    const Tag = onClick ? "button" : "div";
    return (
      <Tag key={k} type={onClick ? "button" : undefined} onClick={onClick} style={{ width: "100%", display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, padding: "9px 0", border: 0, background: "transparent", color: T.ink, font: "inherit", textAlign: "left", cursor: onClick ? "pointer" : "default" }}>
        <span style={{ minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
          <span style={{ fontSize: 14.5, fontWeight: 600, overflowWrap: "anywhere" }}>{tit}</span>
          <span style={{ fontSize: 12.5, lineHeight: 1.4, color: T.muted }}>{sub}</span>
        </span>
        <span style={{ flex: "none", fontSize: 14.5, fontWeight: 700, whiteSpace: "nowrap" }}>{plata(v, mon, true)}</span>
      </Tag>
    );
  };
  const mov = ({ tipo, x, v }) => {
    if (tipo === "pago") return linea(x.id, x.de === m.yo ? `Le pagaste a ${m.nombreReal(x.a)}` : x.a === m.yo ? `${m.nombreReal(x.de)} te pagó` : `${m.nombreReal(x.de)} le pagó a ${m.nombreReal(x.a)}`, "Pago", v);
    // A quién le corresponde la parte: si suma, al que debe; si resta, al que cobra
    const u = v > 0 ? d.de : d.a, parte = V.partes(x)[u] || 0;
    const toca = x.pagos.length === 1 ? ` · ${u === m.yo ? "te toca" : `a ${m.nombreReal(u)} le toca`} ${plata(parte, mon)}` : "";
    return linea(x.id, x.descripcion, `${quienPuso(x, m)} ${plata(x.monto, mon)}${toca}`, v, () => go(`x/${x.id}`));
  };
  const terceros = [...new Set([...m.activos(g), ...Object.keys(m.resumen[g.id].saldos).filter((u) => m.resumen[g.id].saldos[u])])].filter((u) => u !== d.de && u !== d.a);
  const conQuien = terceros.length <= 2 ? lista(terceros.map(m.nombre)) : "el resto del grupo";
  return (
    <div data-deuda={`${d.de}>${d.a}`} style={{ borderBottom: last ? 0 : `1px solid ${T.line}` }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, minHeight: 64 }}>
        <Avatar uid={d.de} size={34} />
        <Ico d={I.arrow} size={16} sw={2.4} color={T.muted} style={{ flex: "none" }} />
        <Avatar uid={d.a} size={34} />
        <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 1 }}>
          <span style={{ fontSize: 14.5, fontWeight: 600 }}>{txt}</span>
          <span style={{ fontSize: 15, fontWeight: 700, color: d.a === m.yo ? T.pos.fg : d.de === m.yo ? T.neg.fg : T.ink }}>{plata(d.monto, mon)}</span>
        </span>
        {conmigo && <button type="button" onClick={() => go(`pagar?u=${d.a === m.yo ? d.de : d.a}&de=${d.de}&g=${g.id}&monto=${d.monto}`)}
          style={{ flex: "none", minHeight: 34, padding: "0 12px", border: 0, borderRadius: 17, background: T.acc.tint, color: T.acc.text, font: "inherit", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>{d.a === m.yo ? "Me pagó" : "Registrar pago"}</button>}
      </div>
      <button type="button" className="por-que" aria-expanded={abierta} onClick={() => setAbierta(!abierta)} style={{ minHeight: 36, marginTop: -8, marginBottom: 6, display: "flex", alignItems: "center", gap: 4, padding: 0, border: 0, background: "transparent", color: T.acc.text, font: "inherit", fontSize: 13.5, fontWeight: 700, cursor: "pointer" }}>
        {abierta ? "Ocultar el detalle" : "Ver por qué"}<Ico d={I.down} size={15} sw={2.4} style={{ transform: abierta ? "rotate(180deg)" : "none" }} />
      </button>
      {abierta && (
        <div className="detalle-deuda" style={{ margin: "0 0 14px", padding: "4px 12px", borderRadius: 14, background: T.surf2 }}>
          {V.porDia(q.movs).map((x) => (
            <div key={x.fecha}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "10px 0 2px", fontSize: 12.5, fontWeight: 700, color: T.ink2 }}><span>{diaTitulo(x.fecha)}</span><span style={{ whiteSpace: "nowrap" }}>van {plata(x.acum, mon)}</span></div>
              {x.movs.map(mov)}
            </div>
          ))}
          {q.otros !== 0 && linea("otros", `Cuentas con ${conQuien}`, q.otros > 0 ? "Al simplificar, parte de lo que se debía con otros se paga acá" : "Al simplificar, parte de esta deuda se paga con otros", q.otros)}
          <div style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "10px 0", borderTop: `1px solid ${T.line2}`, fontSize: 14.5, fontWeight: 700 }}><span>Total</span><span>{plata(d.monto, mon)}</span></div>
        </div>
      )}
    </div>
  );
}
const quienPuso = (x, m) => (x.pagos.length > 1 ? `Pagaron ${lista(x.pagos.map((p) => (p.userId === m.yo ? "vos" : m.nombreReal(p.userId))))}` : x.pagos[0].userId === m.yo ? "Pagaste vos" : `Pagó ${m.nombreReal(x.pagos[0].userId)}`);

// La cuenta de una persona, renglón por renglón, hasta llegar al saldo
function CuentaSaldo({ g, u, d, onVer }) {
  const { T, m } = useApp();
  const yo = u === m.yo, mon = g.moneda;
  const filas = [[yo ? "Pusiste en gastos" : "Puso en gastos", d.puso, ""], [yo ? "Tu parte de los gastos" : "Su parte de los gastos", d.toca, "−"],
    d.pago && [yo ? "Pagos que hiciste" : "Pagos que hizo", d.pago, "+"], d.recibio && [yo ? "Pagos que recibiste" : "Pagos que recibió", d.recibio, "−"]].filter(Boolean);
  const c = d.saldo > 0 ? T.pos.fg : d.saldo < 0 ? T.neg.fg : T.ink;
  const fin = d.saldo > 0 ? (yo ? "Te deben" : "Le deben") : d.saldo < 0 ? (yo ? "Debés" : "Debe") : "A mano";
  return (
    <Card pad="6px 16px" id="cuenta-saldo">
      {filas.map(([l, v, sg]) => (
        <div key={l} style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "9px 0", fontSize: 15 }}>
          <span style={{ color: T.ink2 }}>{l}</span><span style={{ fontWeight: 600, whiteSpace: "nowrap" }}>{sg && `${sg} `}{plata(v, mon)}</span>
        </div>
      ))}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12, padding: "12px 0", borderTop: `1px solid ${T.line2}`, fontSize: 16, fontWeight: 700, color: c }}>
        <span>{fin}</span><span style={{ fontSize: 18, whiteSpace: "nowrap" }}>{plata(Math.abs(d.saldo), mon)}</span>
      </div>
      {onVer && <button type="button" id="ver-desglose" onClick={onVer} style={{ width: "100%", minHeight: 46, display: "flex", alignItems: "center", justifyContent: "space-between", padding: 0, border: 0, borderTop: `1px solid ${T.line}`, background: "transparent", color: T.acc.text, font: "inherit", fontSize: 14.5, fontWeight: 700, cursor: "pointer" }}>Ver día por día<Ico d={I.right} size={16} sw={2.4} /></button>}
    </Card>
  );
}

/* ---- Desglose del saldo de una persona en un grupo ---- */
export function Desglose({ gid, uid }) {
  const { T, m, go, back } = useApp();
  const g = m.gById[gid];
  if (!g || !g.miembros.some((x) => x.userId === uid)) return <><PushHead back="Inicio" onBack={() => back("")} /><Note>No encontramos ese saldo.</Note></>;
  const d = V.desglose(g, m.gastos, m.pagos, uid), r = m.resumen[gid], yo = uid === m.yo, mon = g.moneda;
  const deudas = r.deudas.filter((x) => x.de === uid || x.a === uid);
  const fila = (it, i, l) => {
    const x = it.x, p = { val: plata(it.v, mon, true), kind: it.v > 0 ? "pos" : it.v < 0 ? "neg" : "muted" };
    if (it.tipo === "pago") {
      const otro = x.de === uid ? x.a : x.de, n = otro === m.yo ? "vos" : m.nombreReal(otro);
      const t = x.de === uid ? (yo ? `Le pagaste a ${n}` : otro === m.yo ? "Te pagó" : `Le pagó a ${n}`) : yo ? `${n} te pagó` : otro === m.yo ? "Le pagaste" : `${n} le pagó`;
      return <Row key={x.id} ic={<Tile d={I.cash} />} title={t} sub="Pago" val={p.val} kind={p.kind} last={i === l.length - 1} />;
    }
    const partes = [`${quienPuso(x, m)} ${plata(x.monto, mon)}`, it.toca ? `${yo ? "te toca" : "le toca"} ${plata(it.toca, mon)}` : `no participa${yo ? "s" : ""}`].join(" · ");
    return <Row key={x.id} data={x.id} ic={<Tile d={CAT_ICON[x.categoria] || I.ticket} />} title={x.descripcion} sub={partes} val={p.val} kind={p.kind} last={i === l.length - 1} onClick={() => go(`x/${x.id}`)} />;
  };
  return (
    <>
      <PushHead back={g.par ? m.nombreReal(m.otroDe(g)) : g.nombre} onBack={() => back(g.par ? `a/${m.otroDe(g)}` : `g/${gid}/saldos`)} />
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <Avatar uid={uid} size={52} />
        <div style={{ display: "flex", flexDirection: "column", gap: 3, minWidth: 0 }}>
          <h1 style={{ margin: 0, fontFamily: DISP, fontSize: 28, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.05 }}>{yo ? "Tu saldo" : `Saldo de ${m.nombreReal(uid)}`}</h1>
          <span style={{ fontSize: 13.5, color: T.muted }}>{g.par ? `Con ${m.nombreReal(m.otroDe(g))}, sin grupo` : `En ${g.nombre}`}</span>
        </div>
      </div>
      <CuentaSaldo g={g} u={uid} d={d} />
      {deudas.length > 0 && (
        <Section title="Cómo se salda" id="como-salda" note={g.simplificar === false ? "" : "Es el mismo saldo, repartido para que en el grupo haya menos pagos."}>
          {deudas.map((x, i) => <Deuda key={`${x.de}>${x.a}`} g={g} d={x} last={i === deudas.length - 1} />)}
        </Section>
      )}
      <section id="gasto-por-gasto" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 4, padding: "6px 4px 0" }}>
          <h2 style={{ margin: 0, fontFamily: DISP, fontSize: 22, fontWeight: 800, letterSpacing: "-0.02em" }}>Día por día</h2>
          <span style={{ fontSize: 13, lineHeight: 1.45, color: T.muted }}>{d.movs.length ? `En verde, lo que suma a ${yo ? "tu" : "su"} favor; en rojo, lo que resta. Empieza por el primer día.` : yo ? "Todavía no participás de ningún gasto." : "Todavía no participa de ningún gasto."}</span>
        </div>
        {V.porDia(d.movs).map((x) => (
          <Section key={x.fecha} title={diaTitulo(x.fecha)}>
            {x.movs.map(fila)}
            <div data-dia={x.fecha} style={{ display: "flex", justifyContent: "space-between", gap: 12, padding: "11px 0", borderTop: `1px solid ${T.line2}`, fontSize: 13.5 }}>
              <span style={{ color: T.ink2 }}>Ese día: <b style={{ color: T.ink, whiteSpace: "nowrap" }}>{plata(x.total, mon, true)}</b></span>
              <span style={{ fontWeight: 700, textAlign: "right", color: x.acum > 0 ? T.pos.fg : x.acum < 0 ? T.neg.fg : T.muted }}>{x.acum ? `${x.acum > 0 ? (yo ? "Te debían" : "Le debían") : yo ? "Debías" : "Debía"} ${plata(Math.abs(x.acum), mon)}` : "A mano"}</span>
            </div>
          </Section>
        ))}
      </section>
    </>
  );
}

/* ---- 10 · Ajustes del grupo ---- */
export function GrupoAjustes({ gid }) {
  const { T, m, go, back, api, toast } = useApp();
  const g = m.gById[gid];
  const [nombre, setNombre] = useState(g ? g.nombre : "");
  const [moneda, setMoneda] = useState(false);
  const [conf, setConf] = useState(null);
  if (!g) return <><PushHead back="Inicio" onBack={() => back("")} /><Note>Ya no sos parte de ese grupo.</Note></>;
  const r = m.resumen[gid], act = m.activos(g);
  const sub = (mb) => mb.userId === m.yo ? (mb.via === "creo" ? "Creaste el grupo" : mb.via === "link" ? "Te sumaste con el link" : `Te agregó ${m.nombreReal(mb.invitadoPor)}`)
    : mb.via === "creo" ? "Creó el grupo" : mb.via === "link" ? "Se sumó con el link" : mb.invitadoPor === m.yo ? "Lo agregaste vos" : `Lo agregó ${m.nombreReal(mb.invitadoPor)}`;
  const edit = (a) => api("grupoEditar", { id: gid, ...a });
  const mio = r.saldos[m.yo] || 0;
  const salir = async () => { const x = await api("grupoSalir", { id: gid }); if (x) { toast(`Saliste de ${g.nombre}.`); go("", { replace: true }); } };
  const archivar = async () => { const x = await edit({ archivado: !g.archivado }); if (x) { setConf(null); toast(g.archivado ? "Grupo desarchivado." : "Grupo archivado. Lo ves en Inicio, abajo de todo."); if (!g.archivado) go("", { replace: true }); } };
  return (
    <>
      <PushHead back={g.nombre} onBack={() => back(`g/${gid}`)} />
      <h1 style={{ margin: 0, fontFamily: DISP, fontSize: 30, fontWeight: 800, letterSpacing: "-0.03em" }}>Ajustes del grupo</h1>
      <Field id="ga-n" label="Nombre" value={nombre} onChange={setNombre} onBlur={() => { if (nombre.trim() && nombre.trim() !== g.nombre) edit({ nombre }); else setNombre(g.nombre); }} />
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <span style={{ padding: "0 4px", fontSize: 13, fontWeight: 600, color: T.muted }}>Color</span>
        <Swatches value={g.color} onChange={(c) => edit({ color: c })} />
      </div>
      <Section title="Integrantes" id="integrantes">
        {g.miembros.filter((mb) => !mb.salio).sort((a, b) => (a.userId === m.yo ? -1 : b.userId === m.yo ? 1 : (r.saldos[b.userId] || 0) - (r.saldos[a.userId] || 0))).map((mb) => {
          const v = r.saldos[mb.userId] || 0;
          return <Row key={mb.userId} ic={avIc(mb.userId)} title={m.nombre(mb.userId)} sub={sub(mb)} top={v > 0 ? "le deben" : v < 0 ? "debe" : ""} val={v ? plata(Math.abs(v), g.moneda) : "a mano"} kind={v > 0 ? "pos" : v < 0 ? "neg" : "muted"} onClick={mb.userId === m.yo ? undefined : () => go(`a/${mb.userId}`)} />;
        })}
        <Row id="invitar-alguien" ic={<Tile d={I.plus} bg={T.acc.tint} fg={T.acc.text} />} title="Invitar a alguien" sub="Con un link o un QR" tfg={T.acc.text} bold chev last onClick={() => go(`g/${gid}/invitar`)} />
      </Section>
      {g.miembros.some((mb) => mb.salio) && <Note style={{ marginTop: -8 }}>También estuvieron: {lista(g.miembros.filter((mb) => mb.salio).map((mb) => m.nombreReal(mb.userId)))}.</Note>}
      <Section title="Opciones">
        <Row ic={<Tile d={I.arrow} />} title="Simplificar deudas" sub="Menos pagos: reacomodamos quién le paga a quién" right={<Switch label="Simplificar deudas" on={g.simplificar !== false} onChange={(v) => edit({ simplificar: v })} />} />
        <Row ic={<Tile d={I.ticket} />} title="Moneda" val={g.moneda} chev last onClick={() => setMoneda(true)} />
      </Section>
      <Card pad="0 16px">
        <button type="button" id="salir-grupo" disabled={!!mio} onClick={() => setConf("salir")} style={{ width: "100%", display: "flex", flexDirection: "column", justifyContent: "center", gap: 2, minHeight: 58, padding: "8px 0", border: 0, borderBottom: `1px solid ${T.line}`, background: "transparent", font: "inherit", textAlign: "left", opacity: mio ? 0.55 : 1, cursor: mio ? "default" : "pointer", color: T.ink }}>
          <span style={{ fontSize: 15, fontWeight: 700, color: mio ? T.muted : T.neg.fg }}>Salir del grupo</span>
          <span style={{ fontSize: 12.5, color: T.muted }}>{mio ? "Primero tenés que quedar a mano" : "Vas a seguir apareciendo en los gastos viejos"}</span>
        </button>
        <button type="button" id="archivar" onClick={() => (g.archivado ? archivar() : setConf("archivar"))} style={{ width: "100%", display: "flex", flexDirection: "column", justifyContent: "center", gap: 2, minHeight: 58, padding: "8px 0", border: 0, background: "transparent", font: "inherit", textAlign: "left", cursor: "pointer", color: T.ink }}>
          <span style={{ fontSize: 15, fontWeight: 700, color: g.archivado ? T.acc.text : T.neg.fg }}>{g.archivado ? "Desarchivar grupo" : "Archivar grupo"}</span>
          <span style={{ fontSize: 12.5, color: T.muted }}>{g.archivado ? "Vuelve a aparecer en Inicio" : "Lo ocultamos de Inicio; los gastos y saldos quedan"}</span>
        </button>
      </Card>
      {moneda && (
        <Sheet onClose={() => setMoneda(false)} label="Moneda">
          <SheetTitle>Moneda del grupo</SheetTitle>
          <div role="radiogroup" aria-label="Moneda">
            {[["ARS", "Pesos argentinos"], ["BRL", "Reales"], ["USD", "Dólares"], ["EUR", "Euros"]].map(([c, l], i) => (
              <button key={c} type="button" role="radio" aria-checked={g.moneda === c} onClick={() => { edit({ moneda: c }); setMoneda(false); }}
                style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, minHeight: 56, border: 0, borderBottom: i < 3 ? `1px solid ${T.line}` : 0, background: "transparent", color: T.ink, font: "inherit", fontSize: 16, fontWeight: g.moneda === c ? 700 : 500, textAlign: "left", cursor: "pointer" }}>
                <span style={{ width: 48, fontWeight: 700 }}>{c}</span><span style={{ flex: 1 }}>{l}</span>
                <span aria-hidden="true" style={{ width: 24, height: 24, boxSizing: "border-box", borderRadius: "50%", border: g.moneda === c ? `7px solid ${T.acc.btn}` : `2px solid ${T.faint}`, background: g.moneda === c ? T.sheet : "transparent" }} />
              </button>
            ))}
          </div>
          <Note>Cambia cómo se muestran los montos de este grupo; no convierte nada.</Note>
        </Sheet>
      )}
      {conf && (
        <Sheet alert onClose={() => setConf(null)} label={conf === "salir" ? "Salir del grupo" : "Archivar grupo"}>
          <SheetTitle>{conf === "salir" ? `¿Salir de “${g.nombre}”?` : `¿Archivar “${g.nombre}”?`}</SheetTitle>
          <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.5, color: T.ink2 }}>{conf === "salir" ? "Ya no vas a ver el grupo. Para volver, alguien te tiene que mandar el link de nuevo." : `Deja de aparecer en Inicio para ${act.length === 1 ? "vos" : `los ${act.length}`}. Los gastos y saldos quedan guardados y se puede desarchivar.`}</p>
          <Btn kind="danger" id="confirmar" onClick={conf === "salir" ? salir : archivar}>{conf === "salir" ? "Salir del grupo" : "Archivar grupo"}</Btn>
          <Btn kind="ghost" onClick={() => setConf(null)} style={{ minHeight: 48, marginTop: -6 }}>Cancelar</Btn>
        </Sheet>
      )}
    </>
  );
}

/* ---- 14 y 15 · Detalle del gasto ---- */
export function Gasto({ xid }) {
  const { T, m, st, go, back, api, toast, ticketUrl } = useApp();
  const x = st.gastos.find((g) => g.id === xid);
  const [borrar, setBorrar] = useState(false);
  const [coment, setComent] = useState("");
  const [hist, setHist] = useState(false);
  const [foto, setFoto] = useState(null);
  const [verFoto, setVerFoto] = useState(false);
  useEffect(() => { let ok = true; if (x && x.ticket) ticketUrl(x.ticket).then((u) => { if (ok) setFoto(u); }); return () => { ok = false; }; }, [x && x.ticket]);
  if (!x || !m.gById[x.groupId]) return <><PushHead back="Inicio" onBack={() => back("")} /><Note>Ese gasto ya no está.</Note></>;
  const g = m.gById[x.groupId], mon = g.moneda;
  const backLbl = g.par ? m.nombreReal(m.otroDe(g)) : g.nombre, backTo = g.par ? `a/${m.otroDe(g)}` : `g/${g.id}`;
  const pt = V.partes(x), pg = V.pagado(x), mia = V.miParte(x, m.yo);
  const pagadores = x.pagos.map((p) => p.userId);
  const quienPago = pagadores.length > 1 ? `Pagaron ${lista(pagadores.map(m.nombreReal))}` : pagadores[0] === m.yo ? "Pagaste vos" : `Pagó ${m.nombreReal(pagadores[0])}`;
  const unico = pagadores.length === 1 ? pagadores[0] : null;
  const card = mia == null ? `${quienPago}. No participás de este gasto.` : null;
  const modo = { iguales: "En partes iguales", exactos: "Montos exactos", porcentaje: "Por porcentaje", partes: "Por partes" }[x.reparto.modo];
  const personas = [...new Set([...Object.keys(pt), ...pagadores])].sort((a, b) => (a === m.yo ? -1 : b === m.yo ? 1 : 0));
  const comentarios = st.comentarios.filter((c) => c.gastoId === xid && !c.borrado).sort((a, b) => a.creado - b.creado);
  const agrego = x.creadoPor === m.yo ? "lo agregaste vos" : `lo agregó ${m.nombreReal(x.creadoPor)}`;
  const subPersona = (u) => {
    const puso = pg[u] || 0, parte = pt[u] || 0;
    if (unico) {
      if (u === unico) return puso === x.monto ? `Pagó los ${plata(x.monto, mon)}` : `Pagó ${plata(puso, mon)}`;
      return u === m.yo ? `Le debés a ${m.nombreReal(unico)}` : `Le debe a ${unico === m.yo ? "vos" : m.nombreReal(unico)}`;
    }
    return puso ? `Puso ${plata(puso, mon)}` : parte ? "No puso plata" : "";
  };
  const del = async () => {
    const r = await api("gastoBorrar", { id: xid });
    if (r) { setBorrar(false); toast(`Eliminaste “${x.descripcion}”.`, { undo: () => api("gastoBorrar", { id: xid, restaurar: true }) }); back(backTo); }
  };
  const enviar = async (e) => { e.preventDefault(); if (!coment.trim()) return; const r = await api("comentar", { gastoId: xid, texto: coment }); if (r) setComent(""); };
  const ult = x.historial && x.historial.length ? x.historial[x.historial.length - 1] : null;
  return (
    <>
      <PushHead back={backLbl} onBack={() => back(backTo)} action={x.eliminado ? null : "Editar gasto"} actionD={I.pencil} onAction={() => go(`x/${xid}/editar`)} />
      {x.eliminado && (
        <div role="status" style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", borderRadius: 18, background: T.neg.bg, color: T.neg.fg }}>
          <span style={{ flex: 1, fontSize: 14, fontWeight: 600 }}>Este gasto se eliminó y no cuenta en los saldos.</span>
          <Btn kind="surf" onClick={() => api("gastoBorrar", { id: xid, restaurar: true })} style={{ minHeight: 38, fontSize: 14, padding: "0 12px" }}>Recuperar</Btn>
        </div>
      )}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 8 }}>
        <Tile d={CAT_ICON[x.categoria] || I.ticket} size={52} r={16} icon={24} bg={T.surf} />
        <h1 style={{ margin: "4px 0 0", fontFamily: DISP, fontSize: 28, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1.05 }}>{x.descripcion}</h1>
        <span id="gasto-monto" style={{ fontFamily: DISP, fontSize: 44, fontWeight: 800, letterSpacing: "-0.03em", lineHeight: 1 }}>{x.original ? plata(x.original.monto, x.original.moneda) : plata(x.monto, mon)}</span>
        {x.original && <span id="gasto-conversion" style={{ fontSize: 14.5, fontWeight: 600, color: T.ink2 }}>Son {plata(x.monto, mon)} · {V.cotTxt(x.original.moneda, x.original.cotizacion, mon)}</span>}
        <span style={{ fontSize: 13.5, color: T.muted }}>{g.par ? `Con ${backLbl}` : g.nombre} · {diaLargo(x.fecha)} · {agrego}</span>
      </div>
      <div id="tu-parte" style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 16px", borderRadius: 20, background: mia > 0 ? T.pos.bg : mia < 0 ? T.neg.bg : T.surf }}>
        {unico && <Avatar uid={unico} size={36} />}
        <span style={{ flex: 1, fontSize: 14.5, lineHeight: 1.35 }}>
          {card || (mia < 0 ? <>{unico && unico !== m.yo ? <>Pagó <b>{m.nombreReal(unico)}</b>. Vos le debés </> : <>{quienPago}. Vos debés </>}<b style={{ color: T.neg.fg }}>{plata(-mia, mon)}</b> por este gasto.</>
            : mia > 0 ? <>{quienPago}. {unico === m.yo ? "Te deben " : "Te deben "}<b style={{ color: T.pos.fg }}>{plata(mia, mon)}</b> por este gasto.</>
              : <>{quienPago}. Estás a mano en este gasto.</>)}
        </span>
      </div>
      <Section title={`${modo} · entre ${Object.keys(pt).length}`} id="reparto">
        {personas.map((u, i) => <Row key={u} h={56} ic={<Avatar uid={u} size={36} />} title={m.nombre(u)} sub={subPersona(u)} val={plata(pt[u] || 0, mon)} last={i === personas.length - 1} />)}
      </Section>
      {x.ticket && (
        <button type="button" onClick={() => foto && setVerFoto(true)} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", borderRadius: 20, background: T.surf, border: 0, color: T.ink, font: "inherit", textAlign: "left", cursor: "pointer" }}>
          <span aria-hidden="true" style={{ flex: "none", width: 52, height: 64, borderRadius: 10, overflow: "hidden", background: foto ? `center/cover url(${foto})` : `repeating-linear-gradient(180deg, ${T.surf2} 0 6px, ${T.surf} 6px 10px)`, border: `1px solid ${T.line2}` }} />
          <span style={{ flex: 1, display: "flex", flexDirection: "column", gap: 2 }}><span style={{ fontSize: 14.5, fontWeight: 600 }}>Foto del ticket</span><span style={{ fontSize: 12.5, color: T.muted }}>{foto ? `La subió ${x.creadoPor === m.yo ? "vos" : m.nombreReal(x.creadoPor)} · tocá para verla` : "Cargando…"}</span></span>
        </button>
      )}
      <section aria-labelledby="gc-t" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <H2 id="gc-t">Comentarios</H2>
        {comentarios.map((c) => (
          <div key={c.id} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
            <Avatar uid={c.userId} size={30} />
            <div style={{ padding: "10px 14px", borderRadius: "4px 18px 18px 18px", background: T.surf, display: "flex", flexDirection: "column", gap: 3, maxWidth: "calc(100% - 40px)", boxSizing: "border-box" }}>
              <span style={{ fontSize: 12.5, fontWeight: 700 }}>{c.userId === m.yo ? "Vos" : m.nombreReal(c.userId)} <span style={{ fontWeight: 400, color: T.muted }}>· {hora(c.creado)}</span></span>
              <span style={{ fontSize: 14.5, lineHeight: 1.4, overflowWrap: "anywhere" }}>{c.texto}</span>
            </div>
          </div>
        ))}
        <form onSubmit={enviar} style={{ display: "flex", alignItems: "center", gap: 8, minHeight: 48, padding: "0 6px 0 16px", borderRadius: 24, background: T.surf, margin: 0 }}>
          <label htmlFor="comentario" className="sr" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>Comentario</label>
          <input id="comentario" value={coment} onChange={(e) => setComent(e.target.value)} placeholder="Escribí un comentario" maxLength={500} autoComplete="off"
            style={{ flex: 1, minWidth: 0, border: 0, background: "transparent", color: T.ink, font: "inherit", fontSize: 14.5, outline: "none", height: 44 }} />
          <button type="submit" aria-label="Enviar comentario" disabled={!coment.trim()} style={{ flex: "none", width: 36, height: 36, border: 0, borderRadius: "50%", background: coment.trim() ? T.acc.btn : T.surf2, color: coment.trim() ? T.acc.onBtn : T.muted, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}><Ico d={I.send} size={16} sw={2.4} /></button>
        </form>
      </section>
      {!x.eliminado && <Btn kind="ghost" id="eliminar-gasto" icon={I.trash} onClick={() => setBorrar(true)} style={{ color: T.neg.fg, minHeight: 48, fontSize: 15, fontWeight: 700 }}>Eliminar gasto</Btn>}
      {ult && (
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <button type="button" id="ver-cambios" aria-expanded={hist} onClick={() => setHist((v) => !v)} style={{ alignSelf: "center", border: 0, background: "transparent", color: T.muted, font: "inherit", fontSize: 13, padding: 6, cursor: "pointer" }}>
            Editado por {ult.por === m.yo ? "vos" : m.nombreReal(ult.por)} · <span style={{ fontWeight: 700, color: T.acc.text }}>{hist ? "ocultar cambios" : "ver cambios"}</span>
          </button>
          {hist && <Card pad="12px 16px" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {[...x.historial].reverse().map((h, i) => (
              <div key={i} style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <span style={{ fontSize: 12.5, fontWeight: 700, color: T.muted }}>{h.por === m.yo ? "Vos" : m.nombreReal(h.por)} · {diaTitulo(new Date(h.cuando).toLocaleDateString("sv-SE"))} {hora(h.cuando)}</span>
                {h.cambios.map((c, j) => <span key={j} style={{ fontSize: 13.5, color: T.ink2 }}>{c}</span>)}
              </div>
            ))}
          </Card>}
        </div>
      )}
      {borrar && (
        <Sheet alert onClose={() => setBorrar(false)} label="Eliminar gasto" id="sheet-eliminar">
          <span aria-hidden="true" style={{ width: 52, height: 52, borderRadius: 16, background: T.neg.bg, color: T.neg.fg, display: "flex", alignItems: "center", justifyContent: "center" }}><Ico d={I.trash} size={24} sw={2.2} /></span>
          <SheetTitle>¿Eliminar “{x.descripcion}”?</SheetTitle>
          <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.5, color: T.ink2 }}>Se borra para {personas.length === 2 ? "los dos" : `los ${personas.length}`} y los saldos {g.par ? "" : "del grupo "}se recalculan. Les avisamos a todos, y queda anotado en la actividad.</p>
          <Btn kind="danger" id="confirmar-eliminar" onClick={del}>Eliminar gasto</Btn>
          <Btn kind="ghost" onClick={() => setBorrar(false)} style={{ minHeight: 48, marginTop: -6 }}>Cancelar</Btn>
        </Sheet>
      )}
      {verFoto && foto && (
        <div role="dialog" aria-modal="true" aria-label="Foto del ticket" onClick={() => setVerFoto(false)} style={{ position: "fixed", inset: 0, zIndex: 70, background: "rgba(0,0,0,0.92)", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <img src={foto} alt="Foto del ticket" style={{ maxWidth: "100%", maxHeight: "100%", borderRadius: 12 }} />
          <button type="button" aria-label="Cerrar" onClick={() => setVerFoto(false)} style={{ position: "absolute", top: "calc(env(safe-area-inset-top) + 16px)", right: 16, width: 44, height: 44, border: 0, borderRadius: "50%", background: "rgba(255,255,255,0.15)", color: "#FFF", display: "flex", alignItems: "center", justifyContent: "center" }}><Ico d={I.x} size={20} sw={2.4} /></button>
        </div>
      )}
    </>
  );
}

/* ---- 21 · Cuenta ---- */
export function Cuenta() {
  const { T, PALx, m, st, go, api, tema, setTema, pushInfo, setAviso, salir, ios, standalone } = useApp();
  const yo = st.yo;
  const [edit, setEdit] = useState(null); // "perfil" | "alias" | "cerrar" | "borrar" | "moneda"
  const [moneda, setMonedaS] = useState(() => { try { return localStorage.getItem("vaquita-moneda") || "ARS"; } catch (e) { return "ARS"; } });
  const setMoneda = (c) => { try { localStorage.setItem("vaquita-moneda", c); } catch (e) { /* noop */ } setMonedaS(c); setEdit(null); };
  const [f, setF] = useState({});
  const aMano = !m.amigos.some((a) => Object.values(a.total).some((v) => v));
  const abrir = (k) => { setF({ nombre: yo.nombre, color: yo.color, alias: yo.alias }); setEdit(k); };
  const guardar = async () => { const r = await api("yo", edit === "perfil" ? { nombre: f.nombre, color: f.color } : { alias: f.alias }); if (r) setEdit(null); };
  const sw = (k, title, sub, icon) => <Row ic={<Tile d={icon} />} title={title} sub={sub} last={k === "lunes"} right={<Switch label={title} on={!!yo.avisos[k]} onChange={(v) => setAviso(k, v)} />} />;
  return (
    <>
      <RootHead title="Cuenta" />
      <Card><Row id="perfil" h={76} ic={<Avatar uid={yo.id} size={52} />} title={yo.nombre} sub="Entraste con un link" bold chev last onClick={() => abrir("perfil")} /></Card>
      <Section title="Para que te paguen">
        <Row id="alias" ic={<Tile d={I.cash} />} title="Alias o CBU" sub="Lo ven tus amigos cuando te pagan" val={yo.alias || "Agregar"} kind={yo.alias ? "" : "muted"} chev last onClick={() => abrir("alias")} />
      </Section>
      <Section title="Avisos" note={pushInfo}>
        {sw("gasto", "Cuando cargan un gasto con vos", "", I.plus)}
        {sw("pago", "Cuando te pagan", "", I.cash)}
        {sw("lunes", "Recordarme lo que debo", "Los lunes a la mañana", I.bell)}
      </Section>
      <Section title="Preferencias">
        <Row id="moneda" ic={<Tile d={I.ticket} />} title="Moneda" sub="Para los grupos nuevos" val={moneda} chev onClick={() => setEdit("moneda")} />
        <Row ic={<Tile d={I.bolt} />} title="Tema" last right={<Seg small label="Tema" value={tema} onChange={setTema} style={{ flex: "none" }} options={[{ value: "auto", label: "Auto" }, { value: "claro", label: "Claro" }, { value: "oscuro", label: "Oscuro" }]} />} />
      </Section>
      <Section title="Tu acceso" note="Vaquita no usa contraseñas: este celular queda conectado. Para abrirla también en otro, generá un link desde acá.">
        {ios && !standalone && <Row id="instalar" ic={<Tile d={I.home} />} title="Agregar a la pantalla de inicio" sub="Para abrirla como una app y recibir avisos" chev onClick={() => go("instalar")} />}
        <Row id="otro-dispositivo" ic={<Tile d={I.phone} />} title="Usar en otro dispositivo" sub="Un link que sirve una vez, durante 24 horas" chev last onClick={async () => { const r = await api("linkDispositivo", {}); if (r) go(`dispositivo?code=${r.code}`); }} />
      </Section>
      <Card pad="0 16px">
        <button type="button" id="cerrar-sesion" onClick={() => setEdit("cerrar")} style={{ width: "100%", display: "flex", flexDirection: "column", justifyContent: "center", gap: 2, minHeight: 58, padding: "8px 0", border: 0, borderBottom: `1px solid ${T.line}`, background: "transparent", font: "inherit", textAlign: "left", cursor: "pointer", color: T.ink }}>
          <span style={{ fontSize: 15, fontWeight: 700, color: T.neg.fg }}>Cerrar sesión</span><span style={{ fontSize: 12.5, color: T.muted }}>Tus grupos y saldos quedan guardados</span>
        </button>
        <button type="button" id="borrar-cuenta" disabled={!aMano} onClick={() => setEdit("borrar")} style={{ width: "100%", display: "flex", flexDirection: "column", justifyContent: "center", gap: 2, minHeight: 58, padding: "8px 0", border: 0, background: "transparent", font: "inherit", textAlign: "left", cursor: aMano ? "pointer" : "default", color: T.ink, opacity: aMano ? 1 : 0.55 }}>
          <span style={{ fontSize: 15, fontWeight: 700, color: T.muted }}>Borrar mi cuenta</span><span style={{ fontSize: 12.5, color: T.muted }}>Solo cuando estés a mano con todos</span>
        </button>
      </Card>
      {(edit === "perfil" || edit === "alias") && (
        <Sheet onClose={() => setEdit(null)} label={edit === "perfil" ? "Tu perfil" : "Alias o CBU"}>
          <SheetTitle>{edit === "perfil" ? "Tu perfil" : "Para que te paguen"}</SheetTitle>
          {edit === "perfil" ? (
            <>
              <Field id="yo-nombre" label="Tu nombre" value={f.nombre} onChange={(v) => setF({ ...f, nombre: v })} maxLength={40} style={{ background: T.page }} />
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <span style={{ padding: "0 4px", fontSize: 13, fontWeight: 600, color: T.muted }}>Tu color (así te ven tus amigos)</span>
                <div role="radiogroup" aria-label="Tu color" style={{ display: "flex", gap: 14, padding: "4px 4px" }}>
                  {COLORES_PERSONA.map((c) => { const [bg, fg] = PALx[c]; const on = f.color === c; return <button key={c} type="button" role="radio" aria-checked={on} aria-label={c} onClick={() => setF({ ...f, color: c })} style={{ width: 40, height: 40, borderRadius: "50%", border: 0, background: bg, color: fg, fontWeight: 800, fontSize: 15, outline: on ? `2px solid ${T.acc.c}` : "none", outlineOffset: 3, cursor: "pointer" }}>{(f.nombre || "?").trim().charAt(0).toUpperCase()}</button>; })}
                </div>
                <Note>En tu celular siempre aparecés como “Vos”, en negro.</Note>
              </div>
            </>
          ) : (
            <>
              <Field id="yo-alias" label="Alias o CBU" value={f.alias} onChange={(v) => setF({ ...f, alias: v })} placeholder="nato.cuenta" style={{ background: T.page }} />
              <Note>Lo ven tus amigos cuando registran que te pagan, con un botón para copiarlo.</Note>
            </>
          )}
          <Btn id="guardar-perfil" onClick={guardar} disabled={edit === "perfil" && !(f.nombre || "").trim()}>Guardar</Btn>
        </Sheet>
      )}
      {edit === "moneda" && (
        <Sheet onClose={() => setEdit(null)} label="Moneda">
          <SheetTitle>Moneda de los grupos nuevos</SheetTitle>
          <div role="radiogroup" aria-label="Moneda">
            {[["ARS", "Pesos argentinos"], ["BRL", "Reales"], ["USD", "Dólares"], ["EUR", "Euros"]].map(([c, l], i) => (
              <button key={c} type="button" role="radio" aria-checked={moneda === c} onClick={() => setMoneda(c)}
                style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, minHeight: 56, border: 0, borderBottom: i < 3 ? `1px solid ${T.line}` : 0, background: "transparent", color: T.ink, font: "inherit", fontSize: 16, fontWeight: moneda === c ? 700 : 500, textAlign: "left", cursor: "pointer" }}>
                <span style={{ width: 48, fontWeight: 700 }}>{c}</span><span style={{ flex: 1 }}>{l}</span>
                <span aria-hidden="true" style={{ width: 24, height: 24, boxSizing: "border-box", borderRadius: "50%", border: moneda === c ? `7px solid ${T.acc.btn}` : `2px solid ${T.faint}`, background: moneda === c ? T.sheet : "transparent" }} />
              </button>
            ))}
          </div>
          <Note>Cada grupo puede tener su moneda; se cambia desde los ajustes del grupo.</Note>
        </Sheet>
      )}
      {edit === "cerrar" && (
        <Sheet alert onClose={() => setEdit(null)} label="Cerrar sesión">
          <SheetTitle>¿Cerrar sesión en este celular?</SheetTitle>
          <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.5, color: T.ink2 }}>Como Vaquita no usa contraseña, para volver a entrar vas a necesitar un link de “Usar en otro dispositivo” desde otro celular donde la tengas abierta, o pedírselo a quien creó la app.</p>
          <Btn kind="danger" id="confirmar-cerrar" onClick={salir}>Cerrar sesión</Btn>
          <Btn kind="ghost" onClick={() => setEdit(null)} style={{ minHeight: 48, marginTop: -6 }}>Cancelar</Btn>
        </Sheet>
      )}
      {edit === "borrar" && (
        <Sheet alert onClose={() => setEdit(null)} label="Borrar mi cuenta">
          <SheetTitle>¿Borrar tu cuenta?</SheetTitle>
          <p style={{ margin: 0, fontSize: 14.5, lineHeight: 1.5, color: T.ink2 }}>Salís de todos tus grupos. En los gastos viejos vas a aparecer como “Usuario eliminado”, para que no cambien los saldos de los demás. No se puede deshacer.</p>
          <Btn kind="danger" id="confirmar-borrar" onClick={async () => { const r = await api("borrarCuenta", {}); if (r) salir(true); }}>Borrar mi cuenta</Btn>
          <Btn kind="ghost" onClick={() => setEdit(null)} style={{ minHeight: 48, marginTop: -6 }}>Cancelar</Btn>
        </Sheet>
      )}
    </>
  );
}
