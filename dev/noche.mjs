// Noche de juegos por protocolo: noches completas, premio, quien llega tarde, quien se va y la pausa. npm run dev (o PUERTO=8787 node api/_servidor.cjs) y node dev/noche.mjs
import WebSocket from 'ws'
const ok = (n, x, e = '') => { console.log(x ? '✓' : '✗ FALLA', n, e); if (!x) process.exitCode = 1 }
const cli = (nom, ficha) => new Promise(r => { const w = new WebSocket(process.env.U || 'ws://localhost:8787', { agent: globalThis.AGENTE }), c = { h: {}, w, avisos: [], premios: 0, e: m => w.send(JSON.stringify(m)), on: () => {} }; w.on('open', () => c.e({ t: 'hola', nombre: nom, ficha })); w.on('message', d => { const m = JSON.parse(d); c.h[m.t] = m; if (m.t === 'sala') c.s = m.s; if (m.t === 'aviso') c.avisos.push(m.m); if (m.t === 'perfil') { c.p = m.p; c.ficha = m.ficha; if (m.premio) c.premios++; if (m.corona) c.corona = m.corona; r(c) } c.on(m) }) })
const hasta = (f, ms = 8e3) => new Promise(r => { const t = Date.now(), i = setInterval(() => { if (f() || Date.now() - t > ms) { clearInterval(i); r(!!f()) } }, 40) }), pausa = ms => new Promise(r => setTimeout(r, ms))
// Mecha Corta se acaba sola si nadie escribe; Sabelotodo, si todos contestan
const juega = c => { c.on = m => { const v = m.t === 'juego' ? m.v : m.t === 'g' ? m.d : null; if (v?.k === 'estado' && v.fase === 'pregunta' && c.n !== v.n + v.q) { c.n = v.n + v.q; setTimeout(() => c.e({ t: 'g', d: { k: 'resp', r: Math.random() * 4 | 0 } }), 200) } } }
const a = await cli('Ana'), b = await cli('Beto'); juega(a); juega(b)
a.e({ t: 'crear', noche: [] }); await hasta(() => a.s); ok('la sala nace con cinco juegos sin duelos', a.s.noche.juegos.length === 5 && !a.s.noche.juegos.some(j => ['ajedrez', 'cartas'].includes(j)), a.s.noche.juegos.join())
a.e({ t: 'noche', k: 'juegos', l: ['bomba'] }); await hasta(() => a.avisos.length); ok('no deja una noche de un juego', /al menos/.test(a.avisos.pop() ?? ''))
a.e({ t: 'noche', k: 'juegos', l: ['cultura', 'bomba', 'bomba', 'nada', 'toString'] }); await hasta(() => a.s.noche.juegos.length === 2); ok('limpia repetidos y desconocidos', a.s.noche.juegos.join() === 'cultura,bomba')
a.e({ t: 'iniciar' }); await hasta(() => a.avisos.length); ok('no empieza sin rival', a.s.estado === 'espera')
b.e({ t: 'unir', cod: a.s.cod }); await hasta(() => b.s); b.e({ t: 'noche', k: 'juegos', azar: 3 }); await pausa(300); ok('solo el anfitrión arma la lista', a.s.noche.juegos.length === 2)
a.e({ t: 'bot', nivel: 1 }); await hasta(() => a.s.jug.length === 3); a.e({ t: 'noche', k: 'juegos', l: ['ajedrez', 'bomba'] }); await hasta(() => a.avisos.length > 1); ok('avisa si no caben', /caben 2/.test(a.avisos.at(-1)), a.avisos.at(-1))
a.e({ t: 'iniciar' }); await hasta(() => a.s.estado === 'juega'); ok('arranca con el primer juego en corto', a.s.juego === 'cultura' && a.s.op.n === 7)
const c = await cli('Caro'); juega(c); c.e({ t: 'unir', cod: a.s.cod }); await hasta(() => c.s); ok('quien llega a media ronda mira', c.s.esp.some(x => x.nombre === 'Caro'))
ok('termina la ronda', await hasta(() => a.s.estado === 'fin', 180e3)); let n = a.s.noche; console.log('  ', n.t.map(x => `${x.nombre} ${x.pts}`).join(', '), 'faltan', n.falta)
ok('puntos por lugar', n.i === 1 && !n.fin && n.t.every(x => x.pts === [0, 10, 7, 5][x.ultPos])); ok('y entra a la siguiente', a.s.jug.some(x => x.nombre === 'Caro'))
a.e({ t: 'noche', k: 'pausa' }); await hasta(() => a.s.noche.pausa); for (const x of [a, b, c]) x.e({ t: 'listo' }); await pausa(4000); ok('en pausa no arranca', a.s.estado === 'fin'); a.e({ t: 'noche', k: 'pausa' })
ok('con todos listos arranca enseguida', await hasta(() => a.s.estado === 'juega', 6000) && a.s.juego === 'bomba')
b.e({ t: 'salir' }); const antes = n.t.find(x => x.nombre === 'Beto').pts
ok('termina la noche', await hasta(() => a.s.estado === 'fin', 240e3)); n = a.s.noche; console.log('  ', n.t.map(x => `${x.nombre} ${x.pts}${x.esta ? '' : ' (se fue)'}`).join(', '), 'campeón', n.campeon.map(p => n.t.find(x => x.pid === p).nombre).join())
const beto = n.t.find(x => x.nombre === 'Beto'); ok('quien se fue conserva lo suyo, no suma ni gana', beto.pts === antes && !beto.esta && !n.campeon.includes(b.p.id)); ok('la última vale doble', n.t.filter(x => x.ult).every(x => x.ult === [0, 20, 14, 10, 8][x.ultPos])); ok('campeón es quien más puntos tiene', n.campeon.length && n.t.filter(x => x.esta).every(x => x.pts <= n.t.find(q => q.pid === n.campeon[0]).pts))
await hasta(() => a.corona && c.corona); ok('premio de la noche', a.corona?.mo > 0 && c.corona?.mo > 0 && !b.corona, JSON.stringify([a.corona, c.corona]))
a.e({ t: 'iniciar' }); await pausa(300); ok('ya no hay más rondas', a.s.estado === 'fin'); a.e({ t: 'noche', k: 'otra' }); await hasta(() => a.s.estado === 'espera'); ok('otra noche empieza de cero con el mismo grupo', a.s.noche.i === 0 && !a.s.noche.t.length && a.s.jug.length === 3)
// Se quedan sin rivales entre un juego y otro
const d = await cli('Dora'), e = await cli('Eli'); juega(d); juega(e); d.e({ t: 'crear', noche: ['cultura', 'bomba', 'golf'] }); await hasta(() => d.s); e.e({ t: 'unir', cod: d.s.cod }); await hasta(() => e.s); d.e({ t: 'iniciar' }); await hasta(() => d.s.estado === 'fin', 180e3)
e.w.close(); await pausa(500); const e2 = await cli('Eli', e.ficha); e2.e({ t: 'unir', cod: d.s.cod }); await hasta(() => e2.s); ok('quien pierde señal vuelve con sus puntos', e2.s.jug.some(x => x.pid === e2.p.id) && e2.s.noche.t.find(x => x.pid === e2.p.id).pts > 0)
e2.e({ t: 'salir' }); ok('sin rival se pausa en vez de jugar a solas', await hasta(() => d.s.noche.pausa, 40e3) && d.s.estado === 'fin', d.avisos.at(-1))
process.exit()
