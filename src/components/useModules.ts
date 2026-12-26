import { useLiveQuery } from 'dexie-react-hooks'
import { db, type ModuleRow } from '../db'
import { PRACTICE } from '../curriculum/practice'

export const moduleKey = (levelId: number, moduleId: string) => `${levelId}:${moduleId}`

export function useModuleRows(): Map<string, ModuleRow> | undefined {
  return useLiveQuery(async () => new Map((await db.modules.toArray()).map((r) => [r.key, r])), [])
}

/** Módulo concluído: questionário aprovado (se houver) e todas as tarefas marcadas. */
export function isModuleDone(row: ModuleRow | undefined, moduleId: string): boolean {
  const p = PRACTICE[moduleId]
  if (!row) return false
  if (row.doneAt) return true
  const quizOk = !p?.quiz?.length || !!row.quizPassedAt
  const tasksOk = (p?.tasks ?? []).every((_, i) => row.tasks[i])
  return quizOk && tasksOk
}

export async function updateModule(levelId: number, moduleId: string, change: (r: ModuleRow) => ModuleRow) {
  const key = moduleKey(levelId, moduleId)
  await db.transaction('rw', db.modules, async () => {
    const cur = (await db.modules.get(key)) ?? { key, tasks: [] }
    const next = change({ ...cur, tasks: [...cur.tasks] })
    if (!next.doneAt && isModuleDone({ ...next, doneAt: undefined }, moduleId)) next.doneAt = Date.now()
    await db.modules.put(next)
  })
}
