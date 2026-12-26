// Resuelve los nueve hoyos probando tiros: npx esbuild dev/golf.ts --bundle --platform=node | node
import { HOYOS, falta, hacia } from '../shared/hoyos'
import { armar, simula, FUERZA, type V3 } from '../shared/fisica'
for (const H of HOYOS) {
  const L = armar(H.sol), R: number[] = []; let ms = 0, tiros = 0, uno = 0, estr = 0
  for (let i = 0; i < 600; i++) { const f = 1.5 + Math.random() * (FUERZA - 1.5), t = Math.random() * 20, a = Math.random() * 6.283, b = simula(H, L, H.tee, hacia(a, f), t); if (b.dentro) uno++; estr |= b.est }
  for (let j = 0; j < 12; j++) { let p: V3 = H.tee, n = 0, t = j * 1.7, dentro = false; const c0 = Date.now()
    while (!dentro && n < 10) { n++; let m = 1e9, el: any = null; for (let k = 0; k < 40; k++) { const cx = H.copa[0] - p[0], cz = H.copa[2] - p[2], a = Math.random() < .35 ? Math.atan2(cx, cz) + (Math.random() - .5) * .4 : Math.random() * 6.283, b = simula(H, L, p, hacia(a, 1.5 + Math.random() * (FUERZA - 1.5)), t); tiros++; const d = b.dentro ? -1 : b.agua ? 50 : falta(H, b.x, b.z, b.y); if (d < m) { m = d; el = b } } if (el.dentro) dentro = true; else if (!el.agua) p = [el.x, el.y, el.z]; t = el.t + 1 }
    ms += Date.now() - c0; R.push(dentro ? n : 99) }
  console.log(H.n.padEnd(22), 'par', H.par, 'golpes', R.join(' '), 'hoyo en uno', (uno / 6).toFixed(2) + '%', 'estrellas', estr.toString(2), 'ms/tiro', (ms / tiros).toFixed(2), 'caja', H.caja.map(x => Math.round(x)).join(','))
}
