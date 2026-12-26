// Regras de aprovação da trilha. Funções puras: recebem o histórico e "agora".
import type { Exam, ExamResult, Response } from './types'

export const HOUR = 3600_000
export const DAY = 24 * HOUR
export const THEORY_COOLDOWN_MS = 72 * HOUR
export const RETENTION_DELAY_MS = 14 * DAY
export const MAX_TAKES_PER_DAY = 3
export const THEORY_PASS = 0.85
export const RETENTION_PASS = 0.8

export interface TheoryAttempt {
  levelId: number
  kind: 'theory' | 'retention'
  at: number
  passed: boolean
  blockScores: Record<string, number>
  total: number
}

export interface PracticalTake {
  levelId: number
  itemId: string
  at: number
  passed: boolean
}

export interface AppSubmission {
  levelId: number
  at: number
  passed: boolean
}

export interface History {
  theory: TheoryAttempt[]
  takes: PracticalTake[]
  apps: AppSubmission[]
}

export interface LevelDef {
  id: number
  practicalItemIds: string[]
  hasTheory: boolean
  hasApplication: boolean
  hasRetention: boolean
}

export function grade(exam: Exam, answers: Record<string, Response | undefined>): ExamResult {
  const blockScores: Record<string, number> = {}
  let right = 0
  let count = 0
  for (const b of exam.blocks) {
    let ok = 0
    for (const q of b.questions) {
      const r = answers[q.id]
      let correct = false
      try {
        correct = !!r && q.check(r)
      } catch {
        correct = false
      }
      if (correct) ok++
    }
    blockScores[b.id] = b.questions.length ? ok / b.questions.length : 1
    right += ok
    count += b.questions.length
  }
  const total = count ? right / count : 1
  const passed =
    exam.passRule === 'per-block'
      ? Object.values(blockScores).every((s) => s >= exam.passPct - 1e-9)
      : total >= exam.passPct - 1e-9
  return { blockScores, total, passed }
}

const sameLocalDay = (a: number, b: number) => new Date(a).toDateString() === new Date(b).toDateString()

export function takesToday(takes: { at: number }[], now: number): number {
  return takes.filter((t) => sameLocalDay(t.at, now)).length
}

const firstPassAt = (xs: { at: number; passed: boolean }[]) => {
  const p = xs.filter((x) => x.passed).map((x) => x.at)
  return p.length ? Math.min(...p) : undefined
}

export type RetentionState = 'not-applicable' | 'waiting' | 'due' | 'passed' | 'review'

export interface LevelStatus {
  levelId: number
  studyUnlocked: boolean
  examsUnlocked: boolean
  /** motivo, quando as provas estão bloqueadas */
  examsLockedReason?: string
  theoryPassed: boolean
  theoryAvailableAt?: number
  itemPassed: Record<string, boolean>
  itemTakesLeft: Record<string, number>
  appPassed: boolean
  appTakesLeft: number
  passed: boolean
  passedAt?: number
  retention: RetentionState
  retentionDueAt?: number
}

function retentionState(def: LevelDef, h: History, passedAt: number | undefined, now: number) {
  if (!def.hasRetention) return { state: 'not-applicable' as RetentionState }
  if (passedAt === undefined) return { state: 'waiting' as RetentionState }
  const dueAt = passedAt + RETENTION_DELAY_MS
  const rets = h.theory.filter((a) => a.levelId === def.id && a.kind === 'retention').sort((a, b) => a.at - b.at)
  const last = rets.at(-1)
  if (!last) return { state: (now >= dueAt ? 'due' : 'waiting') as RetentionState, dueAt }
  if (last.passed) return { state: 'passed' as RetentionState, dueAt }
  const recovered = h.theory.some((a) => a.levelId === def.id && a.kind === 'theory' && a.passed && a.at > last.at)
  return { state: (recovered ? 'passed' : 'review') as RetentionState, dueAt }
}

export function levelStatuses(defs: LevelDef[], h: History, now: number): LevelStatus[] {
  const out: LevelStatus[] = []
  for (const def of defs) {
    const prev = out.at(-1)
    const studyUnlocked = !prev || prev.passed
    let examsUnlocked = studyUnlocked
    let examsLockedReason: string | undefined
    if (!studyUnlocked) examsLockedReason = 'Passe no nível anterior primeiro.'
    else if (prev && prev.retention !== 'passed' && prev.retention !== 'not-applicable') {
      examsUnlocked = false
      examsLockedReason =
        prev.retention === 'review'
          ? `Você reprovou na retenção do nível ${prev.levelId}. Refaça a prova teórica dele antes.`
          : `Faça a prova de retenção do nível ${prev.levelId} antes (liberada 14 dias depois da aprovação).`
    }

    const theory = h.theory.filter((a) => a.levelId === def.id && a.kind === 'theory').sort((a, b) => a.at - b.at)
    const theoryPassAt = def.hasTheory ? firstPassAt(theory) : now
    const lastTheory = theory.at(-1)
    const theoryAvailableAt =
      lastTheory && !lastTheory.passed ? lastTheory.at + THEORY_COOLDOWN_MS : undefined

    const itemPassed: Record<string, boolean> = {}
    const itemTakesLeft: Record<string, number> = {}
    const itemPassAts: (number | undefined)[] = []
    for (const id of def.practicalItemIds) {
      const takes = h.takes.filter((t) => t.levelId === def.id && t.itemId === id)
      const p = firstPassAt(takes)
      itemPassed[id] = p !== undefined
      itemPassAts.push(p)
      itemTakesLeft[id] = Math.max(0, MAX_TAKES_PER_DAY - takesToday(takes, now))
    }

    const apps = h.apps.filter((a) => a.levelId === def.id)
    const appPassAt = def.hasApplication ? firstPassAt(apps) : now
    const appTakesLeft = Math.max(0, MAX_TAKES_PER_DAY - takesToday(apps, now))

    const parts = [theoryPassAt, appPassAt, ...itemPassAts]
    const passed = studyUnlocked && parts.every((x) => x !== undefined)
    const realParts = [
      def.hasTheory ? theoryPassAt : undefined,
      def.hasApplication ? appPassAt : undefined,
      ...itemPassAts,
    ].filter((x): x is number => x !== undefined)
    const passedAt = passed ? Math.max(...realParts) : undefined
    const ret = retentionState(def, h, passedAt, now)

    out.push({
      levelId: def.id,
      studyUnlocked,
      examsUnlocked,
      examsLockedReason,
      theoryPassed: theoryPassAt !== undefined,
      theoryAvailableAt,
      itemPassed,
      itemTakesLeft,
      appPassed: appPassAt !== undefined,
      appTakesLeft,
      passed,
      passedAt,
      retention: ret.state,
      retentionDueAt: ret.dueAt,
    })
  }
  return out
}

/** A prova teórica do nível pode ser feita agora? */
export function canTakeTheory(s: LevelStatus, now: number): { ok: boolean; reason?: string } {
  if (!s.examsUnlocked) return { ok: false, reason: s.examsLockedReason }
  if (s.theoryPassed && s.retention !== 'review') return { ok: false, reason: 'Prova teórica já aprovada.' }
  if (s.theoryAvailableAt && now < s.theoryAvailableAt)
    return { ok: false, reason: 'Depois de reprovar, espere 72 horas para uma prova nova.' }
  return { ok: true }
}

export function canTakeRetention(s: LevelStatus): boolean {
  return s.retention === 'due'
}
