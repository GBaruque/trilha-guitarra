// Modos da escala maior e escolha de escala sobre acordes.
import { addLetters, formatNote, parseNote, pcOf, spellWithLetter } from './notes'
import { harmonicField7, majorScale } from './harmony'

export interface Mode {
  id: string
  name: string
  degree: number // 1..7 da escala maior de origem
  /** semitons a partir da tônica do modo */
  steps: number[]
  /** grau característico (o que diferencia o modo do maior ou menor mais parecido) */
  characteristic: string
  chord: string // sufixo da tétrade típica
}

export const MODES: Mode[] = [
  { id: 'jonio', name: 'jônio', degree: 1, steps: [0, 2, 4, 5, 7, 9, 11], characteristic: '4', chord: 'maj7' },
  { id: 'dorico', name: 'dórico', degree: 2, steps: [0, 2, 3, 5, 7, 9, 10], characteristic: '6', chord: 'm7' },
  { id: 'frigio', name: 'frígio', degree: 3, steps: [0, 1, 3, 5, 7, 8, 10], characteristic: 'b2', chord: 'm7' },
  { id: 'lidio', name: 'lídio', degree: 4, steps: [0, 2, 4, 6, 7, 9, 11], characteristic: '#4', chord: 'maj7' },
  { id: 'mixolidio', name: 'mixolídio', degree: 5, steps: [0, 2, 4, 5, 7, 9, 10], characteristic: 'b7', chord: '7' },
  { id: 'eolio', name: 'eólio', degree: 6, steps: [0, 2, 3, 5, 7, 8, 10], characteristic: 'b6', chord: 'm7' },
  { id: 'locrio', name: 'lócrio', degree: 7, steps: [0, 1, 3, 5, 6, 8, 10], characteristic: 'b5', chord: 'm7(b5)' },
]

export const normModeName = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLowerCase()
    .replace(/^modo\s+/, '')

export function findMode(s: string): Mode | undefined {
  const t = normModeName(s)
  const alias: Record<string, string> = { jonico: 'jonio', ionio: 'jonio', ionico: 'jonio', dorio: 'dorico', frigio: 'frigio', lidio: 'lidio', mixolidio: 'mixolidio', eolico: 'eolio', eolio: 'eolio', menor: 'eolio', maior: 'jonio', locrio: 'locrio' }
  const id = alias[t] ?? t
  return MODES.find((m) => m.id === id)
}

/** Escala do modo com grafia: D dórico -> D E F G A B C. */
export function modeScale(root: string, mode: Mode): string[] {
  const r = parseNote(root)!
  return mode.steps.map((s, i) => formatNote(spellWithLetter(addLetters(r.letter, i), pcOf(r) + s)))
}

/** De qual escala maior o modo deriva (D dórico -> C). */
export function parentMajor(root: string, mode: Mode): string {
  const r = parseNote(root)!
  const back = [0, 2, 4, 5, 7, 9, 11][mode.degree - 1]
  return formatNote(spellWithLetter(addLetters(r.letter, -(mode.degree - 1)), pcOf(r) - back))
}

/** Modo de cada grau do campo: sobre o acorde do grau i, a escala do tom vira o modo i. */
export function modeForDegree(key: string, degreeIndex: number): { chord: string; mode: Mode; root: string } {
  return { chord: harmonicField7(key)[degreeIndex], mode: MODES[degreeIndex], root: majorScale(key)[degreeIndex] }
}
