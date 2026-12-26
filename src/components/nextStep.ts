import type { ModuleRow } from '../db'
import type { Level } from '../curriculum/types'
import type { LevelStatus } from '../exam/rules'
import { isModuleDone, moduleKey } from './useModules'

export interface Step {
  id: string
  label: string
  detail?: string
  to?: string
  state: 'done' | 'current' | 'todo' | 'locked'
}

/** A sequência recomendada de um nível, com o estado de cada passo. */
export function levelSteps(level: Level, s: LevelStatus, rows: Map<string, ModuleRow>, now: number): Step[] {
  type Raw = Omit<Step, 'state'> & { done: boolean; locked?: boolean }
  const steps: Raw[] = []
  const base = `/nivel/${level.id}`
  for (const m of level.modules)
    steps.push({ id: m.id, label: `Módulo ${m.id}: ${m.title}`, to: `${base}/modulo/${m.id}`, done: isModuleDone(rows.get(moduleKey(level.id, m.id)), m.id) })
  const examLock = !s.examsUnlocked
  if (level.hasTheory) {
    const cooldown = s.theoryAvailableAt && s.theoryAvailableAt > now
    steps.push({
      id: 'teorica',
      label: 'Prova teórica',
      detail: cooldown ? 'Aguardando o prazo para nova tentativa' : undefined,
      to: `${base}/teorica`,
      done: s.theoryPassed && s.retention !== 'review',
      locked: examLock || !!cooldown,
    })
  }
  for (const p of level.practical)
    steps.push({ id: p.id, label: `Prática: ${p.title}`, to: `${base}/pratica/${p.id}`, done: !!s.itemPassed[p.id], locked: examLock })
  if (level.application)
    steps.push({ id: 'aplicacao', label: `Aplicação: ${level.application.title}`, to: `${base}/aplicacao`, done: s.appPassed, locked: examLock })

  let currentSet = false
  return steps.map((st) => {
    const { done, locked, ...rest } = st
    let state: Step['state'] = done ? 'done' : locked ? 'locked' : 'todo'
    if (state === 'todo' && !currentSet) {
      state = 'current'
      currentSet = true
    }
    return { ...rest, state }
  })
}

/** O próximo passo em toda a trilha, para o botão "Continuar". */
export function nextStep(levels: Level[], statuses: LevelStatus[], rows: Map<string, ModuleRow>, now: number): { level: Level; step: Step } | null {
  for (const level of levels) {
    const s = statuses.find((x) => x.levelId === level.id)!
    if (!s.studyUnlocked) return null
    if (s.passed && s.retention === 'due') return { level, step: { id: 'retencao', label: 'Prova de retenção', to: `/nivel/${level.id}/retencao`, state: 'current' } }
    if (s.passed && s.retention !== 'review') continue
    const cur = levelSteps(level, s, rows, now).find((x) => x.state === 'current')
    if (cur) return { level, step: cur }
  }
  return null
}
