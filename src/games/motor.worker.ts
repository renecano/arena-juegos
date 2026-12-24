import { piensa } from './motor'
onmessage = e => postMessage({ id: e.data.id, m: piensa(e.data.fen, e.data.nivel, e.data.previas) })
