// Pasa por todos los anuncios de caída con sucesos simulados. node dev/caidas.mjs juego ancho alto movil(0/1); necesita `npm run dev`
import { abre, jugador } from './lib.mjs'
const [j = 'brasa', w = '1280', h = '720', mv = '0'] = process.argv.slice(2), b = await abre(), p = await jugador(b, { cal: 'baja', w: +w, h: +h, movil: mv === '1', quieto: false }), g = j === 'brasa' ? '__br' : '__ro'
const di = (ok, t) => console.log(ok ? '✓' : '✗', j, w, t), lee = () => p.evaluate(() => [...document.querySelectorAll('.cai-b')].map(x => x.innerText.replace(/\n+/g, ' | ')).join(' // '))
const cae = (l) => p.evaluate(([g, l]) => { const z = window[g], v = z.js.map(q => q.vivo); for (const [de, w] of l) { const yo = z.js.findIndex(q => q.eti.classList.contains('yo')), i = z.js.findIndex((q, i) => q.vivo && i !== yo && (de < 0 || i !== 1)); z.evento({ k: 'x', i, de: de === 'yo' ? yo : de, w, q: z.js.filter(q => q.vivo).length - 1 }) } }, [g, l])
const foto = n => p.screenshot({ path: `/tmp/cai_${j}_${w}_${n}.jpg`, type: 'jpeg', quality: 90 })
await p.waitForSelector('.hola input'); await p.waitForTimeout(300); await p.fill('.hola input', 'Ana'); await p.keyboard.press('Enter'); await p.waitForTimeout(700)
await p.locator(`.c-${j} .btn`, { hasText: 'Solo' }).click(); await p.locator('.niveles .n1').click()
await p.waitForFunction(([g, j]) => { const z = window[g]; return j === 'brasa' ? z?.corre : z?.cargado && z.fase === 'juega' }, [g, j], { timeout: 90000 })
await p.waitForFunction(() => !document.querySelector('.br-cen,.ro-cen').childElementCount, null, { timeout: 20000 })
const W = j === 'brasa' ? ['frio', 'lanza', 'tiznado'] : [-1, 0, -5]
await cae([[1, W[1]]]); await p.waitForTimeout(1000); di((await lee()).length > 0, 'uno: ' + await lee()); await foto('uno')
await p.waitForTimeout(2300); await cae([['yo', W[1]]]); await p.waitForTimeout(1000); di(await p.locator('.cai-b.mia').count() === 1, 'mía: ' + await lee()); await foto('mia')
await p.waitForTimeout(2300); await cae([[-1, W[0]], [-1, W[2]], [-1, W[0]], [1, W[1]]]); await p.waitForTimeout(3100); await p.waitForFunction(() => document.querySelector(".cai-b.varias"), null, { timeout: 6000 }).catch(() => {}); await p.waitForTimeout(700); di(await p.locator(".cai-b.varias").count() === 1, "juntas: " + await lee()); await foto('juntas')
const quedan = () => p.evaluate(g => window[g].js.filter(q => q.vivo).length, g)
while (await quedan() > 4) await cae([[-1, W[0]]])
await p.waitForFunction(() => !document.querySelector('.cai-b'), null, { timeout: 40000 }); await cae([[-1, W[0]]]); await p.waitForTimeout(1000); di(await p.locator('.cai-borde.late').count() === 1, 'latido: ' + await lee()); await foto('tres')
await p.waitForTimeout(3000); if (await quedan() > 2) await cae([[-1, W[0]]]); await p.waitForTimeout(1000); di(/Duelo final/.test(await lee()), 'duelo: ' + await lee()); await foto('duelo')
await cae([['yo', W[1]]]); await p.waitForTimeout(700); di(!await p.locator('.cai-b, .cai-borde.late').count(), 'al ganar se quita el letrero y el latido'); await foto('gana')
di(!await p.evaluate(() => [...document.images].some(i => i.complete && !i.naturalWidth)), 'imágenes completas'); di(!p.err.length, 'sin errores ' + p.err); await b.close()
