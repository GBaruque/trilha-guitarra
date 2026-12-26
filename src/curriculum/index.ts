import type { LevelDef } from '../exam/rules'
import { level0 } from './level0'
import { level1 } from './level1'
import { level2 } from './level2'
import { level3 } from './level3'
import { level4 } from './level4'
import { level5 } from './level5'
import { level6 } from './level6'
import type { Level } from './types'

export const LEVELS: Level[] = [level0, level1, level2, level3, level4, level5, level6]

/** Níveis planejados que ainda não estão no app (aparecem como "em breve"). */
export const UPCOMING: { id: number; title: string }[] = []

export const LEVEL_DEFS: LevelDef[] = LEVELS.map((l) => ({
  id: l.id,
  practicalItemIds: l.practical.map((p) => p.id),
  hasTheory: l.hasTheory,
  hasApplication: !!l.application,
  hasRetention: l.hasTheory,
}))

export const getLevel = (id: number) => LEVELS.find((l) => l.id === id)
