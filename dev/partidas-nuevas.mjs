// Dos personas y bots por protocolo en Tropezón, Sartenazo y Garabato, con salida a media partida y espectador:
// npx esbuild dev/partidas-nuevas.mjs --bundle --platform=node --format=esm --external:ws | node --input-type=module (U=wss://… para el sitio en vivo)
import WebSocket from 'ws'
import { HOYOS, falta, hacia } from '../shared/hoyos'
import { crearValle } from '../shared/brasa'
import { armar, simula, FUERZA } from '../shared/fisica'
const ok = (n, x, e = '') => console.log(x ? '✓' : '✗ FALLA', n, e)
const cli = nom => new Promise(r => { const w = new WebSocket(process.env.U || 'ws://localhost:8787'), c = { w, h: {}, n: {}, e: m => w.send(JSON.stringify(m)), on: () => {} }; w.on('open', () => c.e({ t: 'hola', nombre: nom })); w.on('message', d => { const m = JSON.parse(d); c.h[m.t] = m; if (m.t === 'perfil') { if (m.premio) c.premio = m.premio; c.p = m.p; r(c) } const v = m.t === 'juego' ? m.v : m.t === 'g' ? m.d : null; if (v) { c.n[v.k] = (c.n[v.k] || 0) + 1; c.on(v) } }) })
const hasta = (f, ms) => new Promise(r => { const t = Date.now(), i = setInterval(() => { if (f() || Date.now() - t > ms) { clearInterval(i); r(!!f()) } }, 50) })
const entra = async (nom, cod) => { for (let i = 0; i < 14; i++) { const c = await cli(nom); c.e({ t: 'unir', cod }); await hasta(() => c.h.sala || c.h.nosala, 4000); if (c.h.sala) return c; c.w.close() } }
const sala = async (juego, op, bots) => { const a = await cli('Uno'); a.e({ t: 'crear', juego, op }); await hasta(() => a.h.sala, 5000); const cod = a.h.sala.s.cod, b = await entra('Dos', cod); for (let i = 0; i < bots; i++) a.e({ t: 'bot', nivel: 3 }); await hasta(() => a.h.sala.s.jug.length >= 2 + bots, 3000); return { a, b, cod } }
const fin = (n, a) => { console.log('  metas', JSON.stringify(a.h.metas ?? a.h.meta ?? Object.keys(a.h)), JSON.stringify(a.premio?.metas ?? a.premio)?.slice(0, 300)); ok(n, !!a.premio, JSON.stringify(a.h.sala.s.res?.map(x => [x.nombre, x.pos, x.pts, x.gano]))) }

const golf = async () => {
  const { a, b, cod } = await sala('golf', { n: 3 }, 1), L = HOYOS.map(h => armar(h.sol)); let tiros = 0
  for (const c of [a, b]) c.on = v => {
    if (v.k === 'hoyo') { c.v = v; c.t0 = Date.now() + v.falta; c.pos = v.b[c.p.id].p; clearTimeout(c.tm); c.tm = setTimeout(() => juega(c), v.falta + 300) }
    if (v.k === 'tiro' && v.pid === c.p.id) { c.pos = v.p; tiros++; if (!v.fin) { clearTimeout(c.tm); c.tm = setTimeout(() => juega(c), v.dur * 1000 + 900) } }
  }
  const juega = c => { const H = HOYOS[c.v.id], T = (Date.now() - c.t0) / 1000; let m = 1e9, el = [0, 5]; for (let k = 0; k < 40; k++) { const an = Math.random() * 6.283, f = 2 + Math.random() * (FUERZA - 2), r = simula(H, L[c.v.id], c.pos, hacia(an, f), T, 0), d = r.dentro ? -1 : r.agua ? 60 : falta(H, r.x, r.z, r.y); if (d < m) { m = d; el = [an, f] } } c.e({ t: 'g', d: { k: 'tiro', h: c.v.h, a: el[0], f: el[1], t: T } }) }
  a.e({ t: 'iniciar' }); await hasta(() => tiros > 0, 20e3); const e = await entra('Mirón', cod); await hasta(() => e.h.juego || e.n.tiro, 4000); ok('golf: el espectador ve el hoyo', !!e.h.juego?.v?.b, JSON.stringify(e.h.sala?.s.jug?.length)); await hasta(() => a.premio && b.premio, 160e3); fin('golf: termina para ambos', a); ok('golf: b también', !!b.premio, tiros + ' tiros'); ok('golf: el espectador recibió tiros', e.n.tiro > 2, e.n.tiro)
}
const tropezon = async () => {
  const { a, b } = await sala('tropezon', { n: 1, ronda: 'caramelo' }, 3); let vio = 0
  for (const c of [a, b]) c.on = v => { if (v.k === 'ronda') { c.v = v; c.t0 = Date.now() + v.falta } if (v.k === 'e' && c === b && v.a[a.p.id]?.[2] > 20) vio++; if (v.k === 'tabla') c.tab = v }
  a.e({ t: 'iniciar' }); await hasta(() => a.t0 && b.t0, 5000)
  a.e({ t: 'g', d: { k: 'meta', r: 0 } }) // trampa: sin haber corrido
  const it = setInterval(() => { const t = (Date.now() - a.t0) / 1000; if (t < 0) return; a.e({ t: 'g', d: { k: 'e', r: 0, e: [0, 0, 7 + t * 7, 0, 7, 1, 0] } }); if (t > 1 && !a.n.meta) a.e({ t: 'g', d: { k: 'meta', r: 0 } }) }, 80)
  await hasta(() => Date.now() > a.t0 + 4000, 20e3); ok('tropezón: no acepta la meta sin correr', !a.n.meta); b.w.close(); await hasta(() => a.n.fuera || a.n.meta > 0, 90e3)
  await hasta(() => a.premio, 90e3); clearInterval(it); ok('tropezón: cada quien ve correr al otro', vio > 5, vio); fin('tropezón: termina aunque alguien se vaya', a)
}
const garabato = async () => {
  const { a, b } = await sala('garabato', { n: 1, seg: 45 }, 1), P = {}; let ata = 0, fil = 0
  for (const c of [a, b]) c.on = v => {
    if (v.k === 'ops') setTimeout(() => c.e({ t: 'g', d: { k: 'elige', i: 1 } }), 300)
    if (v.k === 'estado') { c.v = v; if (v.fase === 'muestra') P.x = 0 }
    if (v.k === 'palabra' && c.v?.de === c.p.id) { P.x = v.p; const o = c === a ? b : a; if (o.n.palabra !== undefined && o.v?.de !== o.p.id && o.sabe === v.p) fil++; c.e({ t: 'g', d: { k: 't', n: 1, c: '#e33a4a', w: 9, p: [100, 100, 300, 300, 500, 200] } }); setTimeout(() => { o.e({ t: 'g', d: { k: 'a', t: 'zzxq' } }); o.e({ t: 'g', d: { k: 'a', t: 'Un ' + v.p.toUpperCase() } }) }, 900) }
    if (v.k === 'bien' && v.pid === c.p.id) ata++
  }
  a.e({ t: 'iniciar' }); await hasta(() => a.premio && b.premio, 175e3); ok('garabato: los trazos llegan y se adivina', ata === 2 && a.n.t > 0 && b.n.t > 0 && a.n.dijo > 0, JSON.stringify(a.n)); ok('garabato: no se filtra la palabra', !fil); fin('garabato: termina', a)
}
const brasa = async () => {
  const { a, b, cod } = await sala('brasa', { rel: 1 }, 0), V = crearValle(), P = {}
  a.on = v => { if (v.k === 'e') P.a = v.j.find(x => x[0] === a.yo)?.slice(1, 3).map(x => x / 50); if (v.k === 'inv') a.inv = v; if (v.k === 'mueve') { P.a = [v.x, v.z] } if (v.k === 'apl') a.apl = v.n }
  b.on = v => { if (v.k === 'x' && v.i === b.yo) b.murio = v.w; if (v.k === 'e') P.b = v.j.find(x => x[0] === b.yo)?.slice(1, 3).map(x => x / 50); if (v.k === 'inv') { if (b.inv) b.mas = Math.max(b.mas ?? 0, v.inv.lena - (b.lena0 ?? 0)); b.lena0 ??= v.inv.lena; b.inv = v } if (v.k === 'ar' && v.i === b.yo) { b.golpes = (b.golpes ?? 0) + 1; if (!v.q) b.tiro = 1 } if (v.k === 'co' && v.i === b.yo) b.come = 1; if (v.k === 'com' && v.i === b.yo) b.comio = 1 }
  a.e({ t: 'iniciar' }); await hasta(() => a.h.juego && b.h.juego, 5000); a.yo = a.h.juego.v.yo; b.yo = b.h.juego.v.yo; ok('brasa: se llena con bots', a.h.juego.v.j.length === 12); await hasta(() => a.n.ya, 9000)
  const tl = setInterval(() => { if (!P.b || b.tiro) return; const [x, z] = P.b; let m = 1e9, o; for (const n of V.arboles) { const d = Math.hypot(n.x - x, n.z - z) - n.r; if (d < m && !V.nodos.some(q => Math.hypot(q.x - n.x, q.z - n.z) < 4.5)) { m = d; o = n } } const l = Math.hypot(o.x - x, o.z - z); if (m > 1.1) b.e({ t: 'g', d: { k: 'm', x: x + (o.x - x) / l * .55, z: z + (o.z - z) / l * .55, a: 0, s: b.inv?.sal ?? 0 } }); else b.e({ t: 'g', d: { k: 'e' } }) }, 100)
  let fog = 0; const us = {}, it = setInterval(() => { if (!P.a) return; const [x, z] = P.a; let m = 1e9, o, k = -1; V.nodos.forEach((n, i) => { const d = Math.hypot(n.x - x, n.z - z); if (n.t === 'lena' && (us[i] ?? 0) < Date.now() && d < m) { m = d; o = n; k = i } }); if (m > 1.4) a.e({ t: 'g', d: { k: 'm', x: x + (o.x - x) / m * .55, z: z + (o.z - z) / m * .55, a: 0, s: a.inv?.sal ?? 0 } }); else { a.e({ t: 'g', d: { k: 'e' } }); if (!us['t' + k]) us['t' + k] = Date.now(); else if (Date.now() - us['t' + k] > 1300) us[k] = Date.now() + 45e3 } if (a.inv?.inv.lena >= 3 && !fog) { fog = 1; a.e({ t: 'g', d: { k: 'fab', id: 'fogata' } }) } }, 100)
  a.e({ t: 'g', d: { k: 'fab', id: 'arco' } }); await hasta(() => a.n.nota, 1500); ok('brasa: no fabrica sin material', a.n.nota > 0); await hasta(() => a.n.fog, 40e3); ok('brasa: junta leña y prende fogata', a.n.fog > 0 && a.n.nod > 1); const ex = await entra('Mirón', cod); await hasta(() => ex.h.juego, 3000); ok('brasa: el espectador ve la partida', ex.h.juego?.v?.yo === -1)
  await hasta(() => a.apl !== undefined || (ex.e({ t: 'g', d: { k: 'apl', i: a.yo } }), false), 1500); ok('brasa: el aplauso del público llega', a.apl !== undefined || a.n.x > 0); await hasta(() => b.tiro || b.murio, 25e3); clearInterval(tl); ok('brasa: tala un árbol y gana leña', b.tiro && b.golpes === 3 && b.mas >= 4, JSON.stringify([b.golpes, b.mas, b.murio])); await hasta(() => b.comio || b.murio || (b.e({ t: 'g', d: { k: 'come' } }), false), 3000); ok('brasa: come con su aviso de inicio y fin', b.come && b.comio, b.murio); b.w.close(); clearInterval(it); await hasta(() => a.n.mom, 45e3); ok('brasa: anochece', a.n.mom > 0); await hasta(() => a.premio, 200e3); fin('brasa: termina', a)
}
const q = process.env.J?.split(','); await Promise.all(Object.entries({ golf, tropezon, garabato, brasa }).filter(([k]) => !q || q.includes(k)).map(([, f]) => f())); process.exit()
