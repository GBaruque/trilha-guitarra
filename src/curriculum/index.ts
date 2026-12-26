import type { LevelDef } from '../exam/rules'
import { level0 } from './level0'
import { level1 } from './level1'
import { level2 } from './level2'
import type { Level } from './types'

export const LEVELS: Level[] = [level0, level1, level2]

/** Níveis 3 a 6 ainda não estão no app: aparecem como "em breve". */
export const UPCOMING = [
  { id: 3, title: 'Intervalos, escala maior, acordes e campo harmônico' },
  { id: 4, title: 'Harmonia aplicada e composição de músicas' },
  { id: 5, title: 'Modos, arpejos e improvisação melódica' },
  { id: 6, title: 'Avançado' },
]

export const LEVEL_DEFS: LevelDef[] = LEVELS.map((l) => ({
  id: l.id,
  practicalItemIds: l.practical.map((p) => p.id),
  hasTheory: l.hasTheory,
  hasApplication: !!l.application,
  hasRetention: l.hasTheory,
}))

export const getLevel = (id: number) => LEVELS.find((l) => l.id === id)
