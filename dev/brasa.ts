// Partidas de puros bots de Última Brasa, a reloj acelerado: npx esbuild dev/brasa.ts --bundle --platform=node --format=esm | node --input-type=module
import { brasa } from '../server/games/brasa'
import { PILOTOS } from '../shared/catalog'
import { acomoda, choca, crearValle, momento } from '../shared/brasa'
const V = crearValle(); console.log('mapa', V.cosas.length, 'cosas', V.nodos.length, 'materiales'); for (const p of [...V.alijos, ...V.nodos, ...V.salidas]) if (choca(p.x, p.z, .1)) console.log('✗ encimado', p)
for (const nivel of [1, 2, 3]) for (let n = 0; n < 4; n++) {
  let now = 1e12, fin: any = null; const cu: Record<string, number> = {}, w: Record<string, number> = {}, real = Date.now; Date.now = () => now
  const jug = Array.from({ length: 12 }, (_, i) => ({ pid: 'b' + i, nombre: 'B' + i, bot: nivel, eq: { piloto: PILOTOS[i % 8].id } })) as any, s = brasa.crear(jug, {}, now), caen: string[] = [], t0 = now
  // El primero cuenta como persona para que la partida no se corte
  s.j[0].bot = 0; const c: any = { s, jug, op: {}, todos: (m: any) => { cu[m.k] = (cu[m.k] ?? 0) + 1; if (m.k === 'x') { w[m.w] = (w[m.w] ?? 0) + 1; const q = momento(now - s.t0); caen.push(`${q.j + 1}${q.final ? 'f' : q.noche ? 'n' : 'd'}`) } }, a() {}, suma() {}, fin: (p: any) => fin = p }
  s.j[0].bot = nivel; s.j[1].b!.pensar = 0; const g = Object.defineProperty(s.j[0], 'bot', { get: () => corre ? nivel : 0 }); let corre = true; void g
  while (!fin && now - t0 < 400e3) { now += 50; corre = true; brasa.tick!(c, now) ; if (s.fin && s.j.filter(x => x.vivo).length > 1) s.fin = 0 }
  Date.now = real; for (const j of s.j) { const p = acomoda({ x: j.x, z: j.z }); if (Math.hypot(p.x - j.x, p.z - j.z) > .3) console.log('✗ atorado', j.x, j.z) }
  console.log(`nivel ${nivel}: ${Math.round((now - t0) / 1000)} s`, fin ? '✓' : '✗ NO TERMINA', 'caen', caen.join(' '), JSON.stringify(w), 'fab', cu.fab, 'fog', cu.fog, 'far', cu.far, 'nod', cu.nod, 'talas', cu.ar, 'tiz', cu.tx ?? 0, 'tra', cu['tra-'] ?? 0)
}
