import { seeded, shuffle, type Rng } from './rng'
import { RETENTION_PASS, THEORY_PASS } from './rules'
import type { Exam } from './types'
import { level1Blocks } from './generators/level1'
import { level2Blocks } from './generators/level2'
import { level3Blocks } from './generators/level3'
import { level4Blocks } from './generators/level4'
import { level5Blocks } from './generators/level5'
import { level6Blocks } from './generators/level6'

const BUILDERS: Record<number, (rng: Rng) => Exam['blocks']> = {
  1: level1Blocks,
  2: level2Blocks,
  3: level3Blocks,
  4: level4Blocks,
  5: level5Blocks,
  6: level6Blocks,
}

export const levelsWithExams = Object.keys(BUILDERS).map(Number)

export function newSeed(): number {
  const a = new Uint32Array(1)
  crypto.getRandomValues(a)
  return a[0]
}

export function buildTheoryExam(levelId: number, seed = newSeed()): Exam {
  const rng = seeded(seed)
  return { levelId, kind: 'theory', blocks: BUILDERS[levelId](rng), passPct: THEORY_PASS, passRule: 'per-block' }
}

/** Retenção: 10 questões sorteadas de uma prova nova do nível. */
export function buildRetentionExam(levelId: number, seed = newSeed()): Exam {
  const rng = seeded(seed)
  const all = BUILDERS[levelId](rng).flatMap((b) => b.questions)
  const questions = shuffle(rng, all)
    .slice(0, 10)
    .map((q, i) => ({ ...q, block: 'RET', id: `ret-${i}` }))
  return {
    levelId,
    kind: 'retention',
    blocks: [{ id: 'RET', title: 'Retenção', questions }],
    passPct: RETENTION_PASS,
    passRule: 'total',
  }
}
