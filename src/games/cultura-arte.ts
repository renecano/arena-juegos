// Escenario de Sabelotodo: teatro y objetos modelados con tools/render/foro.py y objetos.py.
import type { CatId } from '../../shared/categorias'
import { lienzo, mezcla } from './abismo-arte'
const pide = (n: string) => new Promise<HTMLImageElement>((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = `/arte/${n}.webp` })
const fotos = new Map<string, Promise<HTMLImageElement>>(), foto = (n: string) => { let p = fotos.get(n); if (!p) { p = pide(n); p.catch(() => fotos.delete(n)); fotos.set(n, p) } return p }
/** Los dos juguetes del tema, como imágenes. */
export const objetos = (c: CatId) => [0, 1].map(i => `/arte/objetos/${c}_${i}.webp`)
const pedido = new WeakMap<HTMLCanvasElement, number>()
/** Teatro del color del tema: la tela y la tarima se tiñen, el oro y los focos no. */
export const foro = async (k: HTMLCanvasElement, w: number, h: number, col: string) => {
  const id = (pedido.get(k) ?? 0) + 1; pedido.set(k, id); const n = w > h ? 'foro' : 'foro_alto', [base, oro] = await Promise.all([foto(n), foto(n + '_oro')]).catch(() => []); if (!base || pedido.get(k) !== id) return
  const d = Math.min(2, devicePixelRatio), W = w * d, H = h * d, e = Math.max(W / base.naturalWidth, H / base.naturalHeight), a = base.naturalWidth * e, b = base.naturalHeight * e, x = (W - a) / 2, y = (H - b) * .5; col = mezcla(col, '#2a0a30', .12)
  const c = lienzo(W, H), g = c.getContext('2d')!; g.imageSmoothingQuality = 'high'; g.drawImage(base, x, y, a, b); g.globalCompositeOperation = 'multiply'; g.fillStyle = col; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'
  const luz = g.createRadialGradient(W / 2, H * .4, 0, W / 2, H * .4, Math.max(W, H) * .5); luz.addColorStop(0, mezcla(col, '#ffffff', .55) + '88'); luz.addColorStop(1, col + '00'); g.globalCompositeOperation = 'soft-light'; g.fillStyle = luz; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; g.drawImage(oro, x, y, a, b)
  k.width = W; k.height = H; k.getContext('2d')!.drawImage(c, 0, 0)
}
