import { parseNote, sameSound, sameSpelling } from '../../theory/notes'

export const norm = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')

export function parseNumber(s: string | undefined): number | null {
  if (s === undefined) return null
  const t = s.trim().replace(',', '.')
  if (!/^-?\d+(\.\d+)?$/.test(t)) return null
  return Number(t)
}

export const isNote = (s: string | undefined) => !!s && parseNote(s) !== null
export const soundEq = (a: string | undefined, b: string) => isNote(a) && sameSound(a!, b)
export const spellEq = (a: string | undefined, b: string) => isNote(a) && sameSpelling(a!, b)

export function numbersIn(s: string | undefined): number[] {
  return (s ?? '').match(/\d+/g)?.map(Number) ?? []
}

export function normDegree(s: string | undefined): string {
  const t = norm(s ?? '').replace(/\s/g, '').replace('♭', 'b')
  const m = /^(?:b(\d)|(\d)b|(\d)m|(\d))$/.exec(t)
  if (!m) return t
  if (m[1]) return `b${m[1]}`
  if (m[2]) return `b${m[2]}`
  if (m[3]) return `b${m[3]}`
  return m[4]
}

export function samePositions(a: { string: number; fret: number }[] | undefined, b: { string: number; fret: number }[]) {
  if (!a) return false
  const key = (p: { string: number; fret: number }) => `${p.string}:${p.fret}`
  const sa = new Set(a.map(key))
  const sb = new Set(b.map(key))
  return sa.size === sb.size && [...sb].every((k) => sa.has(k))
}
