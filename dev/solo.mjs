// Juega partidas completas en solitario por la interfaz. node dev/solo.mjs [juegos] [ancho alto movil] ; necesita vite en 5173 y el servidor en 8787
import fs from 'node:fs'
import zlib from 'node:zlib'
import { Chess } from 'chess.js'
import { abre, jugador } from './lib.mjs'
const [cu = 'ajedrez,carreras,cultura,abismo,bomba', w = '1100', h = '640', movil = '', cal = 'baja'] = process.argv.slice(2)
const dic = zlib.gunzipSync(fs.readFileSync(new URL('../data/palabras.txt.gz', import.meta.url))).toString().split('\n')
const b = await abre()
const juega = {
  async cultura(p) { const o = p.locator('.cu-ops button:not([disabled]), .cu-op:not([disabled])'); if (await o.count()) await o.first().click({ timeout: 800 }).catch(() => {}) },
  async abismo(p) { const f = p.locator('.ab-caja input'); if (await f.isVisible().catch(() => 0)) { const q = await p.locator('.ab-caja h1').innerText(); await f.fill(/país/.test(q) ? 'Brasil' : /ista/.test(q) ? 'taxista' : 'zzzz', { timeout: 800 }).catch(() => {}); await p.keyboard.press('Enter') } },
  async bomba(p, s) { const f = p.locator('.bo-in'); if (await f.isVisible().catch(() => 0)) { const sil = await p.evaluate(() => window.__ab?.v?.sil); if (!sil || Math.random() < .5) return; const x = dic.filter(d => d.includes(sil) && !s.has(d)); const t = x[Math.random() * x.length | 0]; s.add(t); await f.fill(t, { timeout: 800 }).catch(() => {}); await p.keyboard.press('Enter') } },
  async ajedrez(p) {
    const e = await p.evaluate(() => { const a = window.__aj; return a?.libre && !a.v.fin ? { pgn: a.v.pgn, yo: a.mio } : null }); if (!e) return
    const c = new Chess(); e.pgn.forEach(m => c.move(m)); if (c.isGameOver()) return
    const ms = c.moves({ verbose: true }), m = ms.find(x => x.san.includes('#')) ?? ms[Math.random() * ms.length | 0]
    for (const q of [m.from, m.to]) { const [x, y] = await p.evaluate(q => window.__aj.casa(q), q); await p.mouse.click(x, y); await p.waitForTimeout(60) }
    const pr = p.locator('.aj-pro button, .promo button'); if (m.promotion && await pr.count()) await pr.first().click().catch(() => {})
  },
  async carreras(p) { await p.evaluate(() => { const c = window.__ca; if (!c || window.__pil) return; window.__pil = setInterval(() => { const a = c.autos.find(x => x.k && !x.bot); if (!a) return; const q = c.C.t.en(a.k.s + 9 + a.k.v * .35), an = Math.atan2(q.x - a.k.x, q.z - a.k.z), d = Math.atan2(Math.sin(an - a.k.a), Math.cos(an - a.k.a)); c.tecla.add('gas'); c.tecla.delete('izq'); c.tecla.delete('der'); if (d > .05) c.tecla.add('izq'); else if (d < -.05) c.tecla.add('der') }, 30) }) },
  // Tropezón: lo corre la misma cabeza de los bots, pero por la física del navegador
  async tropezon(p) { await p.evaluate(async () => { const z = window.__tz; if (!z?.listo || window.__tzr === z.v.r) return; window.__tzr = z.v.r; const m = await import('/shared/pistas.ts'), b = m.nuevaCabeza(3); window.__tzp = (c, t) => z.P.tipo === 'losetas' ? m.piensaLosetas(z.P, c, b, i => !z.caen.has(i) || z.ahora() < z.caen.get(i) + m.CAE_MS, 1 / 60) : m.piensa(z.P, z.M.piezas, c, b, t, 1 / 60) }) },
  async golf(p) { await p.evaluate(async () => { const z = window.__go; if (!z?.puedo()) return; const H = await import('/shared/hoyos.ts'), F = await import('/shared/fisica.ts'), y = z.yo(), L = F.armar(z.H.sol), t = z.ahora(); let m = 1e9, el; for (let i = 0; i < 40; i++) { const a = Math.random() < .4 ? Math.atan2(z.H.copa[0] - y.p[0], z.H.copa[2] - y.p[2]) + (Math.random() - .5) * .5 : Math.random() * 6.283, f = 1.5 + Math.random() * 14, r = F.simula(z.H, L, y.p, H.hacia(a, f), t), d = r.dentro ? -1 : r.agua ? 60 : H.falta(z.H, r.x, r.z, r.y); if (d < m) { m = d; el = [a, f] } } z.tiro(...el) }) },
  // Baraja Viva: decide la cabeza de los bots, pero la primera carta se arrastra con el ratón
  async cartas(p) {
    const el = p.locator('.cv-bar'); if (await el.count()) return void await el.nth(Math.random() * 4 | 0).click({ timeout: 800 }).catch(() => {})
    const j = await p.evaluate(async () => { const z = window.__cv; if (!z?.puedo() || z.plan.length) return null; const S = await import('/shared/cartas.ts'), v = z.v, q = S.piensa(structuredClone(v.L), z.yo, v.mano, v.en[z.yo], 3); return q.map((x, i) => { const b = document.querySelectorAll('.cv-c')[v.mano.findIndex(c => c.u === x.u)].getBoundingClientRect(), r = z.E.r.domElement.getBoundingClientRect(), w = z.casa(x.l); return { u: x.u, l: x.l, de: [b.left + b.width / 2, Math.min(innerHeight - 12, b.top + b.height * .3)], a: [r.left + w[0], r.top + w[1]] } }) }); if (!j) return
    if (j[0]) { await p.mouse.move(...j[0].de); await p.mouse.down(); await p.mouse.move(j[0].a[0], j[0].a[1] - 20, { steps: 4 }); await p.mouse.move(...j[0].a); await p.mouse.up(); if (!await p.evaluate(([u, l]) => window.__cv.plan.some(x => x.u === u && x.l === l), [j[0].u, j[0].l])) { p.fallos = (p.fallos ?? 0) + 1; console.log('  arrastre fallido', JSON.stringify(j[0])) } }
    await p.evaluate(async q => { const z = window.__cv; for (const x of q) if (!z.plan.some(y => y.u === x.u)) await z.coloca(x.u, x.l) }, j); await p.locator('.cv-va').click({ timeout: 900 }).catch(() => {})
  },
  async garabato(p) {
    const o = p.locator('.ga-ops button'); if (await o.count()) return void await o.first().click({ timeout: 800 }).catch(() => {})
    const q = await p.evaluate(() => { const g = window.__ga; return g?.v ? { mio: !document.querySelector('.ga-bar').hidden, n: g.tr.length, f: g.v.fase, m: g.v.mas, sabe: !!g.palabra, r: g.v.resta } : null }); if (!q || q.f !== 'dibuja') return
    if (q.mio && q.n < 6) { const b = await p.locator('.ga-cv').boundingBox(), R = () => [b.x + b.width * (.2 + Math.random() * .6), b.y + b.height * (.2 + Math.random() * .6)]; await p.mouse.move(...R()); await p.mouse.down(); for (let i = 0; i < 4; i++) await p.mouse.move(...R(), { steps: 5 }); await p.mouse.up() }
    else if (!q.mio && !q.sabe) { const l = await p.evaluate(async m => (await import('/shared/palabras-dibujo.ts')).DIBUJOS.map(d => d.n).filter(n => n.length === m.length && [...n].every((c, i) => m[i] === '_' ? c !== ' ' : m[i] === c)), q.m); if (l.length) { await p.locator('.ga-for input').fill(l[Math.random() * l.length | 0], { timeout: 800 }).catch(() => {}); await p.keyboard.press('Enter') } }
  },
}
juega.brasa = juega.royale = async () => {}
const NOM = { ajedrez: 'Ajedrez', carreras: 'Carreras' }
await Promise.all(cu.split(',').map(async j => {
  const p = await jugador(b, { cal, w: +w, h: +h, movil: !!movil }), t0 = Date.now(), di = (...x) => console.log(`[${j} ${((Date.now() - t0) / 1000) | 0}s]`, ...x)
  try {
    await p.waitForSelector('.hola input'); await p.waitForTimeout(300); await p.fill('.hola input', 'Ana'); await p.keyboard.press('Enter'); await p.waitForTimeout(700)
    await p.locator(`.c-${j} .btn`, { hasText: 'Solo' }).click(); if (j === 'tropezon' && process.env.RONDAS) await p.locator('.selector', { hasText: 'Rondas' }).locator('button', { hasText: process.env.RONDAS }).click(); if (j === 'golf') await p.locator('.selector', { hasText: 'Hoyos' }).locator('button').first().click(); if (j === 'carreras') await p.locator('.selector', { hasText: 'Vueltas' }).locator('button').first().click()
    await p.locator('.niveles .n1').click(); await p.waitForTimeout(1500)
    for (const ronda of [1, 2]) {
      const us = new Set(), lim = Date.now() + +(process.env.LIM ?? 330) * 1e3; let fin = false
      while (Date.now() < lim) { if (await p.locator('.resultados').isVisible().catch(() => 0)) { fin = true; break } await juega[j](p, us); await p.waitForTimeout(j === 'ajedrez' ? 250 : 500) }
      if (!fin) { di('✗ NO TERMINA ronda', ronda); await p.screenshot({ path: `/tmp/so_${j}.png` }); break }
      await p.waitForTimeout(1200); di('✓ termina ronda', ronda, (await p.sala())?.res?.map(r => `${r.pos} ${r.nombre} ${r.pts}`).join(', ')); await p.screenshot({ path: `/tmp/so_${j}${ronda}.png` })
      if (ronda === 1) { await p.evaluate(() => { clearInterval(window.__pil); window.__pil = 0 }); await p.locator('.resultados .btn', { hasText: 'Revancha' }).click(); await p.waitForTimeout(3500); if (await p.locator('.resultados').isVisible().catch(() => 0)) di('✗ la revancha no arranca') } if (process.env.UNA) break
    }
  } catch (e) { di('✗', e.message.slice(0, 300)); await p.screenshot({ path: `/tmp/so_${j}.png` }).catch(() => {}) }
  di('errores', p.err)
}))
await b.close()
