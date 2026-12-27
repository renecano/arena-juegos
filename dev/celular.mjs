// Mide cada juego como si fuera un celular (pantalla 390x844 a 3x, procesador 4 veces más lento). node dev/celular.mjs [juegos] [ancho alto] [calidad]
// Necesita vite en 5173 y el servidor en 8787 (npm run dev). No hay tarjeta gráfica: `gpu` solo sirve para comparar un antes y un después.
import { abre, jugador } from './lib.mjs'
const TODOS = 'ajedrez,carreras,royale,brasa,tropezon,golf,cartas,bomba,abismo,cultura,garabato', [cu = TODOS, w = '390', h = '844', cal = ''] = process.argv.slice(2), ESPERA = +(process.env.ESPERA ?? 22) * 1e3
const b = await abre()
for (const j of (cu === 'todos' ? TODOS : cu).split(',')) {
  const p = await jugador(b, { w: +w, h: +h, movil: true, escala: 3, cal })
  try {
    const cdp = await p.context().newCDPSession(p); await p.waitForSelector('.hola input'); await p.waitForTimeout(400); await p.fill('.hola input', 'Ana'); await p.keyboard.press('Enter'); await p.waitForTimeout(800)
    await p.evaluate(() => { performance.setResourceTimingBufferSize(5000); performance.clearResourceTimings() })
    await p.locator(`.c-${j} .btn`, { hasText: 'Solo' }).click(); if (j === 'carreras') await p.locator('.selector', { hasText: 'Pista' }).locator('button').nth(+(process.env.PISTA ?? 0) + 1).click(); await p.locator('.niveles .n1').click(); await p.waitForTimeout(ESPERA)
    const peso = await p.evaluate(() => { const l = performance.getEntriesByType('resource').filter(x => /\/(m|env|arte)\//.test(x.name)); return [l.reduce((a, x) => a + x.encodedBodySize, 0), l.length] })
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); const met = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(x => [x.name, x.value])); await cdp.send('Performance.enable')
    // Con el dibujo detenido: lo que cuesta mover el juego (código, estilos y acomodo de la página)
    const cuadros = () => p.evaluate(() => new Promise(f => { let n = 0; const t = performance.now(), g = () => { n++; performance.now() - t < 4000 ? requestAnimationFrame(g) : f(n) }; requestAnimationFrame(g) }))
    const a = await met(), n = await cuadros(), z = await met(), ms = k => +((z[k] - a[k]) / n * 1e3).toFixed(1)
    const d = await p.evaluate(async () => {
      const E = window.__esc; if (!E?.r.domElement.isConnected) return null; const { r, s, dibuja } = E, g = r.getContext(), px = new Uint8Array(4), fin = () => { g.bindFramebuffer(g.FRAMEBUFFER, null); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px) }
      dibuja(); fin(); dibuja(); fin(); r.info.autoReset = false; r.info.reset(); let t = performance.now(); dibuja(); dibuja(); const cpu = (performance.now() - t) / 2; fin(); const gpu = (performance.now() - t) / 2, calls = r.info.render.calls / 2, triangles = r.info.render.triangles / 2
      let mallas = 0, luces = 0, sombras = 0, trS = 0; s.traverseVisible(o => { if (o.isMesh) { mallas++; if (o.castShadow) { sombras++; const G = o.geometry; trS += (G.index ? G.index.count : G.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1) } } if (o.isLight) luces++ })
      r.info.autoReset = true; return { pr: r.getPixelRatio(), dibujos: calls, tri: Math.round(triangles / 1e3) + 'k', triSombra: Math.round(trS / 1e3) + 'k', mallas, luces, programas: r.info.programs.length, texturas: r.info.memory.textures, envio: +cpu.toFixed(1), gpu: Math.round(gpu) }
    })
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 })
    console.log(j.padEnd(9), JSON.stringify({ descargaMB: +(peso[0] / 1e6).toFixed(1), archivos: peso[1], porCuadro: { todo: ms('TaskDuration'), codigo: ms('ScriptDuration'), estilos: ms('RecalcStyleDuration'), acomodo: ms('LayoutDuration') }, memJS: Math.round(z.JSHeapUsedSize / 1e6), ...d }), p.err.length ? p.err.slice(0, 3) : '')
    if (process.env.FOTO) { await p.evaluate(() => { window.__esc?.dibuja(); window.__quieto = false }); await p.waitForTimeout(2500); await p.evaluate(() => { window.__quieto = true }); await p.screenshot({ path: `${process.env.FOTO}_${j}.jpg`, type: 'jpeg', quality: 88 }) }
  } catch (e) { console.log(j, '✗', e.message.slice(0, 300)) }
  await p.context().close()
}
await b.close()
