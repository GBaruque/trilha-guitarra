import type { FretPos } from '../theory/notes'

export interface Response {
  text?: string
  texts?: string[]
  positions?: FretPos[]
  choice?: number
  sequence?: string[]
}

export type InputSpec =
  | { kind: 'text'; placeholder?: string }
  | { kind: 'texts'; labels: string[] }
  | { kind: 'fretboard' }
  | { kind: 'choice'; options: string[] }
  | { kind: 'sequence'; options: { value: string; label: string }[]; maxLen: number }

export type AudioSpec =
  | { kind: 'rhythm'; figures: string[]; bpm: number }
  | { kind: 'blues'; key: string; quickChange: boolean; bpm: number }
  | { kind: 'bend'; fromMidi: number; toMidi: number }
  | { kind: 'interval'; fromMidi: number; toMidi: number }
  | { kind: 'chord'; midis: number[] }
  | { kind: 'progression'; chords: string[]; bpm: number }
  | { kind: 'mode'; rootMidi: number; steps: number[] }
  | { kind: 'chord-note'; midis: number[]; note: number }

export interface FretMark extends FretPos {
  label?: string
  root?: boolean
}

export interface FretboardSpec {
  fromFret: number
  toFret: number
  /** cordas ativas para clique (padrão: todas) */
  strings?: number[]
  marks?: FretMark[]
  /** ponto destacado sobre o qual a pergunta é feita */
  point?: FretPos
  selectable?: boolean
}

export interface Question {
  id: string
  block: string
  prompt: string
  timeLimitSec: number
  input: InputSpec
  audio?: AudioSpec
  fretboard?: FretboardSpec
  check: (r: Response) => boolean
  /** resposta correta, para mostrar na correção */
  expected: string
}

export interface ExamBlock {
  id: string
  title: string
  questions: Question[]
}

export type ExamKind = 'theory' | 'retention'

export interface Exam {
  levelId: number
  kind: ExamKind
  blocks: ExamBlock[]
  /** nota mínima: por bloco (theory) ou no total (retention) */
  passPct: number
  passRule: 'per-block' | 'total'
}

export interface ExamResult {
  blockScores: Record<string, number>
  total: number
  passed: boolean
}
