// Cuentas y guardado por protocolo, con dos copias del servidor sobre la misma base.
// npm run servidor && BASE=postgres://… node dev/cuentas.mjs   (base de pruebas: se vacía)     U=wss://… prueba contra un sitio en vivo
import { spawn } from 'node:child_process'; import crypto from 'node:crypto'; import WebSocket from 'ws'; import pg from 'pg'
const ok = (n, x, e = '') => { console.log(x ? '✓' : '✗ FALLA', n, e); if (!x) process.exitCode = 1 }, vivo = process.env.U, hijos = [], BASE = process.env.BASE
process.on('exit', () => hijos.forEach(h => h.kill()))
const db = vivo ? null : new pg.Client(BASE); const S = 'solo-para-desarrollo'
const sella = p => { const b = Buffer.from(JSON.stringify(p)).toString('base64url'); return b + '.' + crypto.createHmac('sha256', S).update(b).digest('base64url') }
const nace = (puerto, base = BASE) => { const h = spawn('node', ['api/_servidor.cjs'], { stdio: ['ignore', 'ignore', process.env.VER ? 'inherit' : 'ignore'], env: { ...process.env, PUERTO: puerto, DATABASE_URL: base } }); hijos.push(h); return h }
if (!vivo) { await db.connect(); await db.query('drop table if exists perfiles, cuentas, puntos'); nace('8791'); nace('8792'); await new Promise(r => setTimeout(r, 900)) }
const A = vivo ?? 'ws://localhost:8791', B = vivo ?? 'ws://localhost:8792', pausa = ms => new Promise(r => setTimeout(r, ms))
const hasta = async (f, ms = 8000) => { const t = Date.now(); while (Date.now() - t < ms) { if (await f()) return true; await pausa(30) } return false }
const cli = (u, hola) => new Promise(r => { const w = new WebSocket(u), c = { w, l: [], h: {}, e: m => w.send(JSON.stringify(m)), pide: async (m, ...t) => { const n = c.l.length; c.e(m); await hasta(() => c.l.slice(n).some(x => t.includes(x.t))); return c.l.slice(n).find(x => t.includes(x.t)) } }; w.on('open', () => c.e({ t: 'hola', ...hola })); w.on('message', d => { const m = JSON.parse(d); c.l.push(m); c.h[m.t] = m; if (m.p) { c.p = m.p; c.f = m.ficha } if (m.t === 'perfil' || m.t === 'quien') r(c) }) })
const cta = (c, m) => c.pide(m, 'perfil', 'cta-mal', 'quien')
const u = 'prueba' + crypto.randomInt(1e6), C1 = 'una-clave-larga', C2 = 'otra-clave-larga'

console.log('cuenta de prueba:', u)
let a = await cli(A, { nombre: 'Ana' }), r
ok('avisa que hay cuentas', a.h.perfil.cuentas === true)
r = await cta(a, { t: 'cta-crea', u: 'A b', c: C1 }); ok('usuario inválido', r.t === 'cta-mal', r.m)
r = await cta(a, { t: 'cta-crea', u, c: 'corta' }); ok('contraseña corta', r.t === 'cta-mal', r.m)
r = await cta(a, { t: 'cta-crea', u: u.toUpperCase(), c: C1 }); const cod = r.codigo; ok('crea la cuenta y da código', r.cta === 'creada' && /^(\w{4}-){3}\w{4}$/.test(cod) && r.p.cta === u)
ok('el perfil no lleva la contraseña', !JSON.stringify(a.l).includes(C1))
await a.pide({ t: 'nombre', n: 'Ana Uno' }, 'perfil')
let b = await cli(B, {}); ok('un navegador nuevo pregunta quién es', b.h.quien?.cuentas)
r = await cta(b, { t: 'cta-entra', u, c: 'no-es-esta' }); ok('contraseña mala', r.t === 'cta-mal', r.m)
r = await cta(b, { t: 'cta-entra', u: u + 'x', c: C1 }); ok('usuario que no existe: mismo mensaje', r.t === 'cta-mal' && r.m.includes('no coinciden'))
r = await cta(b, { t: 'cta-entra', u, c: C1 }); ok('entra desde otro equipo', r.t === 'perfil' && r.p.id === a.p.id && r.p.nombre === 'Ana Uno')
let x = await cli(B, { nombre: 'Copion' }); r = await cta(x, { t: 'cta-crea', u, c: C1 }); ok('usuario ocupado', r.t === 'cta-mal' && r.m.includes('ocupado')); ok('y quien lo intentó sigue sin cuenta', !(await x.pide({ t: 'nombre', n: 'Copion2' }, 'perfil')).p.cta)

if (!vivo) {
  const perfil = (id, o = {}) => ({ id, nombre: 'Viejo', avatar: 'a_zorro', marco: 'm_liso', xp: 5000, monedas: 1200, trofeos: 640, maxTrofeos: 700, items: ['a_buho'], equipo: { ejercito: 'reino', piloto: 'caballero', kart: 'k_rojo' }, stats: { ajedrez: { j: 9, g: 4, mejor: 0 }, golf: { j: 3, g: 2, mejor: 510 } }, logros: ['primera'], dia: '', racha: 3, misiones: {}, cobradas: [], semana: '', ptsSemana: 0, diaria: '', rev: 40, ...o })
  // Quien ya jugaba antes de que hubiera base
  let v = await cli(A, { ficha: sella(perfil('viejo1')) }); ok('una ficha vieja entra con todo', v.p.xp === 5000 && v.p.items.includes('a_buho'))
  await hasta(async () => (await db.query("select 1 from perfiles where id='viejo1'")).rowCount); r = await v.pide({ t: 'rank', k: 'golf' }, 'rank'); ok('y aparece en los rankings', r.fijo && r.l.some(z => z.id === 'viejo1' && z.v === 2)); r = await v.pide({ t: 'rank', k: 'liga' }, 'rank'); ok('de liga también', r.l[0]?.id === 'viejo1' && r.yo === 1 && r.l[0].nivel > 5, JSON.stringify(r.l[0]))
  // Una ficha atrasada no pisa lo guardado
  const v2 = await cli(B, { ficha: sella(perfil('viejo1', { rev: 12, monedas: 99999, xp: 10 })) }); ok('una ficha atrasada no revive lo de antes', v2.p.xp === 5000 && v2.p.monedas < 5000)
  // Los dos equipos a la vez en copias distintas: compran cosas distintas
  const m0 = v2.p.monedas; r = await db.query('select count(*) from perfiles'); ok('quien solo abrió la página no ocupa lugar', +r.rows[0].count < 6, r.rows[0].count)
  const [q1, q2] = await Promise.all([v.pide({ t: 'nombre', n: 'Desde A' }, 'perfil'), v2.pide({ t: 'comprar', id: 'k_lima' }, 'perfil', 'aviso')]); await pausa(300)
  const w3 = await cli(A, { ficha: v.f }); ok('dos equipos a la vez: no se pisan', w3.p.nombre === 'Desde A' && w3.p.items.includes('k_lima') && w3.p.items.includes('a_buho'), `${m0} → ${w3.p.monedas} ${q2.m ?? ''}`)
  // Sumar lo jugado sin cuenta
  const am = await cli(A, { ficha: sella(perfil('amigo1', { amigos: [{ id: 'suelto1', nombre: 'S', avatar: 'a_zorro', marco: 'm_liso', nivel: 1, trofeos: 0 }] })) })
  const s = await cli(B, { ficha: sella(perfil('suelto1', { amigos: [{ id: 'amigo1', nombre: 'Viejo', avatar: 'a_zorro', marco: 'm_liso', nivel: 1, trofeos: 0 }] })) }), xs = s.p.xp, ms = s.p.monedas, ant = (await cli(A, { ficha: b.f })).p
  r = await cta(s, { t: 'cta-entra', u, c: C1, junta: true }); ok('suma lo jugado sin cuenta', r.sumado && r.p.id === a.p.id && r.p.xp === ant.xp + xs && r.p.monedas === ant.monedas + ms - 200 && r.p.stats.golf.g === 2 && r.p.items.includes('a_buho') && r.p.nombre === 'Ana Uno' && r.p.trofeos === 640, `${ant.monedas}+${ms}→${r.p.monedas}`)
  ok('sus amigos lo siguen', r.p.amigos.some(z => z.id === 'amigo1')); const f9 = await cli(A, { ficha: sella(perfil('suelto1')) }); ok('lo sumado no se usa dos veces', f9.h.quien?.fuera === 'unida')
  ok('y a sus amigos les cambia la persona', await hasta(() => am.p.amigos?.some(z => z.id === a.p.id) && !am.p.amigos.some(z => z.id === 'suelto1'), 1500) || 'sin caché compartido entre copias')
  b = s
}
// Contraseña nueva: los demás equipos quedan fuera
const vieja = b.f; r = await cta(b, { t: 'cta-clave', c0: 'mala-mala', c: C2 }); ok('para cambiarla pide la actual', r.t === 'cta-mal', r.m)
r = await cta(b, { t: 'cta-clave', c0: C1, c: C2 }); ok('cambia la contraseña', r.cta === 'cambiada' && r.codigo !== cod, r.m); const cod2 = r.codigo
let z = await cli(A, { ficha: vieja }); ok('la sesión anterior ya no entra', z.h.quien?.fuera === 'sesion'); r = await cta(z, { t: 'cta-entra', u, c: C1 }); ok('ni la contraseña anterior', r.t === 'cta-mal')
r = await cta(z, { t: 'cta-recupera', u, k: cod, c: C1 }); ok('ni el código anterior', r.t === 'cta-mal'); r = await cta(z, { t: 'cta-recupera', u, k: cod2.toLowerCase().replaceAll('-', ' '), c: C1 }); ok('el código nuevo sí', r.cta === 'recuperada', r.m)
ok('el otro equipo no recibe ficha nueva', (await b.pide({ t: 'nombre', n: 'Intruso' }, 'perfil', 'quien', 'otra'))?.t !== 'perfil')
z = await cli(B, { ficha: z.f }); ok('sigue dentro con la nueva', !!z.p?.cta)
if (!vivo) { for (let i = 0; i < 8; i++) await cta(x, { t: 'cta-entra', u, c: 'mala' + i }); r = await cta(x, { t: 'cta-entra', u, c: C1 }); ok('tras 8 fallos la cuenta espera', r.t === 'cta-mal' && r.m.includes('Espera'), r.m); await db.query('update cuentas set hasta=null') }
// Partida de verdad y guardado
await z.pide({ t: 'crear', juego: 'bomba', solo: true, ya: true, bots: 0 }, 'juego'); if (await hasta(() => z.h.perfil?.premio, 120e3)) { const n = await cli(A, { ficha: z.f }); ok('lo ganado en una partida queda guardado', n.p.stats.bomba?.j === 1 && n.p.xp === z.p.xp, JSON.stringify([n.p.stats.bomba, n.p.xp, z.p.xp, z.h.perfil.premio.xp, n.p.rev, z.p.rev])); z.w.close(); z = n } else ok('termina la partida', false)
r = await cta(z, { t: 'cta-borra', c: C1 }); ok('borra la cuenta', r.fuera === 'borrada'); const y = await cli(B, { ficha: z.f }); ok('y su ficha ya no revive', y.h.quien?.fuera === 'borrada'); r = await cta(y, { t: 'cta-entra', u, c: C1 }); ok('ni se puede entrar', r.t === 'cta-mal')
if (!vivo) {
  // Sin base se sigue jugando con la ficha
  nace('8793', 'postgres://nadie:x@localhost:1/nada'); await pausa(900); const t = Date.now(), n = await cli('ws://localhost:8793', { ficha: a.f }); ok('con la base caída se juega igual', n.p?.id === a.p.id, `${Date.now() - t} ms`); r = await n.pide({ t: 'nombre', n: 'Sin Base' }, 'perfil'); ok('y se guarda en la ficha', r.p.nombre === 'Sin Base')
  await db.end()
}
hijos.forEach(h => h.kill()); process.exit()
