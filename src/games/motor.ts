// Motor de ajedrez propio: tablero 0x88, alfa-beta con profundización iterativa y búsqueda de calma.
const VAL = [0, 100, 320, 335, 500, 950, 20000], LET = ' pnbrqk'
const N = [-33, -31, -18, -14, 14, 18, 31, 33], B = [-17, -15, 15, 17], R = [-16, -1, 1, 16], K = [...B, ...R], DIR = [[], [], N, B, R, K, K]
const T: number[][] = [[],
  [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 27, 27, 10, 5, 5, 0, 0, 0, 24, 24, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -25, -25, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
  [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
  [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20],
  [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0],
  [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5, 0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
  [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20]]
const REYF = [-50, -40, -30, -20, -20, -30, -40, -50, -30, -20, -10, 0, 0, -10, -20, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -30, 0, 0, 0, 0, -30, -30, -50, -30, -30, -30, -30, -30, -30, -50]
// Índice 0 = a8; blancas positivas
let t = new Int8Array(128), turno = 1, enr = 0, paso = -1, reyes = [0, 0], nodos = 0, corte = 0, alto = false
interface Mov { de: number, a: number, cap: number, pr: number, esp: number, enr: number, paso: number }
const pon = (fen: string) => { const [f, c, e, p] = fen.split(' '); t.fill(0); let s = 0; for (const x of f) { if (x === '/') s += 8; else if (x >= '1' && x <= '8') s += +x; else { const k = LET.indexOf(x.toLowerCase()), b = x !== x.toLowerCase(); t[s] = b ? k : -k; if (k === 6) reyes[b ? 0 : 1] = s; s++ } } turno = c === 'w' ? 1 : -1; enr = (e.includes('K') ? 1 : 0) | (e.includes('Q') ? 2 : 0) | (e.includes('k') ? 4 : 0) | (e.includes('q') ? 8 : 0); paso = p === '-' ? -1 : (8 - +p[1]) * 16 + p.charCodeAt(0) - 97 }
const atacada = (s: number, por: number) => {
  for (const d of por > 0 ? [17, 15] : [-17, -15]) { const q = s + d; if (!(q & 0x88) && t[q] === por) return true }
  for (const d of N) { const q = s + d; if (!(q & 0x88) && t[q] === 2 * por) return true }
  for (const d of K) { let q = s + d, n = 0; while (!(q & 0x88)) { const x = t[q] * por; if (t[q]) { if (x > 0 && (x === 5 || (n === 0 && x === 6) || (x === 3 && (d === 17 || d === 15 || d === -17 || d === -15)) || (x === 4 && (d === 16 || d === 1 || d === -16 || d === -1)))) return true; break } q += d; n++ } }
  return false
}
const genera = (soloCap: boolean) => {
  const l: Mov[] = [], ad = (de: number, a: number, cap = 0, pr = 0, esp = 0) => l.push({ de, a, cap, pr, esp, enr, paso })
  for (let s = 0; s < 120; s++) {
    if (s & 0x88) { s += 7; continue }
    const p = t[s] * turno; if (p <= 0) continue
    if (p === 1) {
      const d = -16 * turno, a = s + d, fin = (a >> 4) === (turno > 0 ? 0 : 7)
      if (!(a & 0x88) && !t[a]) { if (fin) { ad(s, a, 0, 5); if (!soloCap) ad(s, a, 0, 2) } else if (!soloCap) { ad(s, a); if ((s >> 4) === (turno > 0 ? 6 : 1) && !t[a + d]) ad(s, a + d, 0, 0, 1) } }
      for (const x of [d - 1, d + 1]) { const q = s + x; if (q & 0x88) continue; if (t[q] * turno < 0) { if (fin) { ad(s, q, t[q], 5); ad(s, q, t[q], 2) } else ad(s, q, t[q]) } else if (q === paso) ad(s, q, -turno, 0, 2) }
      continue
    }
    const des = p === 3 || p === 4 || p === 5
    for (const d of DIR[p]) { let q = s + d; while (!(q & 0x88)) { if (t[q]) { if (t[q] * turno < 0) ad(s, q, t[q]); break } if (!soloCap) ad(s, q); if (!des) break; q += d } }
    if (p === 6 && !soloCap) { const b = turno > 0 ? 0 : 2; if ((enr >> b) & 1 && !t[s + 1] && !t[s + 2] && !atacada(s, -turno) && !atacada(s + 1, -turno)) ad(s, s + 2, 0, 0, 3); if ((enr >> b) & 2 && !t[s - 1] && !t[s - 2] && !t[s - 3] && !atacada(s, -turno) && !atacada(s - 1, -turno)) ad(s, s - 2, 0, 0, 4) }
  }
  return l
}
const QUITA: Record<number, number> = { 0: 8, 4: 12, 7: 4, 112: 2, 116: 3, 119: 1 }
const hace = (m: Mov) => {
  const p = t[m.de]; t[m.a] = m.pr ? m.pr * turno : p; t[m.de] = 0; paso = -1
  if (m.esp === 1) paso = (m.de + m.a) >> 1; else if (m.esp === 2) t[m.a + 16 * turno] = 0; else if (m.esp === 3) { t[m.a - 1] = t[m.a + 1]; t[m.a + 1] = 0 } else if (m.esp === 4) { t[m.a + 1] = t[m.a - 2]; t[m.a - 2] = 0 }
  if (p === 6 * turno) reyes[turno > 0 ? 0 : 1] = m.a
  enr &= ~((QUITA[m.de] ?? 0) | (QUITA[m.a] ?? 0)); turno = -turno
  return !atacada(reyes[turno > 0 ? 1 : 0], turno)
}
const deshace = (m: Mov) => {
  turno = -turno; t[m.de] = m.pr ? turno : t[m.a]; t[m.a] = m.esp === 2 ? 0 : m.cap; enr = m.enr; paso = m.paso
  if (m.esp === 2) t[m.a + 16 * turno] = m.cap; else if (m.esp === 3) { t[m.a + 1] = t[m.a - 1]; t[m.a - 1] = 0 } else if (m.esp === 4) { t[m.a - 2] = t[m.a + 1]; t[m.a + 1] = 0 }
  if (t[m.de] === 6 * turno) reyes[turno > 0 ? 0 : 1] = m.de
}
const evalua = () => {
  let v = 0, mat = 0; const pf = [new Int8Array(8), new Int8Array(8)]; let alf = [0, 0]
  for (let s = 0; s < 120; s++) { if (s & 0x88) { s += 7; continue } const p = t[s]; if (!p) continue; const a = Math.abs(p); if (a > 1 && a < 6) mat += VAL[a]; if (a === 1) pf[p > 0 ? 0 : 1][s & 7]++; if (a === 3) alf[p > 0 ? 0 : 1]++ }
  const fin = mat < 2700
  for (let s = 0; s < 120; s++) { if (s & 0x88) { s += 7; continue } const p = t[s]; if (!p) continue; const a = Math.abs(p), i = (s >> 4) * 8 + (s & 7), k = p > 0 ? i : (7 - (s >> 4)) * 8 + (s & 7); let x = VAL[a] + (a === 6 && fin ? REYF[k] : T[a][k]); if (a === 4 && !pf[p > 0 ? 0 : 1][s & 7]) x += 12; if (a === 1) { const c = p > 0 ? 1 : 0, f = s & 7; if (!pf[c][f] && !(f && pf[c][f - 1]) && !(f < 7 && pf[c][f + 1])) x += 12 + (p > 0 ? 7 - (s >> 4) : s >> 4) * (fin ? 14 : 5) } v += p > 0 ? x : -x }
  return (v + (alf[0] > 1 ? 30 : 0) - (alf[1] > 1 ? 30 : 0)) * turno
}
const hist = new Int32Array(128 * 128); let killers: number[] = []
const orden = (l: Mov[], ply: number, pv = 0) => { const p = (m: Mov) => (m.de << 7 | m.a) === pv ? 1e9 : m.cap ? 1e6 + VAL[Math.abs(m.cap)] * 10 - VAL[Math.abs(t[m.de])] / 10 : m.pr ? 9e5 : killers[ply] === (m.de << 7 | m.a) ? 8e5 : hist[m.de << 7 | m.a]; return l.map(m => [p(m), m] as const).sort((a, b) => b[0] - a[0]).map(x => x[1]) }
const calma = (a: number, b: number, d: number): number => { nodos++; const e = evalua(); if (e >= b) return b; if (e > a) a = e; if (d <= 0) return a; for (const m of orden(genera(true), 99)) { if (e + VAL[Math.abs(m.cap)] + (m.pr ? 800 : 0) + 180 < a) continue; if (hace(m)) { const v = -calma(-b, -a, d - 1); deshace(m); if (v >= b) return b; if (v > a) a = v } else deshace(m) } return a }
const busca = (d: number, a: number, b: number, ply: number): number => {
  if ((++nodos & 1023) === 0 && performance.now() > corte) alto = true; if (alto) return 0
  const jq = atacada(reyes[turno > 0 ? 0 : 1], -turno); if (jq) d++
  if (d <= 0) return calma(a, b, 6)
  if (d >= 3 && !jq && ply && Math.abs(b) < 9000) { const op = paso; paso = -1; turno = -turno; const v = -busca(d - 3, -b, -b + 1, ply + 1); turno = -turno; paso = op; if (v >= b) return b }
  let n = 0
  for (const m of orden(genera(false), ply)) {
    if (!hace(m)) { deshace(m); continue } n++
    let v = n > 4 && d >= 3 && !m.cap && !m.pr && !jq ? -busca(d - 2, -a - 1, -a, ply + 1) : a + 1
    if (v > a) v = -busca(d - 1, -b, -a, ply + 1)
    deshace(m); if (alto) return 0
    if (v >= b) { if (!m.cap) { killers[ply] = m.de << 7 | m.a; hist[m.de << 7 | m.a] += d * d } return b } if (v > a) a = v
  }
  return n ? a : jq ? -20000 + ply : 0
}
const cas = (s: number) => 'abcdefgh'[s & 7] + (8 - (s >> 4))
export const piensa = (fen: string, nivel: number, previas: string[] = []) => {
  pon(fen); hist.fill(0); killers = []; alto = false; nodos = 0; corte = performance.now() + [0, 250, 550, 1500][nivel]
  let raiz = genera(false).filter(m => { const ok = hace(m); deshace(m); return ok }); if (!raiz.length) return null
  const ruido = [0, 110, 22, 5][nivel], max = [0, 2, 4, 9][nivel]; let mejor = raiz[0], pts = new Map<Mov, number>()
  if (nivel === 1 && Math.random() < .16) mejor = raiz[Math.floor(Math.random() * raiz.length)]
  else for (let d = 1; d <= max; d++) {
    const loc = new Map<Mov, number>(); let a = -1e5
    for (const m of raiz) { hace(m); const rep = previas.includes(cas(m.de) + cas(m.a)) ? 25 : 0; const v = -busca(d - 1, -1e5, -(a - ruido * 2), 1) - rep; deshace(m); if (alto) break; loc.set(m, v); if (v > a) a = v }
    if (alto && d > 1) { break } pts = loc; raiz = [...raiz].sort((x, y) => (loc.get(y) ?? -1e6) - (loc.get(x) ?? -1e6)); mejor = raiz[0]; if (a > 19000) break
  }
  if (pts.size && ruido) { let b = -1e9; for (const [m, v] of pts) { const x = v + (Math.random() - .5) * 2 * ruido; if (x > b) { b = x; mejor = m } } }
  return { de: cas(mejor.de), a: cas(mejor.a), pr: mejor.pr ? LET[mejor.pr] : undefined, nodos }
}
/** Cuenta posiciones: sirve para comprobar que las reglas están completas. */
export const perft = (fen: string, d: number): number => { pon(fen); const r = (k: number): number => { if (!k) return 1; let n = 0; for (const m of genera(false)) { if (hace(m)) n += r(k - 1) * 1; deshace(m) } return n }; return r(d) }
