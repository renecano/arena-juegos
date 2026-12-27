// Pantallas de cuentas con dos navegadores: crear, entrar en otro equipo, sumar lo suelto, cerrar sesión. Con el servidor (y su base) y Vite encendidos.
import { abre, jugador } from './lib.mjs'
const ok = (n, x, e = '') => { console.log(x ? '✓' : '✗ FALLA', n, e); if (!x) process.exitCode = 1 }, F = process.env.FOTOS
const b = await abre(), u = 'ui' + Date.now() % 1e7, clave = 'una-clave-larga', foto = (p, n) => F && p.screenshot({ path: `${F}/${n}.png` })
const nombre = async (p, n) => { await p.fill('.hola input', n); await p.click('.hola .btn.enorme'); await p.waitForSelector('.barra') }
const yo = p => p.evaluate(async () => (await import('/src/red.ts')).red.p)
const hasta = async (p, f, t = Date.now()) => { while (!f(await yo(p) ?? {})) { if (Date.now() - t > 45e3) throw new Error('se tardó: ' + f); await p.waitForTimeout(150) } }
const a = await jugador(b, {}); await a.waitForSelector('.hola'); await foto(a, 'inicio'); await nombre(a, 'Ana')
ok('sin haber jugado no insiste en la portada', !await a.$('.cta-caja'))
await a.click('.chapa'); await a.waitForSelector('.cta-s'); await foto(a, 'perfil'); await a.click('.cta-s .btn'); await a.fill('.cta input[name=username]', u); await a.fill('.cta input[name=new-password]', 'corta'); await a.click('.cta .btn'); ok('explica la contraseña corta', (await a.textContent('.cta-mal')).includes('8'))
await foto(a, 'crear'); await a.fill('.cta input[name=new-password]', clave); await a.click('.cta .btn'); await a.waitForSelector('.cta-cod'); const cod = await a.textContent('.cta-cod'); ok('da el código', /^(\w{4}-){3}\w{4}$/.test(cod)); await foto(a, 'codigo')
await a.click('.modal .btn.claro'); ok('el perfil dice con qué usuario entró', (await a.textContent('.cta-s')).includes(u)); await foto(a, 'con-cuenta')
// Otro equipo, celular, con enlace a nada: entra desde la bienvenida
const c = await jugador(b, { w: 390, h: 844, movil: true }); await c.waitForSelector('.hola'); await c.click('.hola .cta-e'); await foto(c, 'cel-entrar'); await c.fill('.cta input[name=username]', u); await c.fill('.cta input[name=password]', 'mala-mala'); await c.click('.cta .btn'); await c.waitForFunction(() => document.querySelector('.cta-mal')?.textContent)
ok('contraseña mala, se puede corregir', !await c.$eval('.cta .btn', x => x.disabled)); await c.fill('.cta input[name=password]', clave); await c.click('.cta .btn'); await c.waitForSelector('.barra'); ok('entra en otro equipo', (await yo(c)).id === (await yo(a)).id); ok('se cierra el cuadro', !await c.$('.cta')); await c.waitForTimeout(500); await foto(c, 'cel-dentro')
await c.reload(); await c.waitForSelector('.barra'); ok('y sigue dentro al recargar', (await yo(c)).cta === u)
// Tercer navegador con algo jugado sin cuenta
const d = await jugador(b, {}); await d.waitForSelector('.hola'); await nombre(d, 'Dani'); await d.envia({ t: 'crear', juego: 'bomba', solo: true, ya: true, bots: 0 }); await hasta(d, p => p.stats.bomba); await d.evaluate(async () => { (await import('/src/red.ts')).red.salir(); history.replaceState(null, '', '/') }); await d.reload(); await d.waitForSelector('.cta-caja'); await foto(d, 'portada')
const xp = (await yo(d)).xp, x0 = (await yo(c)).xp; await d.click('.cta-caja .cta-e'); ok('ofrece sumar lo jugado', await d.isChecked('.cta input[type=checkbox]')); await foto(d, 'sumar'); await d.fill('.cta input[name=username]', u); await d.fill('.cta input[name=password]', clave); await d.click('.cta .btn'); await hasta(d, p => p.cta); ok('suma lo jugado', (await yo(d)).xp === x0 + xp, `${x0}+${xp}`)
await d.click('.chapa'); await d.click('.cta-s .btn:nth-child(2)'); await d.waitForSelector('.hola'); ok('cerrar sesión vuelve al inicio', true)
await nombre(d, 'Otro'); const id = (await yo(d)).id; await d.click('.chapa'); await d.click('.cta-s .btn.claro'); await d.fill('.cta input[name=username]', u); await d.fill('.cta input[name=password]', clave); await d.click('.cta .btn'); await hasta(d, p => p.cta); await d.click('.cta-s .btn:nth-child(2)'); await d.waitForSelector('.barra'); await hasta(d, p => p); ok('al cerrar sesión regresa lo que había sin cuenta', (await yo(d)).id === id)
const e = [...a.err, ...c.err, ...d.err]; ok('sin errores en consola', !e.length, e.slice(0, 3).join('\n')); await b.close(); process.exit()
