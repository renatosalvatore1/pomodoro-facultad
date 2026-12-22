/* ---------- Vaquita: cálculos compartidos entre el servidor y la app ----------
   Toda la plata está en centavos y como enteros.
   Gasto:  { id, groupId, descripcion, monto, fecha: "AAAA-MM-DD", pagos: [{ userId, monto }], reparto: { modo, partes: [{ userId, valor }] } }
           modo "iguales" (valor 1 por participante) · "exactos" (valor = centavos) · "porcentaje" (valor = centésimos de %, suman 10000)
           · "partes" (valor = cantidad de partes)
   Pago:   { id, groupId, de, a, monto }  — "de" le pagó a "a" */

export const MODOS = ["iguales", "exactos", "porcentaje", "partes"];
const byId = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

// Reparte un total entero según pesos: piso de cada parte y los centavos que sobran, de a uno, en orden estable por userId
export function prorratear(total, pesos) {
  const ids = Object.keys(pesos).filter((k) => pesos[k] > 0).sort(byId);
  const W = ids.reduce((a, k) => a + pesos[k], 0);
  const out = {};
  if (!W) return out;
  let usado = 0;
  // Con montos grandes el producto pasa lo que un número común representa exacto: ahí la cuenta va con enteros grandes
  const exacto = (p) => (total * p <= Number.MAX_SAFE_INTEGER || !Number.isInteger(p) || !Number.isInteger(W)
    ? Math.floor((total * p) / W) : Number((BigInt(total) * BigInt(p)) / BigInt(W)));
  ids.forEach((k) => { out[k] = exacto(pesos[k]); usado += out[k]; });
  let resto = total - usado;
  for (let i = 0; resto > 0; i = (i + 1) % ids.length) { out[ids[i]] += 1; resto -= 1; }
  return out;
}

// Parte de cada uno en un gasto: { userId: centavos }
export function partes(g) {
  const r = g.reparto || { modo: "iguales", partes: [] };
  const ps = (r.partes || []).filter((p) => p && p.userId);
  if (r.modo === "exactos") return Object.fromEntries(ps.filter((p) => p.valor > 0).map((p) => [p.userId, Math.round(p.valor)]));
  const pesos = {};
  ps.forEach((p) => { pesos[p.userId] = r.modo === "iguales" ? 1 : Math.max(0, Number(p.valor) || 0); });
  return prorratear(g.monto, pesos);
}
export const pagado = (g) => Object.fromEntries((g.pagos || []).filter((p) => p.monto > 0).map((p) => [p.userId, p.monto]));

// Revisa que un gasto cierre; devuelve el error en palabras o null
export function revisarGasto(g, miembros) {
  if (!g || !Number.isInteger(g.monto) || g.monto <= 0) return "Poné un monto mayor a cero.";
  if (g.monto > 1e12) return "El monto es demasiado grande.";
  if (!g.descripcion || !String(g.descripcion).trim()) return "Escribí qué fue.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(g.fecha || "")) return "Elegí la fecha.";
  const pagos = g.pagos || [];
  if (!pagos.length || pagos.some((p) => !Number.isInteger(p.monto) || p.monto < 0)) return "Elegí quién pagó.";
  if (pagos.reduce((a, p) => a + p.monto, 0) !== g.monto) return "Lo que pagó cada uno tiene que sumar el monto.";
  const r = g.reparto;
  if (!r || !MODOS.includes(r.modo)) return "Elegí cómo dividir.";
  const ps = (r.partes || []).filter((p) => p.valor > 0);
  if (!ps.length) return "Elegí entre quiénes se divide.";
  if (ps.some((p) => !Number.isFinite(p.valor) || (r.modo !== "porcentaje" && !Number.isInteger(p.valor)))) return "Revisá los valores del reparto.";
  if (r.modo === "exactos" && ps.reduce((a, p) => a + p.valor, 0) !== g.monto) return "Los montos tienen que sumar el total.";
  if (r.modo === "porcentaje" && Math.round(ps.reduce((a, p) => a + p.valor, 0)) !== 10000) return "Los porcentajes tienen que sumar 100.";
  if (miembros) {
    const ok = new Set(miembros);
    if ([...pagos.map((p) => p.userId), ...ps.map((p) => p.userId)].some((u) => !ok.has(u))) return "Hay alguien que no está en el grupo.";
  }
  const uniq = (l) => new Set(l).size === l.length;
  if (!uniq(pagos.map((p) => p.userId)) || !uniq((r.partes || []).map((p) => p.userId))) return "Hay una persona repetida.";
  return null;
}

// Saldo de cada uno en un grupo: lo que puso − lo que le toca + pagos que hizo − pagos que recibió (siempre suma 0)
export function saldos(gastos, pagos, miembros = []) {
  const s = {};
  miembros.forEach((u) => { s[u] = 0; });
  const add = (u, v) => { s[u] = (s[u] || 0) + v; };
  gastos.forEach((g) => {
    Object.entries(pagado(g)).forEach(([u, v]) => add(u, v));
    Object.entries(partes(g)).forEach(([u, v]) => add(u, -v));
  });
  pagos.forEach((p) => { add(p.de, p.monto); add(p.a, -p.monto); });
  return s;
}

// Orden en que se saldan las deudas: primero separa a la gente en la mayor cantidad de grupitos que se cancelan solos
// (cada grupito ahorra un pago) y, dentro de cada uno, del monto más grande al más chico. Hasta 12 personas con saldo.
function ordenSaldar(ref) {
  const l = Object.entries(ref).filter(([, v]) => v).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]) || byId(a[0], b[0]));
  const n = l.length, orden = [];
  if (n > 12) return l.map(([u]) => u);
  const N = 1 << n, suma = new Array(N).fill(0), mejor = new Array(N).fill(0), saco = new Array(N).fill(0);
  for (let k = 1; k < N; k++) {
    mejor[k] = -1;
    for (let i = 0; i < n; i++) if ((k >> i) & 1) {
      const r = k ^ (1 << i); suma[k] = suma[r] + l[i][1];
      if (mejor[r] > mejor[k]) { mejor[k] = mejor[r]; saco[k] = i; }
    }
    if (suma[k] === 0) mejor[k] += 1;
  }
  const grupitos = []; let act = [];
  for (let k = N - 1; k; k ^= 1 << saco[k]) { if (suma[k] === 0) { act = []; grupitos.push(act); } act.push(saco[k]); }
  grupitos.map((g) => g.sort((x, y) => x - y)).sort((x, y) => x[0] - y[0]).forEach((g) => g.forEach((i) => orden.push(l[i][0])));
  return orden;
}

// Simplificar: el que más debe le paga al que más le deben, y se sigue en orden, con la menor cantidad de pagos posible.
// "ref" fija el orden (los saldos sin contar pagos): así, cuando alguien paga, cambia solo lo que hay entre esos dos
// y no se reacomoda lo que deben los demás.
export function simplificar(s, ref = s) {
  const pos = Object.fromEntries(ordenSaldar(ref).map((u, i) => [u, i]));
  const lugar = (u) => (u in pos ? pos[u] : 1e6);
  const lado = (sg) => Object.entries(s).filter(([, v]) => v * sg > 0).map(([u, v]) => [u, v * sg])
    .sort((a, b) => lugar(a[0]) - lugar(b[0]) || byId(a[0], b[0]));
  const deb = lado(-1), acr = lado(1), out = [];
  while (deb.length && acr.length) {
    const d = deb[0], c = acr[0], m = Math.min(d[1], c[1]);
    out.push({ de: d[0], a: c[0], monto: m });
    d[1] -= m; c[1] -= m;
    if (!d[1]) deb.shift();
    if (!c[1]) acr.shift();
  }
  return out;
}

// Sin simplificar: lo que cada uno le debe a cada uno por los gastos, neto de a pares.
// Todo en centavos enteros: la parte de cada uno se reparte entre los que pagaron sin perder ni agregar centavos.
export function deudasDirectas(gastos, pagos) {
  const m = {};
  const add = (de, a, v) => { if (de === a || !v) return; const k = de < a ? `${de}|${a}` : `${a}|${de}`; m[k] = (m[k] || 0) + (de < a ? v : -v); };
  gastos.forEach((g) => {
    const queda = { ...pagado(g) }, pt = partes(g);
    Object.keys(pt).sort(byId).forEach((u) => {
      Object.entries(prorratear(pt[u], queda)).forEach(([p, v]) => { queda[p] -= v; add(u, p, v); });
    });
  });
  pagos.forEach((p) => add(p.a, p.de, p.monto));
  const out = [];
  Object.entries(m).forEach(([k, v]) => {
    const [x, y] = k.split("|");
    if (v > 0) out.push({ de: x, a: y, monto: v }); else if (v < 0) out.push({ de: y, a: x, monto: -v });
  });
  return out.sort((a, b) => b.monto - a.monto);
}

// Todo lo de un grupo: saldos y quién le paga a quién
export function resumenGrupo(grupo, gastos, pagos) {
  const g = gastos.filter((x) => x.groupId === grupo.id && !x.eliminado);
  const p = pagos.filter((x) => x.groupId === grupo.id && !x.deshecho);
  const miembros = (grupo.miembros || []).map((m) => m.userId);
  const s = saldos(g, p, miembros);
  const deudas = grupo.simplificar === false ? deudasDirectas(g, p) : simplificar(s, saldos(g, [], miembros));
  return { saldos: s, deudas, total: g.reduce((a, x) => a + x.monto, 0), cantidad: g.length };
}

const enOrden = (a, b) => (a.x.fecha < b.x.fecha ? -1 : a.x.fecha > b.x.fecha ? 1 : a.x.creado - b.x.creado);
// Los movimientos (ya ordenados) agrupados por día: lo que cambió ese día y cómo quedó la cuenta hasta ahí
export function porDia(movs) {
  const dias = []; let acum = 0;
  movs.forEach((x) => {
    let d = dias[dias.length - 1];
    if (!d || d.fecha !== x.x.fecha) dias.push((d = { fecha: x.x.fecha, movs: [], total: 0 }));
    d.movs.push(x); d.total += x.v; acum += x.v; d.acum = acum;
  });
  return dias;
}

// De dónde sale el saldo de una persona en un grupo: puso − toca + pago − recibio = saldo, con cada movimiento que lo forma
export function desglose(grupo, gastos, pagos, u) {
  const r = { puso: 0, toca: 0, pago: 0, recibio: 0, movs: [] };
  gastos.filter((x) => x.groupId === grupo.id && !x.eliminado).forEach((x) => {
    const puso = pagado(x)[u] || 0, toca = partes(x)[u] || 0;
    if (!puso && !toca) return;
    r.puso += puso; r.toca += toca;
    r.movs.push({ tipo: "gasto", x, puso, toca, v: puso - toca });
  });
  pagos.filter((x) => x.groupId === grupo.id && !x.deshecho && (x.de === u || x.a === u)).forEach((x) => {
    const v = x.de === u ? x.monto : -x.monto;
    if (v > 0) r.pago += v; else r.recibio -= v;
    r.movs.push({ tipo: "pago", x, v });
  });
  r.saldo = r.puso - r.toca + r.pago - r.recibio;
  r.movs.sort(enOrden);
  return r;
}

// Por qué "de" le debe a "a" lo que dice el grupo: cada gasto y pago entre esos dos (positivo = suma a la deuda).
// Con deudas simplificadas, "otros" es lo que se pasó acá por cuentas con el resto del grupo (directo + otros = total).
export function porQueDebe(grupo, gastos, pagos, d) {
  const movs = [];
  gastos.filter((x) => x.groupId === grupo.id && !x.eliminado).forEach((x) => {
    const e = deudasDirectas([x], []).find((y) => (y.de === d.de && y.a === d.a) || (y.de === d.a && y.a === d.de));
    if (e) movs.push({ tipo: "gasto", x, v: e.de === d.de ? e.monto : -e.monto });
  });
  pagos.filter((x) => x.groupId === grupo.id && !x.deshecho && ((x.de === d.de && x.a === d.a) || (x.de === d.a && x.a === d.de)))
    .forEach((x) => movs.push({ tipo: "pago", x, v: x.de === d.de ? -x.monto : x.monto }));
  movs.sort(enOrden);
  const directo = movs.reduce((t, x) => t + x.v, 0);
  return { movs, directo, otros: d.monto - directo };
}

// Lo mío en un gasto: positivo = me deben, negativo = debo, null = no participo ni pagué
export function miParte(g, yo) {
  const pg = pagado(g)[yo] || 0, pt = partes(g)[yo] || 0;
  if (!pg && !pt) return null;
  return pg - pt;
}

// Saldo con cada amigo, sumando lo que cada grupo en común asigna entre los dos (positivo = me debe)
export function saldosAmigos(yo, grupos, gastos, pagos) {
  const out = {};
  grupos.forEach((gr) => {
    const r = resumenGrupo(gr, gastos, pagos);
    r.deudas.forEach((d) => {
      const otro = d.a === yo ? d.de : d.de === yo ? d.a : null;
      if (!otro) return;
      const v = d.a === yo ? d.monto : -d.monto;
      const o = (out[otro] = out[otro] || { total: {}, porGrupo: {} });
      const mon = gr.moneda || "ARS";
      o.total[mon] = (o.total[mon] || 0) + v;
      o.porGrupo[gr.id] = (o.porGrupo[gr.id] || 0) + v;
    });
  });
  return out;
}

// Reparte un pago entre dos personas en todos los grupos en común: primero compensa lo que se deben al revés y después
// salda las deudas, de la más grande a la más chica. Lo que sobra queda en el primer grupo.
// porGrupo: { groupId: saldo con el otro (positivo = el otro me debe) } · monto: lo que "de" le pagó a "a"
export function repartirPago(porGrupo, de, a, monto, yo) {
  const sentido = (v) => (de === yo ? -v : v); // positivo: "de" le debe a "a" en ese grupo
  const lista = Object.entries(porGrupo).map(([g, v]) => [g, sentido(v)]).filter(([, v]) => v);
  const deudas = lista.filter(([, v]) => v > 0).sort((x, y) => y[1] - x[1]);
  const vuelta = lista.filter(([, v]) => v < 0);
  const out = [];
  vuelta.forEach(([g, v]) => out.push({ groupId: g, de: a, a: de, monto: -v }));
  let resto = monto + vuelta.reduce((s, [, v]) => s - v, 0);
  deudas.forEach(([g, v]) => { if (resto <= 0) return; const m = Math.min(v, resto); out.push({ groupId: g, de, a, monto: m }); resto -= m; });
  if (resto > 0) {
    const g = (deudas[0] || lista[0] || [Object.keys(porGrupo)[0]])[0];
    const prev = out.find((x) => x.groupId === g && x.de === de);
    if (prev) prev.monto += resto; else out.push({ groupId: g, de, a, monto: resto });
  }
  return out.filter((x) => x.monto > 0 && x.groupId);
}

// Ícono del gasto según lo que dice la descripción
const CATS = [
  ["cart", /super|coto|carrefour|\bd[ií]a\b|jumbo|disco|chino|almac[eé]n|verduler|mercado/i],
  ["fork", /cena|almuerzo|desayuno|merienda|resto|cervecer|pizza|comida|bar\b|burger|sushi|helad|caf[eé]|delivery|rappi|pedidos ?ya/i],
  ["fuel", /nafta|combustible|ypf|shell|axion|gnc|peaje/i],
  ["flame", /asado|carne|parrilla|carb[oó]n|le[nñ]a|chori/i],
  ["glass", /bebida|birra|cerveza|vino|fernet|trago|boliche|previa/i],
  ["bolt", /\bluz\b|edesur|edenor|electric|\bgas\b|metrogas|agua|aysa/i],
  ["wifi", /internet|wifi|fibertel|telecentro|personal|movistar|claro|celular|netflix|spotify/i],
  ["theater", /teatro|cine|entrada|recital|show|museo/i],
  ["house", /caba[nñ]a|alquiler|airbnb|hotel|hostel|expensas|depto|casa|mudanza/i],
  ["bus", /taxi|uber|cabify|didi|remis|colectivo|bondi|tren|subte|sube|micro|avi[oó]n|vuelo|pasaje/i],
];
export const categoria = (desc) => (CATS.find(([, re]) => re.test(desc || "")) || ["ticket"])[0];

// "$ 52.000" (con espacio duro) · "US$ 1.250,50"
const SIMB = { ARS: "$", BRL: "R$", USD: "US$", EUR: "€" };
export const MONEDAS = ["ARS", "BRL", "USD", "EUR"];
export const simbolo = (m) => SIMB[m] || "$";
export const NOMBRE_MONEDA = { ARS: "Pesos", BRL: "Reales", USD: "Dólares", EUR: "Euros" };

/* Gasto cargado en otra moneda: se pasa a la moneda del grupo con la cotización (1 unidad de la otra = cot unidades del grupo).
   Lo que puso cada uno y los montos exactos se reparten sin perder centavos: suman justo el total convertido. */
function escalar(lista, clave, total, cot) {
  const base = lista.map((x) => x[clave] * cot), pisos = base.map(Math.floor);
  let resto = total - pisos.reduce((a, b) => a + b, 0);
  const orden = base.map((b, i) => [b - pisos[i], i]).sort((a, b) => b[0] - a[0]);
  for (let k = 0; resto > 0 && orden.length; k = (k + 1) % orden.length) { pisos[orden[k][1]] += 1; resto -= 1; }
  return lista.map((x, i) => ({ ...x, [clave]: pisos[i] }));
}
export function convertir(g, cot) {
  const monto = Math.round(g.monto * cot);
  const pagos = g.pagos.length === 1 ? [{ ...g.pagos[0], monto }] : escalar(g.pagos, "monto", monto, cot);
  const reparto = g.reparto.modo === "exactos" ? { ...g.reparto, partes: escalar(g.reparto.partes, "valor", monto, cot) } : g.reparto;
  return { ...g, monto, pagos, reparto };
}
// Cotización sin perder precisión: 220 · 1187,5 · 0,004545
export const numCot = (v) => (v >= 1 ? String(Math.round(v * 1e4) / 1e4) : v.toFixed(8).replace(/0+$/, "")).replace(".", ",");
// Con un amigo puede haber saldo en varias monedas: la principal (pesos si hay) y el resto. total: { ARS: n, BRL: n }
export function porMoneda(total) {
  const l = Object.entries(total || {}).filter(([, v]) => v).sort((a, b) => (b[0] === "ARS") - (a[0] === "ARS") || Math.abs(b[1]) - Math.abs(a[1]));
  const [moneda, monto] = l[0] || ["ARS", 0];
  return { moneda, monto, resto: l.slice(1) };
}
export const cotTxt = (moneda, cot, base) => `1 ${simbolo(moneda)} = ${simbolo(base)} ${numCot(cot)}`;
export function plata(c, moneda = "ARS", signo = false) {
  const v = Math.abs(c || 0) / 100;
  const txt = v.toLocaleString("es-AR", { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 });
  const s = signo ? (c > 0 ? "+ " : c < 0 ? "− " : "") : c < 0 ? "−" : "";
  return `${s}${SIMB[moneda] || "$"} ${txt}`;
}
// "12.500", "12500", "1.250,50" o "1250.5" → centavos
export function leerMonto(str) {
  let s = String(str == null ? "" : str).replace(/[^\d.,]/g, "");
  if (!s) return null;
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");
  const n = Number(s);
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) : null;
}
