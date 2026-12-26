// Escenario giratorio de la Colección: enseña al personaje completo antes de comprarlo o ponérselo.
import * as T from 'three'
import { crearMuneco, type Muneco } from './muneco'
import { loadEnv } from './kit'
import type { Piloto } from '../../shared/catalog'

export interface Probador { el: HTMLCanvasElement, pon(p: Piloto, aspecto?: string, festeja?: boolean): void, quita(): void }
export const crearProbador = async (): Promise<Probador> => {
  const r = new T.WebGLRenderer({ antialias: true, alpha: true }), s = new T.Scene(), c = new T.PerspectiveCamera(27, 1, .1, 60), el = r.domElement; r.setPixelRatio(Math.min(2, devicePixelRatio)); r.toneMapping = T.ACESFilmicToneMapping; r.shadowMap.enabled = true
  const sol = new T.DirectionalLight(0xffe6c4, 3.1), azul = new T.DirectionalLight(0x88b8ff, 2.2); sol.position.set(3, 6, 6); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); azul.position.set(-5, 4, -5); s.add(sol, azul); s.environment = await loadEnv('sunset'); s.environmentIntensity = .85
  const aro = new T.Mesh(new T.TorusGeometry(1.22, .035, 8, 64).rotateX(Math.PI / 2), new T.MeshBasicMaterial()), base = new T.Mesh(new T.CylinderGeometry(1.2, 1.32, .18, 56), new T.MeshStandardMaterial({ color: 0x1c3e47, roughness: .7 })); base.position.y = -.09; base.receiveShadow = true; s.add(base, aro)
  const cache = new Map<string, Promise<Muneco>>(); let m: Muneco | null = null, turno = 0, giro = .35, vel = 0, toca = -1, x0 = 0, ult = performance.now(), quieto = 0, vivo = true
  c.position.set(0, 2.05, 8); c.lookAt(0, 1.28, 0)
  el.setAttribute('aria-label', 'Personaje en 3D, arrastra para girarlo'); el.setAttribute('role', 'img')
  el.addEventListener('pointerdown', e => { toca = e.pointerId; x0 = e.clientX; el.setPointerCapture(e.pointerId) }); el.addEventListener('pointermove', e => { if (e.pointerId !== toca) return; const d = (e.clientX - x0) * .012; giro += d; vel = d * 40; x0 = e.clientX; quieto = 2.5 }); const suelta = () => { toca = -1 }; el.addEventListener('pointerup', suelta); el.addEventListener('pointercancel', suelta)
  let an = 0, al = 0
  r.setAnimationLoop(() => {
    const t = performance.now(), dt = Math.min(.05, (t - ult) / 1000); ult = t; if (!el.isConnected || !m) return
    const w = el.clientWidth, h = el.clientHeight; if (w !== an || h !== al) { an = w; al = h; r.setSize(w, h, false); c.aspect = w / Math.max(1, h); c.updateProjectionMatrix() }
    if (toca < 0) { giro += vel * dt; vel *= Math.exp(-dt * 4); quieto -= dt; if (quieto <= 0) giro += dt * .5 }
    m.pinta({ dt, vx: 0, vz: 0, a: giro, f: 0, lejos: false }); r.render(s, c)
  })
  return { el, pon(p, aspecto, festeja) {
    const k = aspecto ? aspecto : p.id, mio = ++turno; (aro.material as T.MeshBasicMaterial).color.set(p.color)
    let q = cache.get(k); if (!q) { q = crearMuneco(p, () => undefined, false, aspecto, { alta: true }).then(x => { if (x.arma) x.arma.visible = false; return x }); cache.set(k, q); q.catch(() => cache.delete(k)) }
    q.then(x => { if (mio !== turno || !vivo) return; if (m !== x) { if (m) s.remove(m.g); m = x; s.add(x.g) } if (festeja) x.todo('cheer') }).catch(() => {})
  }, quita() { vivo = false; r.setAnimationLoop(null); r.dispose(); r.forceContextLoss(); el.remove() } }
}
