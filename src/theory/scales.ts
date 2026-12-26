// Escalas, formas da pentatônica e o blues de 12 compassos.
import {
  addLetters,
  formatNote,
  midiAt,
  mod12,
  parseNote,
  pcOf,
  spellWithLetter,
  STANDARD_TUNING,
  STRINGS,
  type FretPos,
  type SpelledNote,
} from './notes'

export interface Degree {
  /** rótulo do grau, ex.: "b3" */
  label: string
  /** quantas letras acima da tônica (0 = tônica, 2 = terça) */
  letterSteps: number
  semitones: number
}

export const MINOR_PENTATONIC: Degree[] = [
  { label: '1', letterSteps: 0, semitones: 0 },
  { label: 'b3', letterSteps: 2, semitones: 3 },
  { label: '4', letterSteps: 3, semitones: 5 },
  { label: '5', letterSteps: 4, semitones: 7 },
  { label: 'b7', letterSteps: 6, semitones: 10 },
]

export const MAJOR_PENTATONIC: Degree[] = [
  { label: '1', letterSteps: 0, semitones: 0 },
  { label: '2', letterSteps: 1, semitones: 2 },
  { label: '3', letterSteps: 2, semitones: 4 },
  { label: '5', letterSteps: 4, semitones: 7 },
  { label: '6', letterSteps: 5, semitones: 9 },
]

export const BLUES_SCALE: Degree[] = [
  MINOR_PENTATONIC[0],
  MINOR_PENTATONIC[1],
  MINOR_PENTATONIC[2],
  { label: 'b5', letterSteps: 4, semitones: 6 },
  MINOR_PENTATONIC[3],
  MINOR_PENTATONIC[4],
]

export const MAJOR_SCALE: Degree[] = [
  { label: '1', letterSteps: 0, semitones: 0 },
  { label: '2', letterSteps: 1, semitones: 2 },
  { label: '3', letterSteps: 2, semitones: 4 },
  { label: '4', letterSteps: 3, semitones: 5 },
  { label: '5', letterSteps: 4, semitones: 7 },
  { label: '6', letterSteps: 5, semitones: 9 },
  { label: '7', letterSteps: 6, semitones: 11 },
]

/** Grafia correta de cada nota da escala a partir da tônica (F#m pent -> F# A B C# E). */
export function spellScale(root: string, degrees: Degree[]): string[] {
  const r = parseNote(root)
  if (!r) throw new Error(`Nota inválida: ${root}`)
  const rootPc = pcOf(r)
  return degrees.map((d) => formatNote(spellWithLetter(addLetters(r.letter, d.letterSteps), rootPc + d.semitones)))
}

export function degreeOfPc(rootPc: number, pc: number, degrees: Degree[]): Degree | undefined {
  return degrees.find((d) => mod12(rootPc + d.semitones) === pc)
}

export interface ShapeNote extends FretPos {
  degree: string
  isRoot: boolean
}

/**
 * Forma (1..5) da pentatônica menor de `rootPc`.
 * Cada forma tem 2 notas por corda, em sequência de altura: a forma k começa
 * no k-ésimo grau da escala na corda 6 (forma 1 = começa na tônica).
 */
export function pentatonicShape(rootPc: number, shape: number): ShapeNote[] {
  const steps = MINOR_PENTATONIC.map((d) => d.semitones)
  // tônica na corda 6, na casa mais baixa possível (>= 0)
  const rootFret = mod12(rootPc - STANDARD_TUNING[6])
  const rootMidi = STANDARD_TUNING[6] + rootFret
  // sequência ascendente de alturas da escala a partir da tônica
  const seq: number[] = []
  for (let oct = 0; seq.length < 5 * 4 + 12; oct++) for (const s of steps) seq.push(rootMidi + 12 * oct + s)
  const start = shape - 1
  const notes: ShapeNote[] = []
  STRINGS.forEach((string, i) => {
    for (const j of [0, 1]) {
      const midi = seq[start + 2 * i + j]
      // a corda 2 é afinada uma terça maior acima da 3: a sequência continua igual
      const fret = midi - STANDARD_TUNING[string]
      const semis = mod12(midi - rootPc)
      const deg = MINOR_PENTATONIC.find((d) => d.semitones === semis)!
      notes.push({ string, fret, degree: deg.label, isRoot: semis === 0 })
    }
  })
  // se a forma ficou alta demais, desce uma oitava quando possível
  const min = Math.min(...notes.map((n) => n.fret))
  if (min >= 12) notes.forEach((n) => (n.fret -= 12))
  return notes
}

export function shapeFretRange(notes: ShapeNote[]): [number, number] {
  const fs = notes.map((n) => n.fret)
  return [Math.min(...fs), Math.max(...fs)]
}

export { midiAt }

// ---------- blues ----------

export type BluesDegree = 'I' | 'IV' | 'V'

export function twelveBar(quickChange: boolean): BluesDegree[] {
  return ['I', quickChange ? 'IV' : 'I', 'I', 'I', 'IV', 'IV', 'I', 'I', 'V', 'IV', 'I', 'V']
}

export function bluesChord(key: string, degree: BluesDegree): string {
  const r = parseNote(key)
  if (!r) throw new Error(`Tom inválido: ${key}`)
  const steps = degree === 'I' ? 0 : degree === 'IV' ? 3 : 4
  const semis = degree === 'I' ? 0 : degree === 'IV' ? 5 : 7
  return formatNote(spellWithLetter(addLetters(r.letter, steps), pcOf(r) + semis)) + '7'
}

export function twelveBarChords(key: string, quickChange: boolean): string[] {
  return twelveBar(quickChange).map((d) => bluesChord(key, d))
}

/** Compara "Bb7" com "A#7" de forma estrita (grafia) e tolerante a espaços/maiúsculas. */
export function sameChord(a: string, b: string): boolean {
  const pa = /^\s*([a-gA-G](?:#{1,2}|b{1,2})?)\s*(.*?)\s*$/.exec(a)
  const pb = /^\s*([a-gA-G](?:#{1,2}|b{1,2})?)\s*(.*?)\s*$/.exec(b)
  if (!pa || !pb) return false
  const na = parseNote(pa[1])
  const nb = parseNote(pb[1])
  if (!na || !nb) return false
  return na.letter === nb.letter && na.accidental === nb.accidental && pa[2].toLowerCase() === pb[2].toLowerCase()
}

export type { SpelledNote }
