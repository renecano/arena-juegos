// Reto del día y temporadas por protocolo, con el reloj del servidor adelantado. npm run servidor && node dev/reto.mjs
// Con BASE=postgres://… (una base local, nunca la de vivo) prueba solo los rankings guardados y el podio del mes
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import zlib from 'node:zlib'
import WebSocket from 'ws'
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'reto-')), corre = path.join(dir, 'reloj.cjs'); fs.writeFileSync(corre, 'const n=Date.now,D=+process.env.DIAS*864e5;Date.now=()=>n()+D')
const dic = zlib.gunzipSync(fs.readFileSync('data/palabras.txt.gz')).toString().split('\n'), espera = ms => new Promise(r => setTimeout(r, ms))
let mal = 0; const ok = (n, x, e = '') => { if (!x) mal++; console.log(x ? '✓' : '✗ FALLA', n, e) }
const hasta = async (f, ms = 8000) => { const t = Date.now(); while (!f() && Date.now() - t < ms) await espera(40); return !!f() }
let puerto = 8860
const servidor = async (dias, f) => { const P = ++puerto, s = spawn('node', ['-r', corre, 'api/_servidor.cjs'], { env: { ...process.env, DATABASE_URL: process.env.BASE ?? '', PUERTO: P, DIAS: dias }, stdio: ['ignore', 'pipe', 'inherit'] }); await new Promise(r => s.stdout.once('data', r)); try { await f(P) } finally { s.kill() } }
const cli = (P, h) => new Promise(r => { const w = new WebSocket('ws://localhost:' + P), c = { h: {}, est: [], w, e: m => w.send(JSON.stringify(m)), on() {} }; w.on('open', () => c.e({ t: 'hola', ...h })); w.on('message', d => { const m = JSON.parse(d); c.h[m.t] = m; if (m.ficha) { c.p = m.p; c.ficha = m.ficha; if (m.premio) c.premio = m.premio; r(c) } c.on(m) }) })
const vis = m => m.t === 'juego' ? m.v : m.t === 'g' ? m.d : null

// Un día de cada juego: dos personas reciben lo mismo
const hoyN = Math.floor((Date.now() - 6 * 3600e3) / 86400e3), firma = { cultura: v => v.q && v.op ? v.q + v.op.join() : '', golf: v => v.id !== undefined ? `hoyo ${v.id} de ${v.pares}` : '', carreras: v => `pista ${v.pista} x${v.vueltas}`, bomba: v => v.fase === 'juega' ? v.sil : '', tropezon: v => v.id ? v.id + v.sem : '' }
const J = ['cultura', 'golf', 'carreras', 'bomba', 'tropezon']
for (let d = 0; d < 5 && !process.env.BASE; d++) await servidor(d, async P => {
  const juego = J[(hoyN + d) % 5], l = [], cs = await Promise.all(['Ana', 'Beto'].map(nombre => cli(P, { nombre })))
  cs.forEach((c, i) => { l[i] = []; c.on = m => { const v = vis(m), s = v && firma[juego](v); if (s && l[i].at(-1) !== s) l[i].push(s); if (juego === 'cultura' && v?.fase === 'pregunta') c.e({ t: 'g', d: { k: 'resp', r: i } }); if (juego === 'bomba' && v?.fase === 'juega' && c.ron !== v.ronda && v.ronda < 5) { c.ron = v.ronda; const w = dic.filter(x => x.includes(v.sil)); c.e({ t: 'g', d: { k: 'pal', t: w[Math.random() * w.length | 0] } }) } }; c.e({ t: 'reto' }) })
  await espera(juego === 'cultura' ? 24e3 : juego === 'bomba' ? 9000 : 1500); const n = Math.min(l[0].length, l[1].length)
  ok(`${juego}: igual para los dos`, cs[0].h.sala?.s.juego === juego && n > (juego === 'bomba' ? 2 : 0) && l[0].slice(0, n).join() === l[1].slice(0, n).join(), l[0].slice(0, 5).join(' | ').slice(0, 170))
  if (juego === 'bomba') {
    const a = cs[0]; await hasta(() => a.premio, 90e3); ok('terminar el reto lo anota y paga', a.premio?.reto?.v === a.p.reto.pts && a.p.reto.racha === 1, JSON.stringify(a.premio?.reto))
    a.e({ t: 'rank', k: 'reto' }); await hasta(() => a.h.rank); ok('sale en el ranking de hoy', a.h.rank.l.some(x => x.id === a.p.id && x.v === a.p.reto.v))
    const antes = JSON.stringify(a.p.reto); a.premio = null; a.ron = 0; a.e({ t: 'reto' }); await hasta(() => a.premio, 90e3); ok('repetir ya no cuenta', a.premio && !a.premio.reto && JSON.stringify(a.p.reto) === antes)
    const b = cs[1]; await hasta(() => b.premio, 60e3)
    const c = await cli(P, { nombre: 'Caro' }); for (let i = 0; i < 3; i++) { c.e({ t: 'reto' }); await espera(300) } ok('salirse dos veces gasta el reto', c.p.reto.pts === 0 && c.p.reto.n === 2, JSON.stringify(c.p.reto))
    const x = await cli(P, { nombre: 'Tramposa' }); x.e({ t: 'crear', juego: 'bomba', solo: true, ya: true, op: { reto: '2026-12-27', sem: 5 } }); await hasta(() => x.h.sala); ok('nadie inventa un reto desde su navegador', !x.h.sala.s.op.reto && !x.h.sala.s.op.sem)
  }
  for (const c of cs) c.w.close()
})
// Temporada: se juega un mes y se vuelve al siguiente con la misma ficha
const { createHmac } = await import('node:crypto'), sella = p => { const b = Buffer.from(JSON.stringify(p)).toString('base64url'); return b + '.' + createHmac('sha256', 'solo-para-desarrollo').update(b).digest('base64url') }
if (!process.env.BASE) await servidor(40, async P => {
  const base = (await cli(P, { nombre: 'Molde' })).p, mes = base.temp.id, prueba = async (nombre, temp, revisa) => { const c = await cli(P, { ficha: sella({ ...base, id: 'x' + nombre, nombre, trofeos: 640, temp }) }); await espera(200); revisa(c); return c }
  const viejo = { id: '2027-01', max: 950, pts: 420, j: 14 }; ok('temporada nueva al entrar', mes > '2027-01', mes)
  const a = await prueba('gana', viejo, c => ok('cobra por la liga más alta del mes', c.h.temporada?.cierre.liga === 'platino' && c.h.temporada.cierre.mo === 550 && c.p.items.includes('m_t_platino') && c.p.items.includes('m_t_plata') && c.p.trofeos === 640 && c.p.temp.id === mes, JSON.stringify(c.h.temporada?.cierre)))
  const m = a.p.monedas, otra = await cli(P, { ficha: a.ficha }); await espera(200); ok('no se cobra dos veces', !otra.h.temporada && otra.p.monedas === m)
  otra.e({ t: 'equipar', id: 'm_t_platino' }); await espera(150); ok('se puede poner el marco', otra.p.marco === 'm_t_platino'); otra.e({ t: 'comprar', id: 'm_t_leyenda' }); await espera(150); ok('los marcos no se compran', !otra.p.items.includes('m_t_leyenda'), otra.h.aviso?.m)
  await prueba('pocas', { ...viejo, j: 4 }, c => ok('con pocas partidas no hay premio', c.h.temporada?.cierre.mo === 0 && c.h.temporada.cierre.falto === 6))
  await prueba('nada', { ...viejo, j: 0, pts: 0 }, c => ok('sin jugar no se avisa nada', !c.h.temporada))
})
if (process.env.BASE) {
  const { execFileSync } = await import('node:child_process'), sql = q => execFileSync('psql', [process.env.BASE, '-Atqc', q]).toString().trim()
  if (!/@?(localhost|127\.0\.0\.1)[:/]/.test(process.env.BASE)) throw new Error('BASE tiene que ser local')
  const d = [31, 32, 33, 34, 35].map(x => x - 20).find(x => J[(hoyN + x) % 5] === 'bomba'), pts = [500, 400, 300, 200], fichas = []
  let quien, valor
  await servidor(d, async P => {
    for (const [i, n] of pts.entries()) { const c = await cli(P, { nombre: 'Pod' + i }), p = { ...c.p, items: ['m_mar'], trofeos: 640 }; p.temp = { id: p.temp.id, max: 950, pts: n, j: 12 }; c.w.close(); const x = await cli(P, { ficha: sella(p) }); await espera(400); fichas.push(x.ficha); sql(`insert into puntos (tabla, id, v) values ('tem:${p.temp.id}', '${p.id}', ${n})`); x.w.close() }
    const a = await cli(P, { nombre: 'Reta' }); a.on = m => { const v = vis(m); if (v?.fase === 'juega' && v.turno && a.ron !== v.ronda && v.ronda < 4) { a.ron = v.ronda; a.e({ t: 'g', d: { k: 'pal', t: dic.find(x => x.includes(v.sil) && x.length > 4) } }) } }; a.e({ t: 'reto' }); await hasta(() => a.premio, 80e3); await espera(500); quien = a.p.id; valor = a.p.reto.v
    ok('el puntaje de la temporada queda en la base', +sql(`select v from puntos where tabla = 'tem:${a.p.temp.id}' and id = '${quien}'`) === a.p.temp.pts)
  })
  await servidor(d, async P => { const b = await cli(P, { nombre: 'Otro' }); b.e({ t: 'rank', k: 'reto' }); await hasta(() => b.h.rank); ok('el ranking del reto sobrevive al reinicio', b.h.rank.fijo && b.h.rank.l.some(x => x.id === quien && x.v === valor), JSON.stringify(b.h.rank.l.map(x => [x.nombre, x.v]))) })
  await servidor(40, async P => {
    for (const [i, extra] of [1500, 1000, 600, 0].entries()) { const c = await cli(P, { ficha: fichas[i] }); await espera(300); const k = c.h.temporada?.cierre; ok(`lugar ${i + 1} del mes`, k?.pos === i + 1 && k.mo === 550 + extra && k.marcos.includes('m_t_podio') === (i < 3), JSON.stringify(k)); c.w.close() }
    const c = await cli(P, { ficha: fichas[0] }); await espera(300); ok('con la ficha vieja no se cobra otra vez', !c.h.temporada && c.p.temporadas?.length === 1)
  })
}
fs.rmSync(dir, { recursive: true }); console.log(mal ? `${mal} fallas` : 'todo bien'); process.exit(+!!mal)
