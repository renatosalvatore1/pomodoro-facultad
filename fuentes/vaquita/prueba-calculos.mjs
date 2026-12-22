const V=await import(process.argv[2]);
let seed=7;const R=()=>(seed=(seed*1103515245+12345)%2147483648)/2147483648,ri=n=>Math.floor(R()*n);
const c={casos:0,sumaNo0:0,simpMal:0,simpMasDeN1:0,simpNoOptimo:0,simpUnidPagarTodo:0,directoNoCoincide:0,desgloseMal:0,porQueMal:0,directoResto:0,directoSinTransf:0,reaparece:0,repartoMal:0,convMal:0};
const opt=s=>{const v=Object.values(s).filter(x=>x);const n=v.length;const d=new Int8Array(1<<n),t=new Float64Array(1<<n);for(let m=1;m<1<<n;m++){const b=31-Math.clz32(m&-m);t[m]=t[m&(m-1)]+v[b];let k=0;for(let i=0;i<n;i++)if(m>>i&1)k=Math.max(k,d[m^(1<<i)]);d[m]=k+(t[m]===0?1:0)}return n-d[(1<<n)-1]};
for(let it=0;it<30000;it++){c.casos++;
 const n=2+ri(6),U=[...'abcdefgh'].slice(0,n),gr={id:'g',miembros:U.map(userId=>({userId}))},gs=[],ps=[];
 for(let k=0;k<1+ri(6);k++){const monto=1+ri([100000,5e7,5e10][ri(3)]);const part=U.filter(()=>R()<.7);if(!part.length)part.push(U[0]);
  const modo=V.MODOS[ri(4)];let P;
  if(modo==='iguales')P=part.map(userId=>({userId,valor:1}));
  else if(modo==='partes')P=part.map(userId=>({userId,valor:1+ri(4)}));
  else{const o=V.prorratear(modo==='exactos'?monto:10000,Object.fromEntries(part.map(u=>[u,1+ri(9)])));P=Object.entries(o).filter(([,v])=>v).map(([userId,valor])=>({userId,valor}))}
  const pg=V.prorratear(monto,Object.fromEntries((R()<.6?[U[ri(n)]]:U.filter(()=>R()<.5).concat(U[0])).map(u=>[u,1+ri(5)])));
  const g={groupId:'g',descripcion:'x',fecha:'2026-12-01',monto,pagos:Object.entries(pg).filter(([,v])=>v).map(([userId,monto])=>({userId,monto})),reparto:{modo,partes:P}};
  const e=V.revisarGasto(g,U);if(e)throw e;
  if(Object.values(V.partes(g)).reduce((a,b)=>a+b,0)!==monto)c.repartoMal++;
  const x=V.convertir(g,[220,1187.53,.0045,5.43][ri(4)]);if(x.monto>0&&(x.pagos.reduce((a,p)=>a+p.monto,0)!==x.monto||Object.values(V.partes(x)).reduce((a,b)=>a+b,0)!==x.monto))c.convMal++;
  gs.push(g)}
 if(R()<.4){const i=ri(n);ps.push({groupId:'g',de:U[i],a:U[(i+1)%n],monto:1+ri(1e6)})}
 const r=V.resumenGrupo(gr,gs,ps),s=r.saldos;
 if(Object.values(s).reduce((a,b)=>a+b,0))c.sumaNo0++;
 for(const u of U){const d=V.desglose(gr,gs,ps,u);if(d.saldo!==s[u]||d.movs.reduce((a,x)=>a+x.v,0)!==s[u])c.desgloseMal++}
 const net=ds=>{const m={};U.forEach(u=>m[u]=0);ds.forEach(d=>{m[d.de]-=d.monto;m[d.a]+=d.monto});return m};
 const same=(a,b)=>U.every(u=>a[u]===b[u]);
 if(!same(net(r.deudas),s))c.simpMal++;
 if(r.deudas.length>Math.max(0,n-1))c.simpMasDeN1++;
 if(r.deudas.length>opt(s))c.simpNoOptimo++;
 if(Object.values(V.resumenGrupo(gr,gs,[...ps,...r.deudas.map(d=>({groupId:'g',...d}))]).saldos).some(v=>v))c.simpUnidPagarTodo++;
 for(const d of r.deudas){const q=V.resumenGrupo(gr,gs,[...ps,{groupId:'g',...d}]).deudas;if(q.some(z=>(z.de===d.de&&z.a===d.a)||(z.de===d.a&&z.a===d.de))){c.reaparece++;break}}
 const g2={...gr,simplificar:false},rd=V.resumenGrupo(g2,gs,ps);
 if(!same(net(rd.deudas),s))c.directoNoCoincide++;
 for(const d of rd.deudas)if(V.porQueDebe(g2,gs,ps,d).otros)c.porQueMal++;
 const fin=V.resumenGrupo(g2,gs,[...ps,...rd.deudas.map(d=>({groupId:'g',...d}))]);
 if(Object.values(fin.saldos).some(v=>v))c.directoResto++; if(!fin.deudas.length&&Object.values(fin.saldos).some(v=>v))c.directoSinTransf++;
}
console.log(c);
// pagos entre varios grupos
let mal=0;for(let i=0;i<50000;i++){const pg={};for(let k=0;k<1+ri(4);k++)pg['g'+k]=ri(2001)-1000;const net=Object.values(pg).reduce((a,b)=>a+b,0);if(!net)continue;const de=net>0?'o':'y',a=net>0?'y':'o',m=R()<.5?Math.abs(net):1+ri(1500);const o=V.repartirPago(pg,de,a,m,'y');const tot=o.reduce((s,p)=>s+(p.de===de?p.monto:-p.monto),0);const q={...pg};o.forEach(p=>q[p.groupId]+=p.de==='y'?p.monto:-p.monto);if(tot!==m||(m===Math.abs(net)&&Object.values(q).some(v=>v)))mal++}
console.log('repartirPago mal:',mal);
