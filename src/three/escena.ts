import * as T from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { FXAAPass } from 'three/addons/postprocessing/FXAAPass.js'
import { quality } from './kit'
import { PaseDibujo, type Trazo } from './dibujo'
import { alivios } from '../salud'
import { eligeDetalle, olvidaDetalle } from './parcelas'

/** Lienzo 3D común. Si el equipo se queda corto suelta primero los efectos y al final la resolución, que nunca baja de un pixel por pixel de pantalla: así la imagen no se ve pixeleada.
 *  `calma` es para juegos por turnos: antes de perder calidad dibuja a 30 cuadros, y si sobra equipo dibuja más grande que la pantalla para afinar los bordes. */
export const crearEscena = (el: HTMLElement, o: { fov?: number, brillo?: [number, number, number], exposicion?: number, lejos?: number, calma?: boolean, trazo?: Partial<Trazo> } = {}) => {
  const q = quality(), r = new T.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' }), s = new T.Scene(), cam = new T.PerspectiveCamera(o.fov ?? 40, 1, .1, o.lejos ?? 600)
  r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = o.exposicion ?? 1; r.shadowMap.enabled = q !== 'baja'; r.shadowMap.type = T.PCFShadowMap
  const tope = { baja: 1, media: 1.5, alta: 2 }[q], piso = Math.min(1, devicePixelRatio), base = Math.min(devicePixelRatio, tope), dib = q === 'baja' ? null : new PaseDibujo(s, cam, 4, o.trazo); let pr = base, vivo = true, id = 0, par = 0
  // En alta: brillo y suavizado final. En media (celulares) la escena ya sale suavizada del pase de dibujo y va directo a la pantalla: tres pasadas menos y el borde queda más nítido
  const comp = dib && q === 'alta' ? new EffectComposer(r, new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false })) : null, brillo = q === 'alta' && o.brillo ? new UnrealBloomPass(new T.Vector2(256, 256), ...o.brillo) : null
  if (comp) for (const p of [dib, brillo, new OutputPass(), new FXAAPass()]) if (p) comp.addPass(p)
  el.prepend(r.domElement)
  const mide = () => { par = 0; const w = Math.max(1, el.clientWidth), h = Math.max(1, el.clientHeight); r.setPixelRatio(pr); r.setSize(w, h); comp?.setPixelRatio(pr); comp?.setSize(w, h); if (!comp) dib?.setSize(Math.floor(w * pr), Math.floor(h * pr)); cam.aspect = w / h; cam.updateProjectionMatrix() }
  alivios.pr = pr; mide(); const ro = new ResizeObserver(mide); ro.observe(el)
  // Las sombras son otra vuelta completa a la escena. En celulares se rehacen un cuadro sí y uno no: siguen vivas y no se nota
  let cadaSombra = q === 'alta' ? 1 : 2, turnoS = 0; r.shadowMap.autoUpdate = false
  const dibuja = () => { if (turnoS++ % cadaSombra === 0) r.shadowMap.needsUpdate = true; eligeDetalle(s, cam); if (comp) comp.render(); else if (dib) dib.render(r, null); else r.render(s, cam) }
  // Lo más nítido que se intenta si sobra equipo: en celulares con pantalla fina, 2 pixeles por punto
  const prFino = q === 'media' ? Math.min(2, devicePixelRatio) : 1.5
  let lentos = 0, n = 0, medio = false, fino = o.calma && q === 'alta' && base < 1.5 || prFino > base && q === 'media' ? 0 : 2
  /** Un paso menos de carga. Devuelve falso cuando ya no queda nada que soltar. */
  const alivia = () => {
    if (fino === 1) { fino = 2; pr = base; mide() } else if ((fino = 2) && o.calma && !medio) medio = true
    else if (brillo?.enabled) brillo.enabled = false
    else if (dib?.sombra) dib.sombra = false
    else if (pr > Math.max(piso, 1.25)) { pr = Math.max(piso, pr * .8); mide() }
    else if (r.shadowMap.enabled && cadaSombra < 4) cadaSombra = 4
    else if (pr > piso) { pr = piso; mide() }
    else return false
    return true
  }
  const E = {
    r, s, cam, q, dibuja, get nitidez() { return { pr, medio, brillo: brillo?.enabled, sombra: dib?.sombra } }, set nitidez(x: any) { if (x.pr) { pr = x.pr; mide() } n = -1e9 },
    /** dt en segundos, con tope para que una pestaña dormida no dé saltos. */
    bucle(f: (dt: number, t: number) => void) {
      let a = performance.now(); const t0 = a
      const g = (t: number) => {
        if (!vivo) return; id = requestAnimationFrame(g); const real = (t - a) / 1000, dt = Math.min(.1, Math.max(0, real)); a = t
        if (++n > 90 && real < .5) {
          lentos = lentos * .96 + (real > .027 ? .04 : 0); if (lentos > .7) { lentos = 0; if (alivia()) { n = 0; alivios.pasos++ } else n = -1e9; alivios.pr = pr }
          else if (!fino && n > 240 && lentos < .05) { fino = 1; n = 0; pr = alivios.pr = prFino; mide() }
        }
        f(dt, (t - t0) / 1000); if (!(window as any).__quieto && !(medio && par++ & 1)) dibuja()
      }
      id = requestAnimationFrame(g)
    },
    destruye() {
      vivo = false; cancelAnimationFrame(id); ro.disconnect(); olvidaDetalle(s)
      s.traverse(x => { const m = x as T.Mesh; if (m.isMesh || (m as any).isPoints) { m.geometry?.dispose(); for (const k of [m.material].flat()) k?.dispose() } })
      comp?.dispose(); dib?.dispose(); r.dispose(); r.forceContextLoss(); r.domElement.remove()
    },
  }
  if (import.meta.env.DEV) (window as any).__esc = E
  return E
}
export type Escena = ReturnType<typeof crearEscena>
