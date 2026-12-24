// Partidas completas por protocolo: npm run banco-pruebas && node dev/partidas.mjs (U=wss://… para el sitio en vivo)
import WebSocket from 'ws';import fs from 'fs';import zlib from 'zlib';import {RETOS} from '../node_modules/.cache/banco.mjs'
const dic=zlib.gunzipSync(fs.readFileSync('data/palabras.txt.gz')).toString().split('\n')
const ok=(n,x,e='')=>console.log(x?'✓':'✗ FALLA',n,e)
const cli=nom=>new Promise(r=>{const w=new WebSocket(process.env.U||'ws://localhost:8787',{agent:globalThis.AGENTE});const c={l:[],on:()=>{},w,e:m=>w.send(JSON.stringify(m)),h:{}};w.on('open',()=>c.e({t:'hola',nombre:nom}));w.on('message',d=>{const m=JSON.parse(d);c.h[m.t]=m;if(m.t==='perfil'&&m.premio)c.premio=m.premio;if(m.t==='perfil'){c.p=m.p;r(c)}c.on(m)})})
const hasta=(f,ms=110e3)=>new Promise(r=>{const t=Date.now(),i=setInterval(()=>{if(f()||Date.now()-t>ms){clearInterval(i);r(!!f())}},50)})
const parti=async(juego,op,juega)=>{const a=await cli('Uno');a.e({t:'crear',juego,op});await hasta(()=>a.h.sala);const cod=a.h.sala.s.cod;let b;for(let i=0;i<14&&a.h.sala.s.jug.length<2;i++){b?.w.close();b=await cli('Dos');b.e({t:'unir',cod});await hasta(()=>b.h.sala||b.h.nosala,4000)};for(const c of [a,b])c.on=m=>{const v=m.t==='juego'?m.v:m.t==='g'?m.d:null;if(v)juega(c,v,c===a)};a.e({t:'iniciar'});const fin=await hasta(()=>a.premio&&b.premio);ok(juego+' termina con premio para ambos',fin,JSON.stringify(a.h.sala.s.res?.map(x=>[x.nombre,x.pos,x.pts,x.gano]))+' tr '+a.premio?.tr+'/'+b.premio?.tr+' xp '+a.premio?.xp);return [a,b]}
const errs=[]
await Promise.all([
 parti('cultura',{n:7},(c,v)=>{if(v.k==='estado'&&v.fase==='pregunta'&&c.n!==v.n){c.n=v.n;if(v.n===0)c.e({t:'g',d:{k:'mitad'}});setTimeout(()=>c.e({t:'g',d:{k:'resp',r:Math.random()*4|0}}),300)}if(v.k==='mitad')ok('cultura 50/50',v.fuera.length===2)}),
 parti('abismo',{},(c,v,a)=>{if(v.k==='estado'&&v.fase==='pregunta'&&c.n!==v.n){c.n=v.n;const R=RETOS.find(r=>r.q===v.q),l=[...R.r].sort((x,y)=>x.m-y.m);c.e({t:'g',d:{k:'resp',t:'zzxqk'}});c.e({t:'g',d:{k:'resp',t:(a?l.at(-1):l[0]).n}})}if(v.k==='no')c.no=1;if(v.k==='si')c.si=(c.si||0)+1}).then(([a,b])=>{ok('abismo rechaza basura y acepta 7',a.no&&a.si===7&&b.si===7,a.si+' '+b.si)}),
 parti('bomba',{},(c,v,a)=>{if(v.k==='estado'&&v.fase==='juega'&&v.turno===c.p.id){if(v.ronda<14||a){const p=dic.filter(x=>x.includes(v.sil));setTimeout(()=>c.e({t:'g',d:{k:'pal',t:p[Math.random()*p.length|0]}}),150)}}}),
 (async()=>{const c=await cli('Ran');c.e({t:'rank',k:'liga'});await hasta(()=>c.h.rank,3000);ok('ranking',!!c.h.rank,JSON.stringify(c.h.rank).slice(0,120));c.e({t:'comprar',id:'a_nada'});c.e({t:'nombre',n:'<b>Ran</b>'});await hasta(()=>c.p.nombre!=='Ran',2000);ok('nombre limpio',!/[<>]/.test(c.p.nombre),c.p.nombre)
 // rápida: dos desconocidos acaban en la misma sala
 const [x,y]=[await cli('X'),await cli('Y')];x.e({t:'rapida',juego:'cultura'});await hasta(()=>x.h.sala,3000);y.e({t:'rapida',juego:'cultura'});await hasta(()=>y.h.sala,3000);ok('jugar en línea empareja',x.h.sala.s.cod===y.h.sala.s.cod)
 for(const z of [x,y,c])z.w.close()})()
]);process.exit()
