import type { SalaPub } from './red'
/** Contrato de cada juego en pantalla. */
export interface Entorno { el: HTMLElement, yo: string, juega: () => boolean, sala: () => SalaPub, envia: (m: Record<string, any>) => void }
export interface Pantalla { sync(v: any, nuevo: boolean): void, msg(m: any): void, sala?(s: SalaPub): void, destruye(): void }
export type Montar = (e: Entorno) => Pantalla | Promise<Pantalla>
