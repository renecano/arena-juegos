// Baraja Viva: cartas, barajas y la resolución de cada turno. Es lo mismo en el servidor, en los bots y en las pruebas.
/** Cómo pega cada quien: decide su movimiento en la mesa. */
export type Mov = 'golpe' | 'salto' | 'giro' | 'embiste' | 'lanza' | 'rayo' | 'corta'
export type Efecto = 'congela' | 'espinas' | 'revive' | 'regenera' | 'corazon' | 'primero' | 'doble' | 'vuela' | 'energia' | 'debilita' | 'roba' | 'canon' | 'maldice' | 'arrolla' | 'rebota' | 'escudo' | 'terremoto' | 'relampago' | 'drena' | 'anima' | 'crece' | 'armadura' | 'escudos' | 'resucita' | 'fuego'
export interface Carta { id: string, /** Aspecto o piloto que la representa. */ quien: string, c: number, a: number, v: number, ef: Efecto, n: number, txt: string, mov: Mov, color: string, color2: string }
const k = (quien: string, c: number, a: number, v: number, ef: Efecto, n: number, txt: string, mov: Mov, color: string, color2: string): Carta => ({ id: quien.replace('s_', ''), quien, c, a, v, ef, n, txt, mov, color, color2 })
export const CARTAS: Carta[] = [
  k('s_copito', 1, 1, 2, 'congela', 1, 'Al salir, congela a quien tenga enfrente: ese turno no pega.', 'lanza', '#8fd4ff', '#1d5fae'),
  k('s_nopal', 1, 1, 3, 'espinas', 1, 'Quien le pega se espina: 1 de daño.', 'lanza', '#6fdc5a', '#0f6b3c'),
  k('huesos', 1, 2, 1, 'revive', 1, 'La primera vez que cae, se vuelve a armar con 1 de vida.', 'lanza', '#dfe8f2', '#4a5a86'),
  k('s_centella', 2, 3, 2, 'primero', 0, 'Pega primero. Si tumba al rival, no recibe el golpe.', 'salto', '#4f8dff', '#1b2fb0'),
  k('s_pastora', 2, 2, 4, 'corazon', 3, 'Al salir, tu corazón recupera 3.', 'giro', '#ff7a9a', '#8a2a72'),
  k('s_elote', 2, 2, 4, 'energia', 1, 'Al salir, te da 1 de energía extra para el siguiente turno.', 'lanza', '#ffd23f', '#4f9a34'),
  k('s_ajolote', 2, 2, 4, 'regenera', 2, 'Al final de cada turno recupera 2 de vida.', 'lanza', '#ff9ccb', '#1fa7b0'),
  k('picaro', 2, 2, 2, 'doble', 0, 'Pega dos veces por turno.', 'corta', '#35c46a', '#123f6b'),
  k('encapuchada', 2, 2, 3, 'debilita', 2, 'Al salir, le quita 2 de ataque a quien tenga enfrente.', 'lanza', '#2fd193', '#1b4a3a'),
  k('s_ninja', 3, 3, 2, 'vuela', 0, 'Se escabulle: siempre le pega al corazón rival.', 'corta', '#ff4560', '#241a3a'),
  k('s_zorro', 3, 3, 3, 'roba', 1, 'Al salir, tomas una carta más.', 'corta', '#ff8a3c', '#1f7a66'),
  k('s_pirata', 3, 3, 3, 'canon', 2, 'Al salir, cañonazo de 2 a quien tenga enfrente, o al corazón si no hay nadie.', 'golpe', '#e2513c', '#3a1a2a'),
  k('s_faraon', 3, 2, 4, 'maldice', 3, 'Si cae, su maldición le hace 3 de daño a quien tenga enfrente.', 'rayo', '#f7c23a', '#1f4fa8'),
  k('caballero', 3, 2, 4, 'escudo', 1, 'Sale con un escudo que detiene por completo el primer golpe.', 'golpe', '#7db0ff', '#3a4a8a'),
  k('s_fogon', 3, 3, 3, 'anima', 1, 'Al salir, tus demás personajes ganan 1 de ataque.', 'golpe', '#ff8f3f', '#6a2412'),
  k('s_dino', 4, 5, 3, 'arrolla', 0, 'El daño que le sobra al tumbar a alguien le pega al corazón.', 'embiste', '#8be04a', '#2a6b2f'),
  k('vikingo', 4, 3, 5, 'drena', 0, 'Tu corazón recupera la mitad de lo que pega.', 'golpe', '#c79bff', '#2f3f7a'),
  k('s_robot', 4, 2, 6, 'crece', 1, 'Al final de cada turno gana 1 de ataque.', 'golpe', '#ff9a3a', '#2f6f8a'),
  k('s_buzo', 4, 3, 5, 'armadura', 1, 'Su traje de cobre le quita 1 a cada golpe que recibe.', 'embiste', '#e8a850', '#0f5a7a'),
  k('s_faro', 4, 3, 4, 'escudos', 1, 'Al salir, les pone escudo a tus demás personajes.', 'giro', '#ffd76a', '#28346b'),
  k('s_astro', 4, 3, 5, 'vuela', 0, 'Pasa flotando: siempre le pega al corazón rival.', 'salto', '#7fd8ff', '#33307a'),
  k('maga', 5, 4, 4, 'rebota', 0, 'Al salir, un portal regresa a la mano a quien tenga enfrente.', 'rayo', '#b06cff', '#3a1a8a'),
  k('barbaro', 5, 5, 5, 'terremoto', 2, 'Al salir, 2 de daño a todos los personajes rivales.', 'salto', '#ff8a4a', '#7a2f1a'),
  k('nigromante', 5, 4, 4, 'relampago', 4, 'Al salir, un rayo de 4 cae sobre el rival con más ataque.', 'rayo', '#48f0dc', '#1f3560'),
  k('s_catrina', 5, 5, 5, 'resucita', 4, 'Al salir, trae de vuelta al último de los tuyos que cayó, con hasta 4 de vida.', 'giro', '#ff9a2a', '#a01f7a'),
  k('s_samurai', 6, 6, 6, 'primero', 0, 'Pega primero. Si tumba al rival, no recibe el golpe.', 'corta', '#ff4a4a', '#6a0f22'),
  k('s_alebrije', 6, 6, 7, 'anima', 2, 'Al salir, tus demás personajes ganan 2 de ataque.', 'giro', '#ff5ab4', '#14b8a8'),
  k('s_dragon', 6, 5, 6, 'fuego', 3, 'Al salir, escupe fuego: 3 de daño a todos los personajes rivales.', 'rayo', '#ff6a2a', '#2a1024'),
]
export const CARTA = new Map(CARTAS.map(x => [x.id, x]))
export interface Baraja { id: string, nombre: string, desc: string, color: string, cartas: string[] }
export const BARAJAS: Baraja[] = [
  { id: 'mercado', nombre: 'Día de mercado', desc: 'Aguanta, se cura y suma energía para soltar a los grandes.', color: '#ffb52e', cartas: ['nopal', 'pastora', 'elote', 'ajolote', 'centella', 'fogon', 'zorro', 'robot', 'buzo', 'catrina', 'barbaro', 'alebrije'] },
  { id: 'fieras', nombre: 'Pura fiera', desc: 'Pega fuerte y rápido. Lo que sobra va directo al corazón.', color: '#7ed957', cartas: ['huesos', 'nopal', 'centella', 'ajolote', 'picaro', 'zorro', 'pirata', 'fogon', 'dino', 'vikingo', 'barbaro', 'dragon'] },
  { id: 'sombras', nombre: 'Media noche', desc: 'Trucos, portales y golpes que nadie puede tapar.', color: '#a05cff', cartas: ['copito', 'huesos', 'encapuchada', 'picaro', 'ninja', 'faraon', 'zorro', 'astro', 'maga', 'nigromante', 'catrina', 'dragon'] },
  { id: 'acero', nombre: 'Puro acero', desc: 'Escudos y armaduras. Cuesta tumbarla y termina muy fuerte.', color: '#5aa8ff', cartas: ['copito', 'nopal', 'centella', 'encapuchada', 'caballero', 'pirata', 'faraon', 'faro', 'buzo', 'robot', 'nigromante', 'samurai'] },
]
/** La baraja que arma cada quien: doce personajes distintos de los que ya tiene. */
export const PROPIA = 'propia', EN_BARAJA = 12, PRECIO_CARTA: Record<number, number> = { 4: 200, 5: 350, 6: 500 }
/** Las de costo 1 a 3 son de todos; las demás se ganan venciendo o se compran con monedas. */
export const tieneCarta = (mias: string[] | undefined, id: string) => { const c = CARTA.get(id); return !!c && (c.c <= 3 || !!mias?.includes(id)) }
export const barajaValida = (mias: string[] | undefined, l: unknown): l is string[] => Array.isArray(l) && l.length === EN_BARAJA && new Set(l).size === EN_BARAJA && l.every(id => typeof id === 'string' && tieneCarta(mias, id))
/** La carta que te llevas al ganar un duelo: una que te falte, de las más baratas que queden. */
export const cartaPremio = (mias: string[] | undefined) => { const f = CARTAS.filter(c => !tieneCarta(mias, c.id)), m = Math.min(...f.map(c => c.c)), l = f.filter(c => c.c === m); return l[Math.floor(Math.random() * l.length)]?.id ?? '' }
export const VIDA = 20, TURNOS = 12, MANO = 7, CARRILES = 3
export const energia = (turno: number, extra = 0) => Math.min(6, turno) + extra

/** Personaje en la mesa. */
export interface Fig { u: number, id: string, a: number, v: number, m: number, esc: boolean, hie: boolean, rev: boolean }
export interface Lado { cor: number, ext: number, mesa: (Fig | null)[], cae: string[], roba: number, vuelve: string[], baj: number, pod: number, dan: number }
export interface Jugada { u: number, id: string, l: number }
/** Todo lo que cambia de golpe en un suceso. `v`, `a` y `cor` son los valores que quedan. */
export interface Golpes { imp?: { p: number, l: number, n: number, v: number, esc?: boolean }[], cor?: { p: number, n: number, v: number }[], cura?: { p: number, l: number, n: number, v: number }[], sube?: { p: number, l: number, n: number, a: number }[], esc?: [number, number][], hie?: [number, number][] }
export type Ev = Golpes & (
  | { k: 'sale', p: number, l: number, f: Fig, tapa?: boolean, trae?: boolean }
  | { k: 'poder', p: number, l: number, ef: Efecto }
  | { k: 'ataque', l: number, g: { p: number, a: 'frente' | 'cor' }[] }
  | { k: 'cae', p: number, l: number } | { k: 'arma', p: number, l: number, v: number } | { k: 'fin' })
export const nuevoLado = (): Lado => ({ cor: VIDA, ext: 0, mesa: [null, null, null], cae: [], roba: 0, vuelve: [], baj: 0, pod: 0, dan: 0 })
export const nuevaFig = (u: number, id: string): Fig => { const c = CARTA.get(id)!; return { u, id, a: c.a, v: c.v, m: c.v, esc: c.ef === 'escudo', hie: false, rev: c.ef === 'revive' } }
/** Cuánto dura cada suceso en pantalla, en milisegundos. El servidor espera lo mismo que tarda la animación. */
export const dura = (e: Ev) => e.k === 'sale' ? (CARTA.get(e.f.id)!.c >= 5 ? 2500 : 1650) : e.k === 'poder' ? (['fuego', 'terremoto', 'relampago'].includes(e.ef) ? 1500 : 1000) : e.k === 'ataque' ? 1200 : e.k === 'cae' ? 650 : e.k === 'arma' ? 850 : 500

/** Resuelve un turno completo y cambia los dos lados. `pri` es quien saca primero a sus personajes. */
export const resuelve = (L: [Lado, Lado], jug: [Jugada[], Jugada[]], pri: number): Ev[] => {
  const ev: Ev[] = [], fig = (p: number, l: number) => L[p].mesa[l]
  const dana = (g: Golpes, p: number, l: number, n: number, de = 1 - p) => { const f = fig(p, l); if (!f || n <= 0) return 0; if (f.esc) { f.esc = false; (g.imp ??= []).push({ p, l, n: 0, v: f.v, esc: true }); return 0 } if (CARTA.get(f.id)!.ef === 'armadura') n = Math.max(0, n - 1); const antes = f.v; f.v -= n; (g.imp ??= []).push({ p, l, n, v: Math.max(0, f.v) }); if (antes > 0 && f.v <= 0 && !f.rev) L[de].baj++; return Math.max(0, -f.v) }
  const hiere = (g: Golpes, p: number, n: number) => { if (n <= 0) return; L[p].cor -= n; L[1 - p].dan += n; (g.cor ??= []).push({ p, n, v: Math.max(0, L[p].cor) }) }
  const alivia = (g: Golpes, p: number, n: number) => { const x = Math.min(n, VIDA - L[p].cor); if (x <= 0 || L[p].cor <= 0) return; L[p].cor += x; (g.cor ??= []).push({ p, n: -x, v: L[p].cor }) }
  const caidos = () => {
    for (let otra = true; otra;) { otra = false
      for (let l = 0; l < CARRILES; l++) for (const p of [pri, 1 - pri]) { const f = fig(p, l); if (!f || f.v > 0) continue; otra = true
        if (f.rev) { f.rev = false; f.v = 1; ev.push({ k: 'arma', p, l, v: 1 }); continue }
        L[p].mesa[l] = null; L[p].cae.push(f.id); ev.push({ k: 'cae', p, l }); const r = fig(1 - p, l)
        if (CARTA.get(f.id)!.ef === 'maldice' && r && r.v > 0) { const g: Golpes = {}; dana(g, 1 - p, l, 3); L[p].pod++; ev.push({ k: 'poder', p, l, ef: 'maldice', ...g }) } } }
  }
  const entra = (p: number, l: number, f: Fig) => {
    const c = CARTA.get(f.id)!, g: Golpes = {}, q = 1 - p, r = fig(q, l), mios = [0, 1, 2].filter(i => i !== l && fig(p, i)), suyos = [0, 1, 2].filter(i => fig(q, i)); let hizo = true, tras: (() => void) | null = null
    switch (c.ef) {
      case 'congela': if (r) { r.hie = true; g.hie = [[q, l]] } else hizo = false; break
      case 'corazon': alivia(g, p, c.n); hizo = !!g.cor; break
      case 'energia': L[p].ext += c.n; break
      case 'roba': L[p].roba += c.n; break
      case 'debilita': if (r && r.a > 0) { const n = Math.min(r.a, c.n); r.a -= n; g.sube = [{ p: q, l, n: -n, a: r.a }] } else hizo = false; break
      case 'canon': if (r) dana(g, q, l, c.n); else hiere(g, q, c.n); break
      case 'escudo': g.esc = [[p, l]]; break
      case 'anima': g.sube = mios.map(i => { const m = fig(p, i)!; m.a += c.n; return { p, l: i, n: c.n, a: m.a } }); hizo = mios.length > 0; break
      case 'escudos': g.esc = mios.map(i => { fig(p, i)!.esc = true; return [p, i] }); hizo = mios.length > 0; break
      case 'rebota': if (r) { L[q].mesa[l] = null; L[q].vuelve.push(r.id) } else hizo = false; break
      case 'fuego': case 'terremoto': for (const i of suyos) dana(g, q, i, c.n); hizo = suyos.length > 0; break
      case 'relampago': { const i = suyos.sort((x, y) => fig(q, y)!.a - fig(q, x)!.a)[0]; if (i === undefined) hizo = false; else dana(g, q, i, c.n); break }
      case 'resucita': { const i = [0, 1, 2].find(x => !fig(p, x)), id = L[p].cae[L[p].cae.length - 1]; if (i === undefined || !id) { hizo = false; break } L[p].cae.pop(); const x = nuevaFig(1e6 + ev.length * 10 + f.u * 1000, id); x.v = Math.min(x.v, c.n); tras = () => { L[p].mesa[i] = x; ev.push({ k: 'sale', p, l: i, f: { ...x }, trae: true }) }; break }
      default: hizo = false
    }
    if (hizo) { L[p].pod++; ev.push({ k: 'poder', p, l, ef: c.ef, ...g }) } tras?.()
  }
  // Primero salen todos los de un lado y luego los del otro
  for (const p of [pri, 1 - pri]) for (const j of [...jug[p]].sort((a, b) => a.l - b.l)) { const tapa = !!fig(p, j.l), f = nuevaFig(j.u, j.id); L[p].mesa[j.l] = f; ev.push({ k: 'sale', p, l: j.l, f: { ...f }, tapa }); entra(p, j.l, f); caidos() }
  // Pelea, carril por carril
  for (let l = 0; l < CARRILES; l++) {
    const ha = (p: number) => { const f = fig(p, l); return f && !f.hie && f.a > 0 && f.v > 0 ? f : null }, ef = (f: Fig) => CARTA.get(f.id)!.ef
    const pega = (quien: number[]) => {
      const at = quien.map(p => ({ p, f: ha(p)! })).filter(x => x.f); if (!at.length) return
      const g: Golpes = {}, gs = at.map(({ p, f }) => ({ p, a: fig(1 - p, l) && ef(f) !== 'vuela' ? 'frente' as const : 'cor' as const })), vuelta: Golpes = {}, bebe: [number, number][] = []
      at.forEach(({ p, f }, i) => { if (gs[i].a === 'frente') { const r = fig(1 - p, l)!, sobra = dana(g, 1 - p, l, f.a); if (ef(f) === 'arrolla') hiere(g, 1 - p, sobra); if (ef(r) === 'espinas') dana(vuelta, p, l, 1, 1 - p) } else hiere(g, 1 - p, f.a); if (ef(f) === 'drena') bebe.push([p, Math.ceil(f.a / 2)]) })
      ev.push({ k: 'ataque', l, g: gs, ...g }); if (vuelta.imp) ev.push({ k: 'poder', p: 1 - vuelta.imp[0].p, l, ef: 'espinas', ...vuelta })
      for (const [p, n] of bebe) { const c: Golpes = {}; alivia(c, p, n); if (c.cor) ev.push({ k: 'poder', p, l, ef: 'drena', ...c }) }
      caidos()
    }
    const rap = [0, 1].filter(p => { const f = ha(p); return f && ef(f) === 'primero' }), us = [fig(0, l)?.u, fig(1, l)?.u]
    if (rap.length === 1) { pega(rap); const o = 1 - rap[0]; if (fig(o, l)?.u === us[o]) pega([o]) } else pega([0, 1])
    pega([0, 1].filter(p => { const f = ha(p); return f && f.u === us[p] && ef(f) === 'doble' }))
    for (const p of [0, 1]) { const f = fig(p, l); if (f) f.hie = false }
  }
  // Final del turno
  for (const p of [pri, 1 - pri]) for (let l = 0; l < CARRILES; l++) { const f = fig(p, l); if (!f) continue; const c = CARTA.get(f.id)!
    if (c.ef === 'regenera' && f.v < f.m) { const n = Math.min(c.n, f.m - f.v); f.v += n; ev.push({ k: 'poder', p, l, ef: c.ef, cura: [{ p, l, n, v: f.v }] }) }
    if (c.ef === 'crece') { f.a += c.n; ev.push({ k: 'poder', p, l, ef: c.ef, sube: [{ p, l, n: c.n, a: f.a }] }) } }
  return ev
}

/** Todas las formas de gastar la energía: qué cartas y en qué carril. */
export const planes = (mano: { u: number, id: string }[], en: number): Jugada[][] => {
  const r: Jugada[][] = [[]], va = (i: number, q: number, lib: number[], l: Jugada[]) => { for (let k = i; k < mano.length; k++) { const c = CARTA.get(mano[k].id)!.c; if (c > q) continue; for (const x of lib) { const n = [...l, { ...mano[k], l: x }]; r.push(n); if (r.length > 700) return; va(k + 1, q - c, lib.filter(y => y !== x), n) } } }
  va(0, en, [0, 1, 2], []); return r
}
const copia = (l: Lado): Lado => ({ ...l, mesa: l.mesa.map(f => f && { ...f }), cae: [...l.cae], vuelve: [...l.vuelve] })
const valor = (l: Lado) => l.mesa.reduce((s, f) => s + (f ? f.a * 1.1 + f.v * .75 + (f.esc ? 1.5 : 0) + 1 : 0), 0)
/** Elige la jugada de un bot probando cada plan contra la mesa que ve. No conoce la mano rival. */
export const piensa = (L: [Lado, Lado], p: number, mano: { u: number, id: string }[], en: number, nivel: number, azar = Math.random): Jugada[] => {
  let mejor: Jugada[] = [], m = -1e9
  for (const plan of planes(mano, en)) {
    const c: [Lado, Lado] = [copia(L[0]), copia(L[1])], j: [Jugada[], Jugada[]] = [[], []]; j[p] = plan; resuelve(c, j, p); const yo = c[p], el = c[1 - p]
    const cor = yo.cor - el.cor; if (yo.cor > 0 && el.cor > 0) resuelve(c, [[], []], p) // un turno más, para ver quién aguanta
    let x = valor(yo) - valor(el) + cor * .45 + (yo.cor - el.cor) * .45 + yo.ext * 1.2 + yo.roba * 1.5 - plan.reduce((s, q) => s + (L[p].mesa[q.l] ? 2 : 0), 0); if (el.cor <= 0) x += 500; if (yo.cor <= 0) x -= 400
    x += (azar() - .5) * [0, 26, 7, 1][nivel]; if (x > m) { m = x; mejor = plan }
  }
  return mejor
}
