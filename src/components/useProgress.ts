import { useLiveQuery } from 'dexie-react-hooks'
import { LEVEL_DEFS } from '../curriculum'
import { db } from '../db'
import { levelStatuses, type History, type LevelStatus } from '../exam/rules'
import { useNow } from './useNow'

export function useHistory(): History | undefined {
  return useLiveQuery(async () => {
    const [theory, takes, apps] = await Promise.all([db.theory.toArray(), db.takes.toArray(), db.apps.toArray()])
    // provas em andamento contam como reprovação (sair no meio não zera a tentativa)
    return { theory, takes, apps }
  })
}

export function useStatuses(): { statuses: LevelStatus[]; now: number } | undefined {
  const h = useHistory()
  const now = useNow(30_000)
  if (!h) return undefined
  return { statuses: levelStatuses(LEVEL_DEFS, h, now), now }
}
