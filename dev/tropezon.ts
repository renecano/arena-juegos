// Corre bots por todas las pistas y mide si llegan: npx esbuild dev/tropezon.ts --bundle --platform=node | node
import { crearPista, armaPista, nuevaCabeza, piensa, piensaLosetas, puntoDe, salida, CAE_MS } from '../shared/pistas'
import { nuevoCuerpo, pasoCuerpo } from '../shared/fisica'
const t00 = Date.now()
for (const id of ['caramelo', 'fabrica', 'cumbre']) for (const niv of [1, 2, 3]) {
  const T: number[] = [], K: Record<string, number> = {}; let caidas = 0, est = 0
  for (let n = 0; n < 10; n++) {
    const p = crearPista(id, n * 77 + 3), L = armaPista(p), s = salida(p, n, 10), c = nuevoCuerpo(...s), b = nuevaCabeza(niv); let t = 0, ck = 0, fin = 0
    while (t < 120) { t += 1 / 60; pasoCuerpo(c, piensa(p, L, c, b, t, 1 / 60), L, t, 1 / 60, q => q.id !== -2); ck = Math.max(ck, c.y > -1 ? puntoDe(p, c.z) : 0); if (c.y < p.fondo || c.y < p.check[ck][1] - 9) { caidas++; const z = p.check[ck]; K[ck] = (K[ck] ?? 0) + 1; Object.assign(c, nuevoCuerpo(z[0], z[1] + 1, z[2])) } if (c.z > p.meta) { fin = t; break } }
    T.push(fin ? Math.round(fin) : -Math.round(c.z)); est = p.est.length; if (n === 0 && niv === 1) console.log(id, 'largo', p.meta | 0, 'piezas', p.sol.length, 'checks', p.check.map(x => x[2] | 0).join(','))
  }
  console.log(id, 'nivel', niv, 'tiempos', T.join(' '), 'caídas', caidas, JSON.stringify(K), 'est', est)
}
for (const niv of [1, 2, 3]) { const p = crearPista('losetas', 1), L = armaPista(p), g: number[] = [], T: number[] = [], C = Array.from({ length: 8 }, (_, i) => ({ c: nuevoCuerpo(...salida(p, i, 8)), b: nuevaCabeza(niv), x: 0 })); let t = 0; while (t < 100 && C.some(q => !q.x)) { t += 1 / 60; const viva = (i: number) => !g[i] || t * 1000 < g[i] + CAE_MS; for (const q of C) if (!q.x) { pasoCuerpo(q.c, piensaLosetas(p, q.c, q.b, viva, 1 / 60), L, t, 1 / 60, s => viva(s.id!)); if (q.c.pisa >= 0) g[q.c.pisa] ||= t * 1000; if (q.c.y < p.fondo) { q.x = t; T.push(Math.round(t)) } } } console.log('losetas', niv, T.join(' ')) }
console.log('ms', Date.now() - t00)
