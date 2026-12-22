// Usa la API de verdad (Postgres en memoria) con operaciones al azar y compara contra una cuenta hecha aparte
import {PGlite} from "@electric-sql/pglite"; import {createVaquitaHandler,pgliteDb} from "../../lib/vaquita.js"; import * as V from "../../lib/vaquita-core.js";
const h=createVaquitaHandler({db:pgliteDb(new PGlite()),blob:null,push:{generarClaves:()=>({publicKey:"a",privateKey:"b"}),enviar:async()=>{}},env:{POMODORO_KEY:"clave-de-prueba-larga"}});
const call=(tok,body)=>new Promise((ok,no)=>{let s=200;const res={statusCode:200,setHeader(){},writeHead(c){s=c},status(c){this.statusCode=c;return this},json(x){ok(x)},end(x){try{ok(JSON.parse(x||"{}"))}catch(e){no(e)}}};Promise.resolve(h({method:"POST",headers:{"x-vaq-token":tok||""},query:{},body},res)).catch(no)});
let sd=11;const ri=n=>(sd=(sd*48271)%2147483647)%n;
const must=r=>{if(r.error)throw new Error(r.error);return r};
const A=must(await call("",{op:"registrar",nombre:"P0",clave:"clave-de-prueba-larga"}));const T=[A.token],U=[A.estado.yo.id];let ops=0,malos=0,chk=0;
const inv=must(await call(T[0],{op:"grupoNuevo",nombre:"x",tipo:"viaje",color:"azul"}));const c0=must(await call(T[0],{op:"invitar",groupId:inv.groupId})).code;
for(let i=1;i<5;i++){const r=must(await call("",{op:"unirse",code:c0,nombre:"P"+i}));T.push(r.token);U.push(r.estado.yo.id)}
// reparto hecho aparte, con enteros grandes
const cuota=(M,ps)=>{const o=[...ps].sort((a,b)=>a.userId<b.userId?-1:1),W=o.reduce((a,p)=>a+BigInt(p.valor),0n);let q=BigInt(M);const v=o.map(p=>BigInt(M)*BigInt(p.valor)/W);v.forEach(x=>q-=x);return o.map((p,i)=>[p.userId,Number(v[i]+(BigInt(i)<q?1n:0n))])};
for(let gi=0;gi<25;gi++){
 const n=3+ri(3)*(gi%2),M=U.slice(0,n),mon=["ARS","BRL"][ri(2)];
 const gid=must(await call(T[0],{op:"grupoNuevo",nombre:"g"+gi,tipo:"viaje",color:"azul",moneda:mon,miembros:M.slice(1)})).groupId;
 must(await call(T[0],{op:"grupoEditar",id:gid,moneda:mon,simplificar:gi%3>0}));
 const G=new Map(),P=new Map();let st;
 for(let k=0;k<22;k++){ops++;const w=ri(n),z=ri(10);
  if(z<6||!G.size){const ed=z===5&&G.size?[...G.keys()][ri(G.size)]:null;const m=100+ri(9e6);const part=M.filter(()=>ri(4));if(!part.length)part.push(M[0]);const modo=V.MODOS[ri(4)];
   let ps=part.map(userId=>({userId,valor:modo==="partes"?1+ri(4):1}));if(modo==="exactos"||modo==="porcentaje"){const tot=modo==="exactos"?m:10000;ps=cuota(tot,ps.map(p=>({...p,valor:1+ri(5)}))).filter(x=>x[1]).map(([userId,valor])=>({userId,valor}))}
   const q=(ri(3)?[M[ri(n)]]:M.filter(()=>ri(2)).concat()).map(userId=>({userId,valor:1+ri(3)}));if(!q.length)q.push({userId:M[0],valor:1});
   const pagos=cuota(m,q).filter(x=>x[1]).map(([userId,monto])=>({userId,monto}));
   const fecha="2026-12-"+(10+ri(12));let b={op:"gasto",id:ed||undefined,groupId:gid,descripcion:"g"+k,fecha,monto:m,pagos,reparto:{modo,partes:ps}};
   let real={monto:m,pagos,modo,ps,del:false};
   if(!ri(3)){const cot=mon==="ARS"?220.5:0.004545,o={moneda:mon==="ARS"?"BRL":"ARS",cotizacion:cot,monto:m,pagos,reparto:b.reparto};const cv=V.convertir(b,cot);b={...b,...cv,original:o};
     if(cv.monto!==Math.round(m*cot)||cv.pagos.some((p,i)=>Math.abs(p.monto-pagos[i].monto*cot)>1.01)||(modo==="exactos"&&cv.reparto.partes.some((p,i)=>Math.abs(p.valor-ps[i].valor*cot)>1.01)))malos++;
     real={monto:cv.monto,pagos:cv.pagos,modo,ps:cv.reparto.partes,del:false}}
   const r=await call(T[w],b);if(r.error){if(!/monto mayor|quién pagó|valores|reparto|divide/.test(r.error))throw new Error(r.error);continue}G.set(ed||r.id,real)}
  else if(z===6){const id=[...G.keys()][ri(G.size)],g=G.get(id);must(await call(T[w],{op:"gastoBorrar",id,restaurar:g.del}));g.del=!g.del}
  else if(z<9){st=must(await call(T[w],{op:"estado"})).estado;const gr=st.grupos.find(x=>x.id===gid),ds=V.resumenGrupo(gr,st.gastos,st.pagos).deudas.filter(d=>d.de===M[w]||d.a===M[w]);if(ds.length){const d=ds[ri(ds.length)],mm=ri(2)?d.monto:1+ri(d.monto);const r=must(await call(T[w],{op:"pagar",pagos:[{groupId:gid,de:d.de,a:d.a,monto:mm}],metodo:"efectivo",fecha:"2026-12-22"}));P.set(r.lote,{de:d.de,a:d.a,m:mm,w})}}
  else if(P.size){const l=[...P.keys()][ri(P.size)];must(await call(T[P.get(l).w],{op:"pagoDeshacer",lote:l}));P.delete(l)}
  // cuenta aparte
  const s=Object.fromEntries(M.map(u=>[u,0]));for(const g of G.values()){if(g.del)continue;g.pagos.forEach(p=>s[p.userId]+=p.monto);(g.modo==="exactos"?g.ps.map(p=>[p.userId,p.valor]):cuota(g.monto,g.modo==="iguales"?g.ps.map(p=>({...p,valor:1})):g.ps)).forEach(([u,v])=>s[u]-=v)}for(const p of P.values()){s[p.de]+=p.m;s[p.a]-=p.m}
  for(let i=0;i<n;i++){const e=must(await call(T[i],{op:"estado"})).estado,gr=e.grupos.find(x=>x.id===gid),r=V.resumenGrupo(gr,e.gastos,e.pagos);chk++;
   if(M.some(u=>(r.saldos[u]||0)!==s[u]))malos++;
   for(const u of M){const d=V.desglose(gr,e.gastos,e.pagos,u),di=V.porDia(d.movs);if(d.saldo!==s[u]||(di.length&&di.at(-1).acum!==s[u])||di.reduce((a,x)=>a+x.total,0)!==s[u]||di.some((x,i)=>i&&x.fecha<=di[i-1].fecha))malos++;
     if(r.deudas.reduce((a,x)=>a+(x.a===u?x.monto:x.de===u?-x.monto:0),0)!==s[u])malos++}
   for(const d of r.deudas){const q=V.porQueDebe(gr,e.gastos,e.pagos,d);if(q.directo+q.otros!==d.monto||(gr.simplificar===false&&q.otros))malos++}}
 }}
console.log({operaciones:ops,revisiones:chk,errores:malos});
