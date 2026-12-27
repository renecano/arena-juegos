// Portada de la noche de juegos: python3 tools/render/noche.py 100 /tmp/noche.png && node dev/noche-arte.mjs (con npm run dev). Pone a los personajes del juego sobre el podio.
import { abre } from './lib.mjs'; import sharp from 'sharp'
const b = await abre(), p = await b.newPage(); p.on('pageerror', x => console.log(x.message)); await p.goto('http://localhost:5173/dev/arte.html?nada&aspectos&ids=x&ejercitos&karts')
const base = '/tmp/noche.png', M = await sharp(base).metadata(), E = M.width / 810
// quién, x y del pie (en la maqueta de 810 de ancho), alto, giro, gesto e instante
const Q = [['s_nopal', 172, 372, 132, .35, 'cheer', .5], ['s_catrina', 645, 371, 132, -.3, 'cheer', .8], ['s_ajolote', 249, 308, 152, .22, 'cheer', .35], ['s_centella', 562, 327, 152, -.22, 'cheer', .55], ['s_samurai', 405, 278, 164, 0, 'cheer', .45]]
const fotos = await p.evaluate(async Q => {
  const T = await import('/node_modules/.vite/deps/three.js'), { crearMuneco } = await import('/src/three/muneco.ts'), { loadEnv } = await import('/src/three/kit.ts'), { PILOTOS } = await import('/shared/catalog.ts')
  const S = 1000, r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(S, S); r.toneMapping = T.ACESFilmicToneMapping; r.shadowMap.enabled = true; const l = []
  for (const [id, , , , giro, gesto, t] of Q) {
    const s = new T.Scene, c = new T.PerspectiveCamera(20, 1, .1, 60); s.environment = await loadEnv('sunset'); s.environmentIntensity = .9
    const d = new T.DirectionalLight(0xffe2b8, 3.4), k = new T.DirectionalLight(0xa070ff, 3); d.position.set(-3, 5, 7); d.castShadow = true; d.shadow.mapSize.set(2048, 2048); k.position.set(4, 5, -5); s.add(d, k)
    const m = await crearMuneco(PILOTOS[0], () => undefined, false, id, { alta: true }); if (m.arma) m.arma.visible = false; s.add(m.g); m.pinta({ dt: .02, vx: 0, vz: 0, a: giro, f: 0, lejos: false }); m.todo(gesto); for (let i = 0; i < t / .02; i++) m.pinta({ dt: .02, vx: 0, vz: 0, a: giro, f: 0, lejos: false })
    c.position.set(0, 1.9, 11.5); c.lookAt(0, 1.75, 0); r.setClearColor(0, 0); r.render(s, c); l.push(r.domElement.toDataURL('image/png'))
  }
  return l
}, Q)
await b.close()
const capas = [], sombra = (x, y, w) => ({ input: Buffer.from(`<svg width="${w * 2 * E}" height="${30 * E}"><defs><radialGradient id="g"><stop offset="0" stop-color="#1a0a3a" stop-opacity=".7"/><stop offset="1" stop-color="#1a0a3a" stop-opacity="0"/></radialGradient></defs><ellipse cx="${w * E}" cy="${15 * E}" rx="${w * E}" ry="${11 * E}" fill="url(#g)"/></svg>`), left: Math.round((x - w) * E), top: Math.round((y - 16) * E) })
for (const [i, [, x, y, alto]] of Q.entries()) {
  // El pie está a la altura 0 de la escena; se mide en la foto con el recorte
  const f = await sharp(Buffer.from(fotos[i].split(',')[1], 'base64')).trim({ background: '#00000000', threshold: 4 }).toBuffer({ resolveWithObject: true }), k = alto * E / 610, w = Math.round(f.info.width * k), h = Math.round(f.info.height * k)
  capas.push(sombra(x, y, alto * .34), { input: await sharp(f.data).resize(w, h).toBuffer(), left: Math.round(x * E - w / 2), top: Math.round(y * E - h) }); if (i === 4) { const c = Math.round(74 * E); capas.push({ input: await sharp('/tmp/noche_copa.png').resize(c, c).toBuffer(), left: Math.round(x * E - c / 2), top: Math.round(y * E - h - c * .78) }) }
}
await sharp(base).composite(capas).png().toBuffer().then(x => sharp(x).resize(1800).webp({ quality: 84 }).toFile('public/arte/noche.webp')); console.log('listo')
