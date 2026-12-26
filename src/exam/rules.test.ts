import { describe, expect, it } from 'vitest'
import {
  canTakeTheory,
  DAY,
  grade,
  HOUR,
  levelStatuses,
  type History,
  type LevelDef,
} from './rules'
import type { Exam, Question } from './types'

const q = (id: string, block: string, answer: string): Question => ({
  id,
  block,
  prompt: id,
  timeLimitSec: 10,
  input: { kind: 'text' },
  check: (r) => r.text === answer,
  expected: answer,
})

describe('correção', () => {
  const exam: Exam = {
    levelId: 1,
    kind: 'theory',
    passPct: 0.85,
    passRule: 'per-block',
    blocks: [
      { id: 'A', title: 'A', questions: Array.from({ length: 20 }, (_, i) => q(`a${i}`, 'A', 'x')) },
      { id: 'B', title: 'B', questions: Array.from({ length: 10 }, (_, i) => q(`b${i}`, 'B', 'x')) },
    ],
  }
  const answers = (wrongA: number, wrongB: number) => {
    const r: Record<string, { text: string }> = {}
    for (let i = 0; i < 20; i++) r[`a${i}`] = { text: i < wrongA ? 'no' : 'x' }
    for (let i = 0; i < 10; i++) r[`b${i}`] = { text: i < wrongB ? 'no' : 'x' }
    return r
  }
  it('85% exato em cada bloco aprova', () => {
    expect(grade(exam, answers(3, 1)).passed).toBe(true) // 85% e 90%
  })
  it('média alta não salva um bloco abaixo de 85%', () => {
    const r = grade(exam, answers(0, 2)) // 100% e 80%
    expect(r.total).toBeGreaterThan(0.9)
    expect(r.passed).toBe(false)
  })
  it('sem resposta conta como erro', () => {
    expect(grade(exam, {}).passed).toBe(false)
  })
  it('retenção usa o total', () => {
    const ret: Exam = { ...exam, kind: 'retention', passPct: 0.8, passRule: 'total' }
    expect(grade(ret, answers(0, 2)).passed).toBe(true)
  })
})

const defs: LevelDef[] = [
  { id: 0, practicalItemIds: ['diag'], hasTheory: false, hasApplication: false, hasRetention: false },
  { id: 1, practicalItemIds: ['p1', 'p2'], hasTheory: true, hasApplication: true, hasRetention: true },
  { id: 2, practicalItemIds: ['p1'], hasTheory: true, hasApplication: true, hasRetention: true },
]
const empty = (): History => ({ theory: [], takes: [], apps: [] })
const T0 = new Date('2027-01-04T10:00:00').getTime()

function passLevel1(h: History, at: number) {
  h.takes.push({ levelId: 0, itemId: 'diag', at, passed: true })
  h.theory.push({ levelId: 1, kind: 'theory', at, passed: true, blockScores: {}, total: 1 })
  h.takes.push({ levelId: 1, itemId: 'p1', at, passed: true }, { levelId: 1, itemId: 'p2', at, passed: true })
  h.apps.push({ levelId: 1, at, passed: true })
}

describe('progressão', () => {
  it('começa só com o diagnóstico liberado', () => {
    const s = levelStatuses(defs, empty(), T0)
    expect(s[0].studyUnlocked).toBe(true)
    expect(s[1].studyUnlocked).toBe(false)
  })
  it('diagnóstico aprovado libera o nível 1 sem retenção', () => {
    const h = empty()
    h.takes.push({ levelId: 0, itemId: 'diag', at: T0, passed: true })
    const s = levelStatuses(defs, h, T0)
    expect(s[0].passed).toBe(true)
    expect(s[1].studyUnlocked).toBe(true)
    expect(s[1].examsUnlocked).toBe(true)
  })
  it('nível só passa com teoria, todos os itens práticos e aplicação', () => {
    const h = empty()
    h.takes.push({ levelId: 0, itemId: 'diag', at: T0, passed: true })
    h.theory.push({ levelId: 1, kind: 'theory', at: T0, passed: true, blockScores: {}, total: 1 })
    h.takes.push({ levelId: 1, itemId: 'p1', at: T0, passed: true })
    h.apps.push({ levelId: 1, at: T0, passed: true })
    expect(levelStatuses(defs, h, T0)[1].passed).toBe(false)
    h.takes.push({ levelId: 1, itemId: 'p2', at: T0 + HOUR, passed: true })
    const s = levelStatuses(defs, h, T0 + HOUR)[1]
    expect(s.passed).toBe(true)
    expect(s.passedAt).toBe(T0 + HOUR)
  })
  it('72 horas de espera depois de reprovar na teórica', () => {
    const h = empty()
    h.takes.push({ levelId: 0, itemId: 'diag', at: T0, passed: true })
    h.theory.push({ levelId: 1, kind: 'theory', at: T0, passed: false, blockScores: {}, total: 0.5 })
    const at71 = levelStatuses(defs, h, T0 + 71 * HOUR)[1]
    expect(canTakeTheory(at71, T0 + 71 * HOUR).ok).toBe(false)
    const at72 = levelStatuses(defs, h, T0 + 72 * HOUR)[1]
    expect(canTakeTheory(at72, T0 + 72 * HOUR).ok).toBe(true)
  })
  it('no máximo 3 tomadas por dia em cada item prático', () => {
    const h = empty()
    for (let i = 0; i < 3; i++) h.takes.push({ levelId: 1, itemId: 'p1', at: T0 + i * HOUR, passed: false })
    expect(levelStatuses(defs, h, T0 + 4 * HOUR)[1].itemTakesLeft.p1).toBe(0)
    expect(levelStatuses(defs, h, T0 + DAY)[1].itemTakesLeft.p1).toBe(3)
  })
  it('provas do nível 2 esperam a retenção do nível 1', () => {
    const h = empty()
    passLevel1(h, T0)
    let s = levelStatuses(defs, h, T0 + DAY)
    expect(s[2].studyUnlocked).toBe(true)
    expect(s[2].examsUnlocked).toBe(false)
    expect(s[1].retention).toBe('waiting')
    s = levelStatuses(defs, h, T0 + 14 * DAY)
    expect(s[1].retention).toBe('due')
    h.theory.push({ levelId: 1, kind: 'retention', at: T0 + 14 * DAY, passed: true, blockScores: {}, total: 0.9 })
    s = levelStatuses(defs, h, T0 + 14 * DAY)
    expect(s[2].examsUnlocked).toBe(true)
  })
  it('reprovar na retenção exige refazer a teórica', () => {
    const h = empty()
    passLevel1(h, T0)
    h.theory.push({ levelId: 1, kind: 'retention', at: T0 + 15 * DAY, passed: false, blockScores: {}, total: 0.6 })
    let s = levelStatuses(defs, h, T0 + 15 * DAY)
    expect(s[1].retention).toBe('review')
    expect(s[2].examsUnlocked).toBe(false)
    expect(canTakeTheory(s[1], T0 + 15 * DAY).ok).toBe(true)
    h.theory.push({ levelId: 1, kind: 'theory', at: T0 + 16 * DAY, passed: true, blockScores: {}, total: 0.9 })
    s = levelStatuses(defs, h, T0 + 16 * DAY)
    expect(s[1].retention).toBe('passed')
    expect(s[2].examsUnlocked).toBe(true)
  })
})
