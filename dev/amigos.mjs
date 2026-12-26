// Amigos, invitaciones y mensajes por protocolo, con dos copias del servidor que solo comparten un caché de mentira.
// npm run servidor && node dev/amigos.mjs      (U=wss://… prueba contra un sitio en vivo, sin levantar nada)
import http from 'node:http'; import { spawn } from 'node:child_process'; import WebSocket from 'ws'
const ok = (n, x, e = '') => { console.log(x ? '✓' : '✗ FALLA', n, e); if (!x) process.exitCode = 1 }, vivo = process.env.U
let gets = 0, sets = 0; const hijos = []
if (!vivo) {
  const kv = new Map()
  http.createServer((q, r) => { let b = ''; q.on('data', d => b += d); q.on('end', () => { if (q.method === 'POST') { sets++; kv.set(q.url, b); return r.end('{}') } gets++; const v = kv.get(q.url); if (!v) { r.statusCode = 404; return r.end() } r.setHeader('x-vercel-cache-state', 'fresh'); r.end(v) }) }).listen(8790)
  for (const p of ['8791', '8792']) hijos.push(spawn('node', ['api/_servidor.cjs'], { stdio: 'inherit', env: { ...process.env, PUERTO: p, RUNTIME_CACHE_ENDPOINT: 'http://localhost:8790/', RUNTIME_CACHE_HEADERS: '{}' } }))
  await new Promise(r => setTimeout(r, 900))
}
const A = vivo ?? 'ws://localhost:8791', B = vivo ?? 'ws://localhost:8792'
const hasta = (f, ms = 40e3) => new Promise(r => { const t = Date.now(), i = setInterval(() => { if (f() || Date.now() - t > ms) { clearInterval(i); r(f() ? (Date.now() - t) / 1000 + ' s' : '') } }, 40) })
const cli = (u, nombre, ficha, sala) => new Promise(r => { const w = new WebSocket(u, { agent: globalThis.AGENTE }), c = { w, h: {}, l: [], e: m => w.send(JSON.stringify(m)), de: t => c.l.filter(m => m.t === t) }; w.on('open', () => c.e({ t: 'hola', nombre, ficha, sala })); w.on('message', d => { const m = JSON.parse(d); c.h[m.t] = m; c.l.push(m); if (m.p) { c.p = m.p; c.f = m.ficha; if (m.t === 'perfil') r(c) } }) })
let a = await cli(A, 'Ana'), b = await cli(B, 'Beto'); await hasta(() => a.h.amigos?.enlace)
b.e({ t: 'am-enlace', k: a.h.amigos.enlace.slice(0, -2) + 'xx' }); ok('enlace falso se rechaza', await hasta(() => b.h.aviso, 3e3)); ok('no agrega con enlace falso', !b.p.amigos?.length)
b.e({ t: 'am-enlace', k: a.h.amigos.enlace }); ok('el enlace agrega a quien lo abre', await hasta(() => b.p.amigos?.length === 1, 3e3))
ok('y al dueño, en otra copia', await hasta(() => a.p.amigos?.length === 1)); ok('avisa quién lo agregó', a.h.amigo?.de.nombre === 'Beto')
a.e({ t: 'am-ve', ve: true }); b.e({ t: 'am-ve', ve: true })
ok('se ven en línea', await hasta(() => a.h.amigos.l[0]?.on && b.h.amigos.l[0]?.on))
a.e({ t: 'crear', juego: 'cultura' }); await hasta(() => a.h.sala); a.e({ t: 'am-invita', id: b.p.id })
ok('la invitación llega', await hasta(() => b.h.invita), b.h.invita?.cod); ok('con la sala correcta', b.h.invita?.cod === a.h.sala.s.cod && b.h.invita?.de.nombre === 'Ana')
ok('no manda la misma dos veces seguidas', (a.e({ t: 'am-invita', id: b.p.id }), await hasta(() => a.de('invitado').length > 1, 1500)) === '')
ok('se ve a qué juega, sin el código de una sala privada', await hasta(() => b.h.amigos.l[0]?.sala?.juego === 'cultura' && b.h.amigos.l[0].sala.cod === ''))
await Promise.all([...Array(5)].map((_, i) => new Promise(r => setTimeout(() => { a.e({ t: 'am-dm', id: b.p.id, m: 'hola ' + i }); r() }, i * 450))))
ok('llegan los 5 mensajes', await hasta(() => b.de('dm').length >= 5)); b.e({ t: 'am-dm', id: a.p.id, m: 'va' }); ok('y la respuesta', await hasta(() => a.l.some(m => m.t === 'dm' && m.m === 'va' && !m.mio)))
// Tres personas escriben a la vez al buzón de alguien desconectado, desde copias distintas
const f0 = b.f; b.w.close(); await new Promise(r => setTimeout(r, 300)); ok('se ve desconectado', await hasta(() => a.h.amigos.l[0]?.on === false))
const [c, d] = await Promise.all([cli(A, 'Caro'), cli(B, 'Dany')]); const enl = b.h.amigos.enlace; c.e({ t: 'am-enlace', k: enl }); d.e({ t: 'am-enlace', k: enl }); a.e({ t: 'am-dm', id: b.p.id, m: 'para luego' })
await new Promise(r => setTimeout(r, 6500)); b = await cli(A, 'Beto', f0)
ok('al volver recibe todo aunque se escribiera a la vez', await hasta(() => b.p.amigos?.length === 3 && b.h.dm?.m === 'para luego'), b.p.amigos?.map(x => x.nombre).join()); ok('sin repetir lo ya visto', b.de('dm').length === 1, b.de('dm').map(x => x.m).join())
const f1 = b.f; b.w.close(); b = await cli(B, 'Beto', f1); await new Promise(r => setTimeout(r, 1500)); ok('ni al cambiar de copia', b.de('dm').length === 0)
// Solicitud a alguien de la misma sala. En vivo puede tocar otra copia: se reintenta como el navegador
const cod = a.h.sala.s.cod; let e; for (let i = 0; i < 14 && !e?.h.sala; i++) { e?.w.close(); e = await cli(A, 'Eva', undefined, cod); await hasta(() => e.h.sala || e.h.nosala, 4e3) }
e.e({ t: 'am-dm', id: a.p.id, m: 'spam' }); e.e({ t: 'am-invita', id: a.p.id }); e.e({ t: 'am-pide', id: a.p.id }); ok('solicitud desde la sala', await hasta(() => a.h.amigos.solic.length === 1)); ok('un desconocido no puede escribir', !a.l.some(m => m.m === 'spam') && !a.h.invita)
const z = await cli(B, 'Zoe', undefined, 'QQQQ'); await hasta(() => z.h.nosala, 4e3); ok('una sala que no existe se sabe a la primera', z.h.nosala?.no === true)
if (!vivo) { const y = await cli(B, 'Yei', undefined, cod); await hasta(() => y.h.nosala, 4e3); ok('una de otra copia se sigue buscando', y.h.nosala?.no === false) }
a.e({ t: 'am-si', id: e.p.id }); ok('aceptada en los dos lados', await hasta(() => a.p.amigos.length === 2 && e.p.amigos?.length === 1))
a.e({ t: 'am-quita', id: b.p.id }); ok('quitar borra de los dos lados', await hasta(() => a.p.amigos.length === 1 && !b.p.amigos.some(x => x.id === a.p.id)))
b.e({ t: 'am-dm', id: a.p.id, m: 'colado' }); await new Promise(r => setTimeout(r, 1200)); ok('y ya no puede escribir', !a.l.some(m => m.m === 'colado'))
if (!vivo) console.log('lecturas', gets, 'escrituras', sets)
hijos.forEach(h => h.kill()); process.exit()
