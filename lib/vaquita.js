/* ---------- Vaquita: API (/api/vaquita) ----------
   Sin cuentas con contraseña: cada dispositivo guarda un token secreto que lo identifica (encabezado x-vaq-token).
   Se entra con un link de invitación (a un grupo, de amistad o para "usar en otro dispositivo"); la primera cuenta
   sin invitación se crea con la clave del proyecto (POMODORO_KEY).
   Base: Postgres (Neon en Vercel; PGlite en las pruebas). Fotos de tickets: Vercel Blob privado. Avisos: Web Push. */
import crypto from "node:crypto";
import * as V from "./vaquita-core.js";

const DIA = 864e5;
const COLORES = ["violeta", "turquesa", "amarillo", "azul", "gris"];
const COLORES_GRUPO = ["turquesa", "azul", "violeta", "rosa", "naranja", "amarillo", "verde", "gris"];
const TIPOS = ["viaje", "casa", "pareja", "salidas", "otro"];
const MONEDAS = ["ARS", "USD", "EUR"];
const METODOS = ["transferencia", "efectivo", "otro"];

const SCHEMA = [
  `create table if not exists vq_users (id text primary key, nombre text not null, color text not null, alias text not null default '',
    avisos jsonb not null default '{}', admin boolean not null default false, borrado boolean not null default false, upd float8 not null, creado float8 not null)`,
  `create table if not exists vq_tokens (hash text primary key, user_id text not null, creado float8 not null)`,
  `create table if not exists vq_groups (id text primary key, nombre text not null, tipo text not null, color text not null, moneda text not null default 'ARS',
    simplificar boolean not null default true, archivado boolean not null default false, par boolean not null default false, creado_por text not null, creado float8 not null)`,
  `create table if not exists vq_members (group_id text not null, user_id text not null, unido float8 not null, salio float8, via text, invitado_por text, primary key (group_id, user_id))`,
  `create table if not exists vq_invites (code text primary key, tipo text not null, group_id text, user_id text, creado_por text not null, vence float8 not null, usos int not null default 0, creado float8 not null)`,
  `create table if not exists vq_items (id text primary key, group_id text not null, tipo text not null, data jsonb not null, creado_por text not null, creado float8 not null, upd float8 not null, borrado float8)`,
  `create index if not exists vq_items_g on vq_items (group_id)`,
  `create table if not exists vq_events (id bigserial primary key, group_id text not null, actor text not null, tipo text not null, ref text, data jsonb not null default '{}', creado float8 not null)`,
  `create index if not exists vq_events_g on vq_events (group_id, id)`,
  `create table if not exists vq_reads (user_id text primary key, hasta float8 not null)`,
  `create table if not exists vq_push (endpoint text primary key, user_id text not null, sub jsonb not null, creado float8 not null)`,
  `create table if not exists vq_kv (k text primary key, v jsonb not null)`,
];

class Err extends Error { constructor(status, msg) { super(msg); this.status = status; } }
const fail = (status, msg) => { throw new Err(status, msg); };
const hash = (t) => crypto.createHash("sha256").update(String(t)).digest("hex");
const rid = (n = 12) => crypto.randomBytes(n).toString("base64url").replace(/[-_]/g, "").slice(0, n) || rid(n);
const ALFA = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
const code = (n = 8) => [...crypto.randomBytes(n)].map((b) => ALFA[b % ALFA.length]).join("");
const txt = (s, max) => String(s == null ? "" : s).replace(/\s+/g, " ").trim().slice(0, max);
const igual = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };
const J = (v) => JSON.stringify(v);
const n = (v) => (v == null ? v : Number(v));
// Fotos de tickets: solo claves con esta forma (las genera el servidor). Evita que un gasto apunte a otro archivo privado del Blob.
const TICKET_RE = /^vaquita\/tickets\/[A-Za-z0-9]{1,40}\.jpg$/;
// Avisos: solo a los servicios de Web Push de los navegadores (Apple, Google, Mozilla, Microsoft)
const PUSH_HOST_RE = /(^|\.)(push\.apple\.com|googleapis\.com|push\.services\.mozilla\.com|notify\.windows\.com)$/i;
const hoyAR = (t) => new Date(t - 3 * 36e5).toISOString().slice(0, 10);

export function createVaquitaHandler({ db, blob = null, push = null, now = () => Date.now(), env = process.env }) {
  let ready = null;
  // Las tablas se crean (si faltan) en un solo viaje a la base, una vez por instancia
  const init = () => (ready = ready || (async () => {
    try { await db.batch(SCHEMA.map((s) => [s])); } catch (e) { for (const s of SCHEMA) await db.q(s); }
  })().catch((e) => { ready = null; throw e; }));

  /* ---- Lecturas comunes ---- */
  // conVersion: trae también lo necesario para la versión (ETag), así el GET de cada 30 s es una sola consulta
  async function userByToken(tok, conVersion) {
    if (!tok) return null;
    const extra = conVersion ? `, (select count(*)::int from vq_members m where m.user_id = u.id and m.salio is null) as v_grupos,
      (select coalesce(max(e.id), 0) from vq_events e where e.group_id in (select m.group_id from vq_members m where m.user_id = u.id and m.salio is null)) as v_evento` : "";
    const r = await db.q(`select u.*${extra} from vq_tokens t join vq_users u on u.id = t.user_id where t.hash = $1 and not u.borrado`, [hash(tok)]);
    return r[0] || null;
  }
  const misGrupos = async (uid) => (await db.q(`select group_id from vq_members where user_id = $1 and salio is null`, [uid])).map((r) => r.group_id);
  async function miembroDe(uid, gid) {
    const r = await db.q(`select 1 from vq_members where group_id = $1 and user_id = $2 and salio is null`, [gid, uid]);
    if (!r.length) fail(403, "No sos parte de ese grupo.");
  }
  async function cargarGrupo(gid) {
    const [g] = await db.q(`select * from vq_groups where id = $1`, [gid]);
    if (!g) fail(404, "Ese grupo no existe.");
    const miembros = await db.q(`select * from vq_members where group_id = $1`, [gid]);
    const items = await db.q(`select * from vq_items where group_id = $1`, [gid]);
    return { g, miembros, items };
  }
  const aGasto = (r) => ({ id: r.id, groupId: r.group_id, ...r.data, creadoPor: r.creado_por, creado: n(r.creado), upd: n(r.upd), eliminado: n(r.borrado) || null });
  const aPago = (r) => ({ id: r.id, groupId: r.group_id, ...r.data, creadoPor: r.creado_por, creado: n(r.creado), deshecho: n(r.borrado) || null });
  const aGrupo = (g, ms) => ({
    id: g.id, nombre: g.nombre, tipo: g.tipo, color: g.color, moneda: g.moneda, simplificar: g.simplificar, archivado: g.archivado, par: g.par,
    creadoPor: g.creado_por, creado: n(g.creado),
    miembros: ms.filter((m) => m.group_id === g.id).map((m) => ({ userId: m.user_id, unido: n(m.unido), salio: n(m.salio) || null, via: m.via, invitadoPor: m.invitado_por })),
  });
  function resumen(gr, items) {
    const grupo = aGrupo(gr.g, gr.miembros);
    const gastos = items.filter((i) => i.tipo === "gasto").map(aGasto);
    const pagos = items.filter((i) => i.tipo === "pago").map(aPago);
    return { grupo, gastos, pagos, ...V.resumenGrupo(grupo, gastos, pagos) };
  }
  async function evento(gid, actor, tipo, ref, data) {
    return [`insert into vq_events (group_id, actor, tipo, ref, data, creado) values ($1, $2, $3, $4, $5, $6)`, [gid, actor, tipo, ref, J(data || {}), now()]];
  }
  async function nombres(ids) {
    if (!ids.length) return {};
    const r = await db.q(`select id, nombre from vq_users where id = any($1::text[])`, [ids]);
    return Object.fromEntries(r.map((u) => [u.id, u.nombre]));
  }

  /* ---- Estado completo para la app ---- */
  // Versión del estado: último evento de mis grupos, cambios de mi perfil y cuántos grupos tengo
  const version = (maxEvento, upd, nGrupos) => `"v${n(maxEvento) || 0}-${n(upd)}-${nGrupos}"`;
  async function estado(me) {
    const gs = await misGrupos(me.id);
    // Consultas independientes en paralelo (antes iban de a una)
    const deGrupos = (sql) => (gs.length ? db.q(sql, [gs]) : []);
    const [grupos, ms, items, evs, [rd], vapid] = await Promise.all([
      deGrupos(`select * from vq_groups where id = any($1::text[])`),
      deGrupos(`select * from vq_members where group_id = any($1::text[])`),
      deGrupos(`select * from vq_items where group_id = any($1::text[]) order by creado`),
      deGrupos(`select * from vq_events where group_id = any($1::text[]) order by id desc limit 300`),
      db.q(`select hasta from vq_reads where user_id = $1`, [me.id]),
      push ? clavesVapid() : null,
    ]);
    const ids = [...new Set([me.id, ...ms.map((m) => m.user_id)])];
    const us = await db.q(`select id, nombre, color, alias, borrado from vq_users where id = any($1::text[])`, [ids]);
    return {
      yo: { id: me.id, nombre: me.nombre, color: me.color, alias: me.alias, avisos: { gasto: true, pago: true, lunes: false, ...(me.avisos || {}) }, admin: me.admin },
      usuarios: Object.fromEntries(us.map((u) => [u.id, { nombre: u.borrado ? "Usuario eliminado" : u.nombre, color: u.color, alias: u.alias, borrado: u.borrado }])),
      grupos: grupos.map((g) => aGrupo(g, ms)),
      gastos: items.filter((i) => i.tipo === "gasto").map(aGasto),
      pagos: items.filter((i) => i.tipo === "pago").map(aPago),
      comentarios: items.filter((i) => i.tipo === "comentario").map((r) => ({ id: r.id, groupId: r.group_id, ...r.data, userId: r.creado_por, creado: n(r.creado), borrado: n(r.borrado) || null })),
      eventos: evs.map((e) => ({ id: n(e.id), groupId: e.group_id, actor: e.actor, tipo: e.tipo, ref: e.ref, data: e.data, creado: n(e.creado) })),
      leido: rd ? n(rd.hasta) : 0,
      vapid: vapid ? vapid.publicKey : null,
      version: version(evs.length ? evs[0].id : 0, me.upd, gs.length),
    };
  }

  /* ---- Avisos (Web Push) ---- */
  // Las claves no cambian nunca: se leen una vez por instancia
  let vapidCache = null;
  async function clavesVapid() {
    if (vapidCache) return vapidCache;
    const [r] = await db.q(`select v from vq_kv where k = 'vapid'`);
    if (r) return (vapidCache = r.v);
    const k = push.generarClaves();
    await db.q(`insert into vq_kv (k, v) values ('vapid', $1) on conflict (k) do nothing`, [J(k)]);
    const [r2] = await db.q(`select v from vq_kv where k = 'vapid'`);
    return (vapidCache = r2.v);
  }
  async function avisar(uids, tipo, payload) {
    if (!push || !uids.length) return;
    const us = await db.q(`select id, avisos from vq_users where id = any($1::text[]) and not borrado`, [uids]);
    const quieren = us.filter((u) => ({ gasto: true, pago: true, lunes: false, recordar: true, ...(u.avisos || {}) })[tipo] !== false).map((u) => u.id);
    if (!quieren.length) return;
    const subs = await db.q(`select * from vq_push where user_id = any($1::text[])`, [quieren]);
    if (!subs.length) return;
    const keys = await clavesVapid();
    await Promise.race([
      Promise.allSettled(subs.map(async (s) => {
        try { await push.enviar(s.sub, J(payload), keys); } catch (e) { if (e && (e.statusCode === 404 || e.statusCode === 410)) await db.q(`delete from vq_push where endpoint = $1`, [s.endpoint]); }
      })),
      new Promise((r) => setTimeout(r, 4000)),
    ]);
  }

  /* ---- Operaciones ---- */
  async function crearUsuario(nombre, extra = {}) {
    const nom = txt(nombre, 40);
    if (!nom) fail(400, "Escribí tu nombre.");
    const [{ c }] = await db.q(`select count(*)::int as c from vq_users`);
    const id = "u_" + rid(), tok = rid(32), t = now();
    await db.batch([
      [`insert into vq_users (id, nombre, color, admin, upd, creado) values ($1, $2, $3, $4, $5, $5)`, [id, nom, COLORES[c % COLORES.length], !!extra.admin, t]],
      [`insert into vq_tokens (hash, user_id, creado) values ($1, $2, $3)`, [hash(tok), id, t]],
    ]);
    const [u] = await db.q(`select * from vq_users where id = $1`, [id]);
    return { user: u, token: tok };
  }
  async function nuevoToken(uid) {
    const tok = rid(32);
    await db.q(`insert into vq_tokens (hash, user_id, creado) values ($1, $2, $3)`, [hash(tok), uid, now()]);
    return tok;
  }
  async function asegurarPar(a, b) {
    const r = await db.q(`select g.id from vq_groups g where g.par and exists (select 1 from vq_members m where m.group_id = g.id and m.user_id = $1)
      and exists (select 1 from vq_members m where m.group_id = g.id and m.user_id = $2)`, [a, b]);
    if (r.length) {
      await db.q(`update vq_members set salio = null where group_id = $1 and user_id = any($2::text[])`, [r[0].id, [a, b]]);
      return r[0].id;
    }
    const id = "g_" + rid(), t = now();
    await db.batch([
      [`insert into vq_groups (id, nombre, tipo, color, par, creado_por, creado) values ($1, '', 'otro', 'gris', true, $2, $3)`, [id, a, t]],
      [`insert into vq_members (group_id, user_id, unido, via, invitado_por) values ($1, $2, $3, 'amigo', null), ($1, $4, $3, 'amigo', $2)`, [id, a, t, b]],
      await evento(id, b, "amistad", null, { a, b }),
    ]);
    return id;
  }
  async function infoInvitacion(c) {
    const [inv] = await db.q(`select * from vq_invites where code = $1`, [String(c || "").toUpperCase()]);
    if (!inv) return { estado: "no-existe" };
    const [de] = await db.q(`select nombre from vq_users where id = $1`, [inv.creado_por]);
    const base = { tipo: inv.tipo, de: de ? de.nombre : "", estado: inv.vence < now() ? "vencido" : inv.tipo === "login" && inv.usos > 0 ? "usado" : "ok" };
    if (inv.tipo === "grupo") {
      const { g, miembros, items } = await cargarGrupo(inv.group_id);
      const activos = miembros.filter((m) => !m.salio);
      const us = await db.q(`select id, nombre, color from vq_users where id = any($1::text[])`, [activos.map((m) => m.user_id)]);
      if (g.archivado && base.estado === "ok") base.estado = "archivado";
      base.grupo = { id: g.id, nombre: g.nombre, tipo: g.tipo, color: g.color, gastos: items.filter((i) => i.tipo === "gasto" && !i.borrado).length,
        miembros: activos.map((m) => us.find((u) => u.id === m.user_id)).filter(Boolean).map((u) => ({ id: u.id, nombre: u.nombre, color: u.color })) };
    }
    if (inv.tipo === "login") { const [u] = await db.q(`select nombre from vq_users where id = $1`, [inv.user_id]); base.nombre = u ? u.nombre : ""; }
    return base;
  }

  const OPS = {
    // Primera cuenta sin invitación: con la clave del proyecto
    async registrar(_, a) {
      const clave = env.POMODORO_KEY;
      if (!clave) fail(500, "Falta configurar la clave del proyecto (POMODORO_KEY).");
      if (!igual(String(a.clave || "").trim(), clave)) fail(401, "La clave no coincide con la de Vercel.");
      const { user, token } = await crearUsuario(a.nombre, { admin: true });
      return { token, estado: await estado(user) };
    },
    // Abrir un link: sumarse a un grupo, hacerse amigo o entrar desde otro dispositivo
    async unirse(me, a) {
      const c = String(a.code || "").toUpperCase();
      const [inv] = await db.q(`select * from vq_invites where code = $1`, [c]);
      if (!inv) fail(404, "Ese link no existe. Pedí uno nuevo.");
      if (inv.vence < now()) fail(410, "Este link venció. Pedí uno nuevo.");
      let token = null, user = me;
      if (inv.tipo === "login") {
        if (inv.usos > 0) fail(410, "Este link ya se usó. Generá otro desde tu otro dispositivo.");
        await db.q(`update vq_invites set usos = usos + 1 where code = $1`, [c]);
        token = await nuevoToken(inv.user_id);
        [user] = await db.q(`select * from vq_users where id = $1`, [inv.user_id]);
        return { token, estado: await estado(user) };
      }
      if (!user) ({ user, token } = await crearUsuario(a.nombre));
      let groupId = null;
      if (inv.tipo === "grupo") {
        const [g] = await db.q(`select * from vq_groups where id = $1`, [inv.group_id]);
        if (!g) fail(404, "Ese grupo ya no existe.");
        if (g.archivado) fail(410, "Ese grupo está archivado.");
        groupId = g.id;
        const [m] = await db.q(`select * from vq_members where group_id = $1 and user_id = $2`, [g.id, user.id]);
        if (!m || m.salio) {
          await db.batch([
            m ? [`update vq_members set salio = null, unido = $3 where group_id = $1 and user_id = $2`, [g.id, user.id, now()]]
              : [`insert into vq_members (group_id, user_id, unido, via, invitado_por) values ($1, $2, $3, 'link', $4)`, [g.id, user.id, now(), inv.creado_por]],
            [`update vq_invites set usos = usos + 1 where code = $1`, [c]],
            await evento(g.id, user.id, "unido", user.id, { via: "link" }),
          ]);
          const otros = (await db.q(`select user_id from vq_members where group_id = $1 and salio is null and user_id <> $2`, [g.id, user.id])).map((r) => r.user_id);
          await avisar(otros, "gasto", { title: g.nombre, body: `${user.nombre} se sumó al grupo`, url: `/vaquita/#/g/${g.id}`, tag: g.id });
        }
      } else {
        if (inv.creado_por === user.id) fail(400, "Este link lo creaste vos: mandáselo a tu amigo.");
        groupId = await asegurarPar(inv.creado_por, user.id);
        await db.q(`update vq_invites set usos = usos + 1 where code = $1`, [c]);
      }
      return { token, groupId, estado: await estado(user) };
    },
    async estado(me) { return { estado: await estado(me) }; },
    async yo(me, a) {
      const nombre = a.nombre != null ? txt(a.nombre, 40) : me.nombre;
      if (!nombre) fail(400, "Escribí tu nombre.");
      const color = a.color && COLORES.includes(a.color) ? a.color : me.color;
      const alias = a.alias != null ? txt(a.alias, 60) : me.alias;
      const avisos = a.avisos ? { ...(me.avisos || {}), ...Object.fromEntries(Object.entries(a.avisos).filter(([k]) => ["gasto", "pago", "lunes"].includes(k)).map(([k, v]) => [k, !!v])) } : me.avisos;
      await db.q(`update vq_users set nombre = $2, color = $3, alias = $4, avisos = $5, upd = $6 where id = $1`, [me.id, nombre, color, alias, J(avisos || {}), now()]);
      const [u] = await db.q(`select * from vq_users where id = $1`, [me.id]);
      if (nombre !== me.nombre || color !== me.color || alias !== me.alias) {
        const gs = await misGrupos(me.id);
        if (gs.length) await db.batch(await Promise.all(gs.map((g) => evento(g, me.id, "perfil", me.id, {}))));
      }
      return { estado: await estado(u) };
    },
    async cerrar(me, a, ctx) { await db.q(`delete from vq_tokens where hash = $1`, [hash(ctx.token)]); return { ok: true }; },
    async borrarCuenta(me) {
      const st = await estado(me);
      const deudas = V.saldosAmigos(me.id, st.grupos, st.gastos, st.pagos);
      if (Object.values(deudas).some((d) => Object.values(d.total).some((v) => v))) fail(409, "Primero tenés que quedar a mano con todos.");
      await db.batch([
        [`update vq_users set nombre = 'Usuario eliminado', alias = '', borrado = true, upd = $2 where id = $1`, [me.id, now()]],
        [`delete from vq_tokens where user_id = $1`, [me.id]],
        [`delete from vq_push where user_id = $1`, [me.id]],
        [`update vq_members set salio = $2 where user_id = $1 and salio is null`, [me.id, now()]],
      ]);
      return { ok: true };
    },
    // Link para usar la misma cuenta en otro dispositivo (una vez, 24 h). Quien creó la app puede generarlo para otro.
    async linkDispositivo(me, a) {
      let uid = me.id;
      if (a.userId && a.userId !== me.id) {
        if (!me.admin) fail(403, "Solo quien creó la app puede generar ese link.");
        const [u] = await db.q(`select id from vq_users where id = $1 and not borrado`, [a.userId]);
        if (!u) fail(404, "Esa persona no existe.");
        uid = u.id;
      }
      const c = code(16);
      await db.q(`insert into vq_invites (code, tipo, user_id, creado_por, vence, creado) values ($1, 'login', $2, $3, $4, $5)`, [c, uid, me.id, now() + DIA, now()]);
      return { code: c };
    },
    async grupoNuevo(me, a) {
      const nombre = txt(a.nombre, 60);
      if (!nombre) fail(400, "Ponele un nombre al grupo.");
      const id = "g_" + rid(), t = now();
      const amigosOk = new Set((await db.q(`select distinct m2.user_id from vq_members m1 join vq_members m2 on m1.group_id = m2.group_id
        where m1.user_id = $1 and m1.salio is null and m2.salio is null`, [me.id])).map((r) => r.user_id));
      const otros = [...new Set((a.miembros || []).filter((u) => u !== me.id && amigosOk.has(u)))];
      await db.batch([
        [`insert into vq_groups (id, nombre, tipo, color, moneda, creado_por, creado) values ($1, $2, $3, $4, $5, $6, $7)`,
          [id, nombre, TIPOS.includes(a.tipo) ? a.tipo : "otro", COLORES_GRUPO.includes(a.color) ? a.color : "turquesa", MONEDAS.includes(a.moneda) ? a.moneda : "ARS", me.id, t]],
        [`insert into vq_members (group_id, user_id, unido, via) values ($1, $2, $3, 'creo')`, [id, me.id, t]],
        ...otros.map((u) => [`insert into vq_members (group_id, user_id, unido, via, invitado_por) values ($1, $2, $3, 'agregado', $4)`, [id, u, t, me.id]]),
        await evento(id, me.id, "creado", id, { nombre }),
      ]);
      await avisar(otros, "gasto", { title: nombre, body: `${me.nombre} te sumó al grupo`, url: `/vaquita/#/g/${id}`, tag: id });
      return { groupId: id, estado: await estado(me) };
    },
    async grupoEditar(me, a) {
      await miembroDe(me.id, a.id);
      const [g] = await db.q(`select * from vq_groups where id = $1`, [a.id]);
      const nuevo = {
        nombre: a.nombre != null && !g.par ? txt(a.nombre, 60) || g.nombre : g.nombre,
        tipo: TIPOS.includes(a.tipo) ? a.tipo : g.tipo,
        color: COLORES_GRUPO.includes(a.color) ? a.color : g.color,
        moneda: MONEDAS.includes(a.moneda) ? a.moneda : g.moneda,
        simplificar: typeof a.simplificar === "boolean" ? a.simplificar : g.simplificar,
        archivado: typeof a.archivado === "boolean" ? a.archivado : g.archivado,
      };
      await db.batch([
        [`update vq_groups set nombre = $2, tipo = $3, color = $4, moneda = $5, simplificar = $6, archivado = $7 where id = $1`, [g.id, nuevo.nombre, nuevo.tipo, nuevo.color, nuevo.moneda, nuevo.simplificar, nuevo.archivado]],
        await evento(g.id, me.id, nuevo.archivado !== g.archivado ? "archivado" : "grupo", g.id, nuevo.archivado !== g.archivado ? { archivado: nuevo.archivado } : {}),
      ]);
      return { estado: await estado(me) };
    },
    async grupoSalir(me, a) {
      await miembroDe(me.id, a.id);
      const gr = await cargarGrupo(a.id);
      const r = resumen(gr, gr.items);
      if (r.saldos[me.id]) fail(409, "Primero tenés que quedar a mano en este grupo.");
      await db.batch([[`update vq_members set salio = $3 where group_id = $1 and user_id = $2`, [a.id, me.id, now()]], await evento(a.id, me.id, "salio", me.id, {})]);
      return { estado: await estado(me) };
    },
    // Link de invitación: a un grupo (groupId) o de amistad (sin grupo). Vence en 7 días; "renovar" invalida los anteriores.
    async invitar(me, a) {
      const gid = a.groupId || null;
      if (gid) {
        await miembroDe(me.id, gid);
        const [g] = await db.q(`select par from vq_groups where id = $1`, [gid]);
        if (g.par) fail(400, "En un gasto sin grupo no se puede sumar gente.");
      }
      const tipo = gid ? "grupo" : "amigo";
      if (a.renovar && gid) await db.q(`update vq_invites set vence = $2 where group_id = $1 and tipo = 'grupo' and vence > $2`, [gid, now()]);
      if (!a.renovar) {
        const r = await db.q(`select code, vence from vq_invites where tipo = $1 and creado_por = $2 and coalesce(group_id, '') = $3 and vence > $4 order by vence desc limit 1`,
          [tipo, me.id, gid || "", now() + DIA]);
        if (r.length) return { code: r[0].code, vence: n(r[0].vence) };
      }
      const c = code(8), vence = now() + 7 * DIA;
      await db.q(`insert into vq_invites (code, tipo, group_id, creado_por, vence, creado) values ($1, $2, $3, $4, $5, $6)`, [c, tipo, gid, me.id, vence, now()]);
      return { code: c, vence };
    },
    // Gasto sin grupo con un amigo: usa (o crea) el grupo oculto de los dos
    async par(me, a) {
      const ok = await db.q(`select 1 from vq_members m1 join vq_members m2 on m1.group_id = m2.group_id where m1.user_id = $1 and m2.user_id = $2 limit 1`, [me.id, a.userId]);
      if (!ok.length || a.userId === me.id) fail(403, "Esa persona no es tu amiga en Vaquita.");
      return { groupId: await asegurarPar(me.id, a.userId), estado: await estado(me) };
    },
    async gasto(me, a) {
      await miembroDe(me.id, a.groupId);
      const gr = await cargarGrupo(a.groupId);
      const activos = gr.miembros.filter((m) => !m.salio).map((m) => m.user_id);
      const todos = gr.miembros.map((m) => m.user_id);
      const previo = a.id ? gr.items.find((i) => i.id === a.id && i.tipo === "gasto") : null;
      if (a.id && !previo) fail(404, "Ese gasto ya no existe.");
      const g = {
        descripcion: txt(a.descripcion, 80), monto: a.monto, fecha: a.fecha,
        pagos: (a.pagos || []).map((p) => ({ userId: String(p.userId), monto: p.monto })).filter((p) => p.monto > 0),
        reparto: { modo: a.reparto && a.reparto.modo, partes: ((a.reparto && a.reparto.partes) || []).map((p) => ({ userId: String(p.userId), valor: Number(p.valor) })).filter((p) => p.valor > 0) },
      };
      const err = V.revisarGasto(g, previo ? todos : activos);
      if (err) fail(400, err);
      g.categoria = V.categoria(g.descripcion);
      if (a.ticket !== undefined) {
        if (a.ticket && !TICKET_RE.test(String(a.ticket))) fail(400, "La foto del ticket no es válida.");
        g.ticket = a.ticket || null;
      } else if (previo) g.ticket = previo.data.ticket || null;
      const t = now(), id = previo ? previo.id : "x_" + rid();
      const us = await nombres(todos);
      let data, ev;
      if (previo) {
        const p = previo.data, cambios = [];
        const M = (c) => V.plata(c, gr.g.moneda);
        if (p.descripcion !== g.descripcion) cambios.push(`Descripción: “${p.descripcion}” → “${g.descripcion}”`);
        if (p.monto !== g.monto) cambios.push(`Monto: ${M(p.monto)} → ${M(g.monto)}`);
        if (p.fecha !== g.fecha) cambios.push(`Fecha: ${p.fecha.split("-").reverse().join("/")} → ${g.fecha.split("-").reverse().join("/")}`);
        const quien = (ps) => ps.map((x) => `${us[x.userId] || "?"}${ps.length > 1 ? ` ${M(x.monto)}` : ""}`).join(", ");
        if (quien(p.pagos) !== quien(g.pagos)) cambios.push(`Pagó: ${quien(p.pagos)} → ${quien(g.pagos)}`);
        const rep = (r) => J([r.modo, r.partes.map((x) => [x.userId, Number(x.valor)]).sort((x, y) => (x[0] < y[0] ? -1 : 1))]);
        if (rep(p.reparto) !== rep(g.reparto)) cambios.push("Cambió cómo se divide");
        if ((p.ticket || null) !== (g.ticket || null)) cambios.push(g.ticket ? "Foto del ticket nueva" : "Sacó la foto del ticket");
        if (!cambios.length) return { id, estado: await estado(me) };
        data = { ...g, historial: [...(p.historial || []), { por: me.id, cuando: t, cambios }].slice(-20), editadoPor: me.id };
        ev = await evento(a.groupId, me.id, "gasto", id, { accion: "editó", descripcion: g.descripcion, monto: g.monto, cambios });
      } else {
        data = { ...g, historial: [] };
        ev = await evento(a.groupId, me.id, "gasto", id, { accion: "agregó", descripcion: g.descripcion, monto: g.monto });
      }
      await db.batch([
        previo ? [`update vq_items set data = $2, upd = $3, borrado = null where id = $1`, [id, J(data), t]]
          : [`insert into vq_items (id, group_id, tipo, data, creado_por, creado, upd) values ($1, $2, 'gasto', $3, $4, $5, $5)`, [id, a.groupId, J(data), me.id, t]],
        ev,
      ]);
      const afectados = [...new Set([...g.pagos.map((p) => p.userId), ...g.reparto.partes.map((p) => p.userId), ...(previo ? [...previo.data.pagos.map((p) => p.userId), ...previo.data.reparto.partes.map((p) => p.userId)] : [])])].filter((u) => u !== me.id);
      await Promise.all(afectados.map((u) => {
        const parte = V.miParte({ ...g, monto: g.monto }, u);
        const extra = parte == null ? "" : parte > 0 ? ` · te deben ${V.plata(parte, gr.g.moneda)}` : parte < 0 ? ` · debés ${V.plata(-parte, gr.g.moneda)}` : "";
        return avisar([u], "gasto", { title: gr.g.par ? me.nombre : gr.g.nombre, body: `${me.nombre} ${previo ? "editó" : "agregó"} “${g.descripcion}”${extra}`, url: `/vaquita/#/x/${id}`, tag: a.groupId });
      }));
      return { id, estado: await estado(me) };
    },
    async gastoBorrar(me, a) {
      const [it] = await db.q(`select * from vq_items where id = $1 and tipo = 'gasto'`, [a.id]);
      if (!it) fail(404, "Ese gasto ya no existe.");
      await miembroDe(me.id, it.group_id);
      const restaurar = !!a.restaurar;
      await db.batch([
        [`update vq_items set borrado = $2, upd = $3 where id = $1`, [a.id, restaurar ? null : now(), now()]],
        await evento(it.group_id, me.id, "gasto", a.id, { accion: restaurar ? "restauró" : "eliminó", descripcion: it.data.descripcion, monto: it.data.monto }),
      ]);
      if (!restaurar) {
        const af = [...new Set([...it.data.pagos.map((p) => p.userId), ...it.data.reparto.partes.map((p) => p.userId)])].filter((u) => u !== me.id);
        const [g] = await db.q(`select nombre, par from vq_groups where id = $1`, [it.group_id]);
        await avisar(af, "gasto", { title: g.par ? me.nombre : g.nombre, body: `${me.nombre} eliminó “${it.data.descripcion}”`, url: `/vaquita/#/g/${it.group_id}`, tag: it.group_id });
      }
      return { estado: await estado(me) };
    },
    async ticket(me, a) {
      if (!blob) fail(500, "Falta conectar el almacenamiento de fotos.");
      const b64 = String(a.data || "").replace(/^data:image\/\w+;base64,/, "");
      const buf = Buffer.from(b64, "base64");
      if (!buf.length || buf.length > 3e6) fail(400, "La foto es muy grande.");
      if (!(buf[0] === 0xff && buf[1] === 0xd8)) fail(400, "La foto tiene que ser JPG.");
      const key = `vaquita/tickets/${rid(20)}.jpg`;
      await blob.put(key, buf, { access: "private", addRandomSuffix: false, contentType: "image/jpeg" });
      return { ticket: key };
    },
    async comentar(me, a) {
      const [it] = await db.q(`select * from vq_items where id = $1 and tipo = 'gasto'`, [a.gastoId]);
      if (!it) fail(404, "Ese gasto ya no existe.");
      await miembroDe(me.id, it.group_id);
      const texto = txt(a.texto, 500);
      if (!texto) fail(400, "Escribí algo.");
      const id = "c_" + rid(), t = now();
      await db.batch([
        [`insert into vq_items (id, group_id, tipo, data, creado_por, creado, upd) values ($1, $2, 'comentario', $3, $4, $5, $5)`, [id, it.group_id, J({ gastoId: a.gastoId, texto }), me.id, t]],
        await evento(it.group_id, me.id, "comentario", a.gastoId, { descripcion: it.data.descripcion, texto }),
      ]);
      const af = [...new Set([it.creado_por, ...it.data.pagos.map((p) => p.userId), ...it.data.reparto.partes.map((p) => p.userId)])].filter((u) => u !== me.id);
      await avisar(af, "gasto", { title: `“${it.data.descripcion}”`, body: `${me.nombre}: ${texto}`, url: `/vaquita/#/x/${a.gastoId}`, tag: it.group_id });
      return { estado: await estado(me) };
    },
    // Registrar uno o varios pagos (uno por grupo) en los que participás
    async pagar(me, a) {
      const pagos = (a.pagos || []).filter((p) => p && Number.isInteger(p.monto) && p.monto > 0);
      if (!pagos.length) fail(400, "Poné un monto mayor a cero.");
      const metodo = METODOS.includes(a.metodo) ? a.metodo : "otro";
      const fecha = /^\d{4}-\d{2}-\d{2}$/.test(a.fecha || "") ? a.fecha : new Date(now() - 3 * 36e5).toISOString().slice(0, 10);
      const lote = "l_" + rid(), t = now(), q = [];
      let otro = null;
      for (const p of pagos) {
        if (p.de === p.a || (p.de !== me.id && p.a !== me.id)) fail(403, "Solo podés registrar pagos en los que participás.");
        const ms = (await db.q(`select user_id from vq_members where group_id = $1 and salio is null`, [p.groupId])).map((r) => r.user_id);
        if (!ms.includes(p.de) || !ms.includes(p.a)) fail(403, "Esa persona no está en el grupo.");
        otro = p.de === me.id ? p.a : p.de;
        const id = "p_" + rid();
        q.push([`insert into vq_items (id, group_id, tipo, data, creado_por, creado, upd) values ($1, $2, 'pago', $3, $4, $5, $5)`, [id, p.groupId, J({ de: p.de, a: p.a, monto: p.monto, metodo, fecha, lote }), me.id, t]]);
        q.push(await evento(p.groupId, me.id, "pago", id, { de: p.de, a: p.a, monto: p.monto, metodo, lote }));
      }
      await db.batch(q);
      const total = pagos.reduce((s, p) => s + (p.de === otro ? p.monto : -p.monto), 0);
      const [g] = await db.q(`select moneda from vq_groups where id = $1`, [pagos[0].groupId]);
      await avisar([otro], "pago", { title: "Vaquita", body: total >= 0 ? `${me.nombre} anotó que le pagaste ${V.plata(Math.abs(total), g.moneda)}` : `${me.nombre} anotó que te pagó ${V.plata(Math.abs(total), g.moneda)}`, url: `/vaquita/#/a/${me.id}`, tag: `pago-${me.id}` });
      return { lote, estado: await estado(me) };
    },
    async pagoDeshacer(me, a) {
      const its = await db.q(`select * from vq_items where tipo = 'pago' and data->>'lote' = $1 and borrado is null`, [String(a.lote || "")]);
      if (!its.length) fail(404, "Ese pago ya no existe.");
      if (its.some((i) => i.data.de !== me.id && i.data.a !== me.id)) fail(403, "Solo puede deshacerlo quien participó del pago.");
      const t = now();
      await db.batch([
        ...its.map((i) => [`update vq_items set borrado = $2, upd = $2 where id = $1`, [i.id, t]]),
        ...(await Promise.all(its.map((i) => evento(i.group_id, me.id, "pago-deshecho", i.id, { de: i.data.de, a: i.data.a, monto: i.data.monto })))),
      ]);
      return { estado: await estado(me) };
    },
    async leer(me, a) {
      const h = Number(a.hasta) || 0;
      await db.q(`insert into vq_reads (user_id, hasta) values ($1, $2) on conflict (user_id) do update set hasta = greatest(vq_reads.hasta, excluded.hasta)`, [me.id, h]);
      return { ok: true };
    },
    // "Recordarle": una notificación amable, como mucho una por día por persona
    async recordar(me, a) {
      const st = await estado(me);
      const am = V.saldosAmigos(me.id, st.grupos, st.gastos, st.pagos)[a.userId];
      const ars = am ? am.total.ARS || Object.values(am.total)[0] || 0 : 0;
      if (!(ars > 0)) fail(400, "No te debe nada.");
      const k = `rec|${me.id}|${a.userId}`, hoy = hoyAR(now());
      const [r] = await db.q(`select v from vq_kv where k = $1`, [k]);
      if (r && r.v === hoy) fail(429, "Ya le recordaste hoy. Probá mañana.");
      await db.q(`insert into vq_kv (k, v) values ($1, $2) on conflict (k) do update set v = excluded.v`, [k, J(hoy)]);
      await avisar([a.userId], "recordar", { title: "Vaquita", body: `${me.nombre} te recuerda que le debés ${V.plata(ars)}. Cuando le pagues, anotalo acá.`, url: `/vaquita/#/a/${me.id}`, tag: `rec-${me.id}` });
      return { ok: true };
    },
    async push(me, a) {
      const s = a.sub;
      let host = "";
      try { host = s && typeof s.endpoint === "string" && /^https:\/\//.test(s.endpoint) ? new URL(s.endpoint).hostname : ""; } catch (e) { host = ""; }
      if (!host || !PUSH_HOST_RE.test(host) || !s.keys || !s.keys.p256dh || !s.keys.auth || J(s).length > 4000) fail(400, "Suscripción inválida.");
      await db.q(`insert into vq_push (endpoint, user_id, sub, creado) values ($1, $2, $3, $4) on conflict (endpoint) do update set user_id = excluded.user_id, sub = excluded.sub`, [s.endpoint, me.id, J(s), now()]);
      return { ok: true };
    },
    async pushQuitar(me, a) { await db.q(`delete from vq_push where endpoint = $1 and user_id = $2`, [String(a.endpoint || ""), me.id]); return { ok: true }; },
  };
  const PUBLICAS = new Set(["registrar", "unirse"]);

  // Recordatorio de los lunes: a quien lo pidió y debe algo
  // Corre como mucho una vez por día y solo los lunes (hora argentina), aunque alguien llame a la URL a mano
  async function lunes() {
    const t = now(), hoy = hoyAR(t);
    if (new Date(t - 3 * 36e5).getUTCDay() !== 1) return { enviados: 0, motivo: "no es lunes" };
    const tomado = await db.q(`insert into vq_kv (k, v) values ('cron-lunes', $1) on conflict (k) do update set v = excluded.v where vq_kv.v <> excluded.v returning k`, [J(hoy)]);
    if (!tomado.length) return { enviados: 0, motivo: "ya corrió hoy" };
    const us = await db.q(`select * from vq_users where not borrado and (avisos->>'lunes') = 'true'`);
    let enviados = 0;
    for (const u of us) {
      const st = await estado(u);
      const am = V.saldosAmigos(u.id, st.grupos, st.gastos, st.pagos);
      const debo = Object.values(am).reduce((s, x) => s + Math.min(0, x.total.ARS || 0), 0);
      if (debo < 0) { await avisar([u.id], "lunes", { title: "Vaquita", body: `Debés ${V.plata(-debo)} en total. Tocá para ver a quién.`, url: "/vaquita/#/amigos", tag: "lunes" }); enviados++; }
    }
    return { enviados };
  }

  return async function handler(req, res) {
    const send = (status, body, headers = {}) => {
      res.statusCode = status;
      res.setHeader("Cache-Control", "no-store");
      Object.entries(headers).forEach(([k, v]) => res.setHeader(k, v));
      if (body === undefined) { res.end(); return; }
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.end(J(body));
    };
    try {
      if (!db) return send(503, { error: "Falta conectar la base de datos.", code: "db" });
      await init();
      const q = req.query || {};
      const token = req.headers["x-vaq-token"] || "";
      if (req.method === "GET" && q.invite) return send(200, await infoInvitacion(q.invite));
      if (req.method === "GET" && q.cron === "lunes") {
        // Con CRON_SECRET (recomendado) Vercel manda "Authorization: Bearer ..." y es lo único que se acepta.
        // Sin él queda el user-agent, que se puede falsificar: por eso lunes() además corre una sola vez por día.
        const ok = env.CRON_SECRET ? igual(req.headers.authorization || "", `Bearer ${env.CRON_SECRET}`) : /vercel-cron/i.test(req.headers["user-agent"] || "");
        if (!ok) return send(401, { error: "No autorizado." });
        return send(200, await lunes());
      }
      const me = await userByToken(token, req.method === "GET" && !q.ticket);
      if (req.method === "GET" && q.ticket) {
        if (!me) return send(401, { error: "Entrá de nuevo.", code: "token" });
        const key = String(q.ticket);
        if (!TICKET_RE.test(key) || !blob) return send(404, { error: "No está esa foto." });
        const [it] = await db.q(`select group_id from vq_items where tipo = 'gasto' and data->>'ticket' = $1`, [key]);
        if (!it) return send(404, { error: "No está esa foto." });
        await miembroDe(me.id, it.group_id);
        const r = await blob.get(key, { access: "private", useCache: false });
        if (!r || !r.stream) return send(404, { error: "No está esa foto." });
        res.statusCode = 200;
        res.setHeader("Content-Type", "image/jpeg");
        // Cada foto tiene un nombre único y no cambia: el navegador la guarda y no la vuelve a pedir
        res.setHeader("Cache-Control", "private, max-age=2592000, immutable");
        res.end(Buffer.from(await new Response(r.stream).arrayBuffer()));
        return undefined;
      }
      if (req.method === "GET") {
        if (!me) return send(401, { error: "Entrá de nuevo.", code: "token" });
        const v = version(me.v_evento, me.upd, me.v_grupos);
        if (req.headers["if-none-match"] === v) return send(304, undefined, { ETag: v });
        return send(200, { estado: await estado(me) }, { ETag: v });
      }
      if (req.method !== "POST") return send(405, { error: "Método no permitido." });
      const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
      const op = OPS[body.op];
      if (!op) return send(400, { error: "Operación desconocida." });
      if (!me && !PUBLICAS.has(body.op)) return send(401, { error: "Entrá de nuevo.", code: "token" });
      return send(200, await op(me, body, { token }));
    } catch (e) {
      if (e instanceof Err) return send(e.status, { error: e.message });
      const msg = String((e && e.message) || e);
      console.error("vaquita", e);
      return send(500, { error: /connect|database|password|getaddrinfo|ENOTFOUND|fetch failed/i.test(msg) ? "No se pudo conectar con la base de datos." : "Algo falló en el servidor." });
    }
  };
}

// Adaptadores de base: Neon (HTTP, en Vercel) y PGlite (pruebas)
export function neonDb(sql) {
  return {
    q: (text, params = []) => sql.query(text, params),
    batch: (list) => sql.transaction(list.map(([t, p]) => sql.query(t, p || []))),
  };
}
export function pgliteDb(pg) {
  return {
    q: async (text, params = []) => (await pg.query(text, params)).rows,
    batch: (list) => pg.transaction(async (tx) => { const out = []; for (const [t, p] of list) out.push((await tx.query(t, p || [])).rows); return out; }),
  };
}
