// Baraja propia y cartas ganadas en Baraja Viva: trampas por protocolo y victoria en pantalla. Con `node scripts/dev.mjs` encendido: node dev/baraja.mjs
import WebSocket from 'ws'
import { abre, jugador } from './lib.mjs'
const ok = (n, x, e = '') => console.log(x ? '✓' : '✗ FALLA', n, e), dorm = ms => new Promise(r => setTimeout(r, ms))
const cli = nom => new Promise(r => { const w = new WebSocket('ws://localhost:8787'), c = { w, h: {}, e: m => w.send(JSON.stringify(m)) }; w.on('open', () => c.e({ t: 'hola', nombre: nom })); w.on('message', d => { const m = JSON.parse(d); c.h[m.t] = m; if (m.t === 'perfil') { if (m.premio) c.premio = m.premio; c.p = m.p; r(c) } }) })
const hasta = async (f, ms = 8000) => { const t = Date.now(); while (!f() && Date.now() - t < ms) await dorm(40); return !!f() }
const B = ['copito', 'nopal', 'huesos', 'centella', 'pastora', 'elote', 'ajolote', 'picaro', 'encapuchada', 'ninja', 'zorro', 'pirata']
const a = await cli('Uno')
a.e({ t: 'mazo', l: [...B.slice(1), 'dragon'] }); a.e({ t: 'mazo', l: [...B.slice(1), 'nopal'] }); a.e({ t: 'mazo', l: 'x' }); a.e({ t: 'mazo', l: [...B.slice(1), null] }); await dorm(300); ok('no acepta cartas bloqueadas, repetidas ni basura', !a.p.mazo)
a.e({ t: 'carta', id: 'dragon' }); a.e({ t: 'carta', id: 'nada' }); a.e({ t: 'carta', id: 'nopal' }); await dorm(300); ok('no vende sin monedas ni lo que ya tiene', !a.p.cartas?.length, a.p.monedas)
const mo = a.p.monedas; a.e({ t: 'carta', id: 'dino' }); await hasta(() => a.p.cartas?.length); ok('compra y cobra', a.p.cartas?.[0] === 'dino' && a.p.monedas === mo - 200)
a.e({ t: 'mazo', l: [...B.slice(1), 'dino'] }); ok('guarda la baraja', await hasta(() => a.p.mazo?.length === 12))
const b = await abre(), p = await jugador(b, { w: 1000, h: 640, cal: 'baja' })
await p.waitForSelector('.hola input'); await p.waitForTimeout(400); await p.fill('.hola input', 'Ana'); await p.keyboard.press('Enter'); await p.waitForTimeout(600); await p.envia({ t: 'crear', juego: 'cartas' }); await p.waitForTimeout(600)
const cod = (await p.sala()).cod; a.e({ t: 'unir', cod }); await hasta(() => a.h.sala); ok('la baraja no se ve en la sala', !JSON.stringify(a.h.sala).includes('mazo')); await p.waitForTimeout(400); await p.envia({ t: 'iniciar' })
await hasta(() => a.h.juego); ok('la propia aparece al elegir', a.h.juego?.v.mia?.includes('dino')); await p.waitForSelector('.cv-bar', { timeout: 60000 }); ok('sin baraja propia salen cuatro', await p.locator('.cv-bar').count() === 4)
await p.envia({ t: 'g', d: { k: 'baraja', b: 'propia' } }); await p.waitForTimeout(300); ok('no deja elegir una propia que no existe', await p.locator('.cv-bar').count() === 4); await p.locator('.cv-bar').first().click()
a.e({ t: 'g', d: { k: 'baraja', b: 'propia' } }); await p.waitForFunction(() => window.__cv.v.fase === 'turno', null, { timeout: 9000 }); await dorm(300); a.e({ t: 'salir' }); await p.waitForSelector('.ab-gana canvas', { timeout: 15000 }); await p.waitForTimeout(1500); ok('ganar regala una carta', /16 de 28/.test(await p.locator('.ab-gana').innerText())); await p.screenshot({ path: '/tmp/gana.png' }); ok('sin errores', !p.err.length, p.err.join()); await b.close(); process.exit()
