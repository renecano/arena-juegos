import type { P } from './base'
import { CRIATURAS } from './reparto-criaturas'
import { FAUNA } from './reparto-fauna'
import { GENTE } from './reparto-gente'
import { REPARTO_PILOTOS } from './reparto-pilotos'
export const REPARTO: Record<string, () => P[]> = { ...FAUNA, ...GENTE, ...CRIATURAS, ...REPARTO_PILOTOS }
