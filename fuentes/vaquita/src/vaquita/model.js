/* ---------- Vaquita: datos derivados del estado que manda el servidor ---------- */
import * as V from "../../cloud-src/lib/vaquita-core.js";

export function modelo(st) {
  if (!st) return null;
  const yo = st.yo.id;
  const grupos = st.grupos;
  const gById = Object.fromEntries(grupos.map((g) => [g.id, g]));
  const gastos = st.gastos.filter((x) => !x.eliminado);
  const pagos = st.pagos.filter((x) => !x.deshecho);
  const resumen = {};
  grupos.forEach((g) => { resumen[g.id] = V.resumenGrupo(g, st.gastos, st.pagos); });
  const activos = (g) => g.miembros.filter((m) => !m.salio).map((m) => m.userId);
  const nombre = (uid) => (uid === yo ? "Vos" : (st.usuarios[uid] || {}).nombre || "Alguien");
  const nombreReal = (uid) => (st.usuarios[uid] || {}).nombre || "Alguien";
  // Grupo oculto de a dos: el otro
  const otroDe = (g) => g.miembros.map((m) => m.userId).find((u) => u !== yo);
  const titulo = (g) => (g.par ? nombreReal(otroDe(g)) : g.nombre);
  const ultimo = {};
  gastos.forEach((x) => { if (!ultimo[x.groupId] || x.fecha > ultimo[x.groupId].fecha || (x.fecha === ultimo[x.groupId].fecha && x.creado > ultimo[x.groupId].creado)) ultimo[x.groupId] = x; });
  const mov = (g) => Math.max(g.creado, ...st.eventos.filter((e) => e.groupId === g.id).map((e) => e.creado).slice(0, 1));
  const visibles = grupos.filter((g) => !g.par && !g.archivado).sort((a, b) => mov(b) - mov(a));
  const archivados = grupos.filter((g) => !g.par && g.archivado);
  const pares = grupos.filter((g) => g.par).sort((a, b) => mov(b) - mov(a));
  const amigosSaldo = V.saldosAmigos(yo, grupos, st.gastos, st.pagos);
  // Amigos: todos los que comparten un grupo activo con vos
  const amigosIds = [...new Set(grupos.flatMap((g) => activos(g)))].filter((u) => u !== yo && !(st.usuarios[u] || {}).borrado);
  const amigos = amigosIds.map((u) => {
    const s = amigosSaldo[u] || { total: {}, porGrupo: {} };
    const comunes = grupos.filter((g) => !g.par && activos(g).includes(u) && activos(g).includes(yo));
    const par = grupos.find((g) => g.par && g.miembros.some((m) => m.userId === u));
    return { id: u, nombre: nombreReal(u), total: s.total, ars: s.total.ARS || 0, saldo: V.porMoneda(s.total), porGrupo: s.porGrupo, comunes, par };
  }).sort((a, b) => Math.abs(b.ars) - Math.abs(a.ars) || a.nombre.localeCompare(b.nombre));
  const tot = amigos.map((a) => a.ars);
  const totales = { teDeben: tot.filter((x) => x > 0).reduce((a, b) => a + b, 0), debes: -tot.filter((x) => x < 0).reduce((a, b) => a + b, 0) };
  totales.neto = totales.teDeben - totales.debes;
  const otras = {};
  amigos.forEach((a) => Object.entries(a.total).forEach(([m, v]) => { if (m !== "ARS" && v) { const o = (otras[m] = otras[m] || { teDeben: 0, debes: 0 }); if (v > 0) o.teDeben += v; else o.debes -= v; } }));
  // Actividad
  const OCULTOS = new Set(["grupo", "perfil"]);
  const eventos = st.eventos.filter((e) => !OCULTOS.has(e.tipo) && gById[e.groupId]);
  const sinLeer = eventos.filter((e) => e.id > st.leido && e.actor !== yo);
  return { st, yo, grupos, gById, gastos, pagos, resumen, activos, nombre, nombreReal, otroDe, titulo, ultimo, visibles, archivados, pares, amigos, amigosSaldo, totales, otras, eventos, sinLeer };
}

// Lo que se deben dos personas por un gasto (positivo = "otro" me debe)
export function entreDos(g, yo, otro) {
  const d = V.deudasDirectas([g], []).find((x) => (x.de === yo && x.a === otro) || (x.de === otro && x.a === yo));
  return d ? (d.a === yo ? d.monto : -d.monto) : 0;
}

