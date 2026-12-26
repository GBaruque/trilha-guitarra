import Dexie, { type EntityTable } from 'dexie'
import type { AppSubmission, PracticalTake, TheoryAttempt } from './exam/rules'

export interface Stored {
  id?: number
}
export type TheoryRow = TheoryAttempt & Stored & { seed: number; finished: boolean }
export type TakeRow = PracticalTake & Stored & { detail?: string; rubric?: Record<string, boolean> }
export type AppRow = AppSubmission & Stored & { checklist: Record<string, boolean>; notes: string }
export interface RecordingRow {
  key: string // `${levelId}:${itemId}`
  at: number
  blob: Blob
}

export const db = new Dexie('trilha-guitarra') as Dexie & {
  theory: EntityTable<TheoryRow, 'id'>
  takes: EntityTable<TakeRow, 'id'>
  apps: EntityTable<AppRow, 'id'>
  recordings: EntityTable<RecordingRow, 'key'>
}

db.version(1).stores({
  theory: '++id, levelId, kind, at',
  takes: '++id, levelId, itemId, at',
  apps: '++id, levelId, at',
  recordings: 'key',
})

export async function exportProgress(): Promise<string> {
  const [theory, takes, apps] = await Promise.all([db.theory.toArray(), db.takes.toArray(), db.apps.toArray()])
  return JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), theory, takes, apps }, null, 2)
}

export async function importProgress(json: string) {
  const data = JSON.parse(json)
  if (data.version !== 1 || !Array.isArray(data.theory)) throw new Error('Arquivo de progresso inválido.')
  await db.transaction('rw', db.theory, db.takes, db.apps, async () => {
    await Promise.all([db.theory.clear(), db.takes.clear(), db.apps.clear()])
    await db.theory.bulkAdd(data.theory)
    await db.takes.bulkAdd(data.takes)
    await db.apps.bulkAdd(data.apps)
  })
}
