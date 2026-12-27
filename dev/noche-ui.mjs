// Noche de juegos por la interfaz, con computadora y celular; deja capturas en /tmp/no_*.png. Necesita npm run dev.
import { abre, jugador } from './lib.mjs'
const ok = (n, x, e = '') => { console.log(x ? '✓' : '✗ FALLA', n, e); if (!x) process.exitCode = 1 }, b = await abre()
const entra = async (o, n) => { const p = await jugador(b, o); p.setDefaultTimeout(9000); await p.waitForSelector('.hola input'); await p.fill('.hola input', n); await p.keyboard.press('Enter'); await p.waitForSelector('.barra, .sala'); return p }
const ve = (p, s, o = {}, ms = 9000) => p.locator(s, o).first().waitFor({ timeout: ms }).then(() => true, () => false), foto = (p, n, full = false) => p.screenshot({ path: `/tmp/no_${n}.png`, fullPage: full })
const contesta = async (ps, listo, ms) => { const lim = Date.now() + ms; while (Date.now() < lim && !await listo()) { for (const p of ps) await p.locator('.cu-ops button:not([disabled]), .cu-op:not([disabled])').first().click({ timeout: 200 }).catch(() => {}); await ps[0].waitForTimeout(150) } return listo() }
try {
  const a = await entra({}, 'Ana'); ok('el cartel sale en la portada', await ve(a, '.c-noche')); await a.waitForTimeout(500); await foto(a, 'portada')
  await a.locator('.c-noche .btn', { hasText: 'Con amigos' }).click(); ok('abre la sala de la noche', await ve(a, '.no-lista')); ok('cinco juegos de entrada', await a.locator('.no-orden li').count() === 5)
  await a.locator('.no-azar button', { hasText: '3' }).click(); await a.waitForTimeout(300); ok('al azar cambia la cantidad', await a.locator('.no-orden li').count() === 3)
  const cod = (await a.sala()).cod; await a.envia({ t: 'noche', k: 'juegos', l: ['cultura', 'bomba'] }); await a.locator('.no-todos button', { hasText: 'Tropezón' }).click(); await a.waitForTimeout(300); ok('tocar un juego lo agrega al final', (await a.sala()).noche.juegos.join() === 'cultura,bomba,tropezon')
  await a.locator('.no-todos button', { hasText: 'Tropezón' }).click(); await a.waitForTimeout(200); await a.locator('.asiento.vacio').click()
  const l = await entra({ w: 390, h: 800, movil: true, url: `http://localhost:5173/#${cod}` }, 'Lupe'); ok('entra con el enlace', await ve(a, '.asiento b', { hasText: 'Lupe' })); await a.waitForTimeout(500); await foto(a, 'sala', true); await foto(l, 'sala_cel', true)
  await a.locator('.btn.enorme').click(); ok('empieza', await ve(l, '.en-juego .lienzo')); await a.waitForTimeout(1500)
  ok('marcador al terminar', await contesta([a, l], async () => await a.locator('.noche .no-tabla').count() > 0, 120e3)); await a.waitForTimeout(300); await foto(a, 'mueve'); await a.waitForTimeout(2200); await foto(a, 'marcador'); await foto(l, 'marcador_cel'); ok('se ven los tres', await a.locator('.no-tabla li').count() === 3); ok('dice que la última vale doble', await ve(a, '.no-sigue', { hasText: 'vale doble' }))
  await a.locator('.noche .btn', { hasText: 'Pausar' }).click(); ok('pausa', await ve(l, '.no-pausa'))
  // Recargar entre un juego y otro
  await l.reload(); ok('al recargar vuelve al marcador', await ve(l, '.no-tabla')); await a.fill('.res-chat input', 'a medio esc')
  await l.locator('.noche .btn', { hasText: 'Estoy listo' }).click(); await a.waitForTimeout(400); ok('lo que escribes no se borra', await a.inputValue('.res-chat input') === 'a medio esc')
  await l.setViewportSize({ width: 800, height: 390 }); await l.waitForTimeout(300); await foto(l, 'marcador_acostado'); await l.setViewportSize({ width: 390, height: 800 })
  await l.locator('.noche .btn', { hasText: 'Salir' }).click(); ok('avisa antes de dejar la noche', await ve(l, '.modal', { hasText: cod })); await l.click('text=Seguir jugando')
  await a.locator('.noche .btn', { hasText: 'Empezar ya' }).click(); ok('sigue el otro juego', await ve(l, '.lienzo.j-bomba') && await ve(a, '.lienzo.j-bomba')); await a.waitForTimeout(1500); await foto(a, 'segundo')
  ok('coronación', await ve(a, '.no-titulo', {}, 230e3)); await a.waitForTimeout(6500); await foto(a, 'corona'); await foto(l, 'corona_cel'); ok('campeón en 3D', await a.locator('.no-rey canvas').count() === 1); ok('premio', await ve(a, '.no-premio'))
  await l.setViewportSize({ width: 800, height: 390 }); await l.waitForTimeout(400); await foto(l, 'corona_acostado')
  await a.locator('.noche .btn', { hasText: 'Otra noche' }).click(); ok('otra noche vuelve a la sala', await ve(a, '.no-lista') && await ve(l, '.no-lista') && !await a.locator('.resultados, .lienzo').count())
  for (const [n, p] of [['Ana', a], ['Lupe', l]]) ok('sin errores: ' + n, !p.err.length, p.err.slice(0, 3).join(' | '))
} catch (e) { ok('termina', false, e.message.slice(0, 500)) } finally { await b.close() }
