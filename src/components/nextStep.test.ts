import { describe, expect, it } from 'vitest'
import { levelSteps, nextStep } from './nextStep'
import { isModuleDone } from './useModules'
import { LEVELS, LEVEL_DEFS } from '../curriculum'
import { PRACTICE } from '../curriculum/practice'
import { levelStatuses } from '../exam/rules'
import { TRAINERS } from '../pages/TrainersPage'

const empty = { theory: [], takes: [], apps: [] }

describe('trilha guiada', () => {
  it('todo módulo tem prática e os treinos citados existem', () => {
    for (const l of LEVELS)
      for (const m of l.modules) {
        const p = PRACTICE[m.id]
        expect(p, m.id).toBeTruthy()
        expect(p.tasks.length, m.id).toBeGreaterThan(0)
        for (const t of p.quiz ?? []) expect(TRAINERS.some((x) => x.id === t), `${m.id} ${t}`).toBe(true)
      }
  })
  it('módulo só conclui com questionário e tarefas', () => {
    expect(isModuleDone({ key: '1:1.1', tasks: [true, true] }, '1.1')).toBe(false)
    expect(isModuleDone({ key: '1:1.1', tasks: [true, false], quizPassedAt: 1 }, '1.1')).toBe(false)
    expect(isModuleDone({ key: '1:1.1', tasks: [true, true], quizPassedAt: 1 }, '1.1')).toBe(true)
    expect(isModuleDone({ key: '1:1.3', tasks: [true, true, true] }, '1.3')).toBe(true)
  })
  it('primeiro passo é o diagnóstico, e depois o primeiro módulo', () => {
    const now = Date.now()
    const st = levelStatuses(LEVEL_DEFS, empty as never, now)
    const n = nextStep(LEVELS, st, new Map(), now)
    expect(n?.level.id).toBe(0)
    const l1 = LEVELS[1]
    const steps = levelSteps(l1, st.find((s) => s.levelId === 1)!, new Map(), now)
    const rows = new Map([['1:1.1', { key: '1:1.1', tasks: [true, true], quizPassedAt: 1 }]])
    const s2 = levelSteps(l1, st.find((s) => s.levelId === 1)!, rows, now)
    expect(steps[0].id).toBe('1.1')
    expect(s2.find((s) => s.state === 'current')?.id).toBe('1.2')
  })
})
