import * as T from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { quality } from './kit'

/** Lienzo 3D común: brillo, resolución que se adapta al equipo y limpieza total al salir. */
export const crearEscena = (el: HTMLElement, o: { fov?: number, brillo?: [number, number, number], exposicion?: number, lejos?: number } = {}) => {
  const q = quality(), r = new T.WebGLRenderer({ antialias: q !== 'baja', powerPreference: 'high-performance' }), s = new T.Scene(), cam = new T.PerspectiveCamera(o.fov ?? 40, 1, .1, o.lejos ?? 600)
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = o.exposicion ?? 1; r.shadowMap.enabled = q !== 'baja'; r.shadowMap.type = T.PCFShadowMap
  const tope = { baja: 1, media: 1.5, alta: 2 }[q]; let pr = Math.min(devicePixelRatio, tope), comp: EffectComposer | null = null, vivo = true, id = 0
  if (q === 'alta' && o.brillo) { comp = new EffectComposer(r, new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 })); comp.addPass(new RenderPass(s, cam)); comp.addPass(new UnrealBloomPass(new T.Vector2(256, 256), ...o.brillo)); comp.addPass(new OutputPass()) }
  el.prepend(r.domElement)
  const mide = () => { const w = Math.max(1, el.clientWidth), h = Math.max(1, el.clientHeight); r.setPixelRatio(pr); r.setSize(w, h); comp?.setPixelRatio(pr); comp?.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix() }
  mide(); const ro = new ResizeObserver(mide); ro.observe(el)
  const dibuja = () => comp ? comp.render() : r.render(s, cam)
  let lentos = 0, n = 0
  return {
    r, s, cam, q, dibuja,
    /** dt en segundos, con tope para que una pestaña dormida no dé saltos. */
    bucle(f: (dt: number, t: number) => void) {
      let a = performance.now(); const t0 = a
      const g = (t: number) => {
        if (!vivo) return; id = requestAnimationFrame(g); const real = (t - a) / 1000, dt = Math.min(.05, Math.max(0, real)); a = t
        if (++n > 40) { lentos = lentos * .96 + (real > .027 ? .04 : 0); if (lentos > .7 && real < .5) { lentos = 0; n = 0; if (pr > .75) { pr = Math.max(.7, pr * .8); mide() } else if (comp) { comp = null } else if (r.shadowMap.autoUpdate) { r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true } } }
        f(dt, (t - t0) / 1000); if (!(window as any).__quieto) dibuja()
      }
      id = requestAnimationFrame(g)
    },
    destruye() {
      vivo = false; cancelAnimationFrame(id); ro.disconnect()
      s.traverse(x => { const m = x as T.Mesh; if (m.isMesh || (m as any).isPoints) { m.geometry?.dispose(); for (const k of [m.material].flat()) k?.dispose() } })
      comp?.dispose(); r.dispose(); r.forceContextLoss(); r.domElement.remove()
    },
  }
}
export type Escena = ReturnType<typeof crearEscena>
