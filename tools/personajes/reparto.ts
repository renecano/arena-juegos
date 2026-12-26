import type { P } from './base'
import { FAUNA } from './reparto-fauna'
export const REPARTO: Record<string, () => P[]> = { ...FAUNA }
