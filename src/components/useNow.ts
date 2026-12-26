import { useEffect, useState } from 'react'

/** "Agora", atualizado a cada `ms` (para contagens regressivas e bloqueios por tempo). */
export function useNow(ms = 1000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), ms)
    return () => clearInterval(id)
  }, [ms])
  return now
}

export function formatWait(ms: number): string {
  const h = Math.floor(ms / 3600_000)
  const m = Math.ceil((ms % 3600_000) / 60_000)
  if (h >= 24) return `${Math.floor(h / 24)} d ${h % 24} h`
  if (h > 0) return `${h} h ${m} min`
  return `${m} min`
}

export const formatDate = (t: number) =>
  new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
