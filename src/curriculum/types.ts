import type { FretboardSpec } from '../exam/types'

export type Section =
  | { type: 'h'; text: string }
  | { type: 'p'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'tip'; text: string }
  | { type: 'tab'; title: string; text: string }
  | { type: 'fretboard'; title: string; spec: FretboardSpec }
  | { type: 'pentaShape'; title: string; key: string; shape: number; showDegrees?: boolean }
  | { type: 'scale'; title: string; key: string; fromFret: number; toFret: number }
  | { type: 'trainer'; id: string; label: string }
  | { type: 'chords'; title?: string; names: string[] }

export interface Module {
  id: string
  title: string
  summary: string
  sections: Section[]
}

export type RubricId = 'tempo' | 'limpeza' | 'andamento' | 'afinacao' | 'dinamica'

export interface PracticalItem {
  id: string
  title: string
  instructions: string[]
  /** notes: microfone confere sequência; bends: microfone confere afinação; record: gravação + rubrica; ear: tirar progressão de ouvido */
  mode: 'notes' | 'bends' | 'record' | 'ear'
  bpm?: number
  tab?: string
  /** para mode=notes: classes de altura esperadas em ordem e tempo limite */
  sequence?: { pcs: number[]; labels: string[]; limitSec: number }
  /** para mode=bends: quantidade e tolerância em cents */
  bends?: { count: number; toleranceCents: number }
  rubric: RubricId[]
  /** para mode=ear: minutos para tirar a progressão */
  earMinutes?: number
  /** secondary: a progressão inclui um dominante secundário resolvendo */
  earKind?: 'diatonic' | 'secondary'
  /** acompanhamento durante a gravação */
  backing?: { kind: 'metronome' } | { kind: 'blues'; key: string; quickChange: boolean } | { kind: 'progression'; chords: string[] }
}

export interface Application {
  title: string
  instructions: string[]
  checklist: string[]
  needsText: boolean
}

export interface Level {
  id: number
  title: string
  short: string
  weeks: string
  goal: string
  prerequisite: string
  modules: Module[]
  practical: PracticalItem[]
  application?: Application
  hasTheory: boolean
  theoryBlocks?: { id: string; title: string; detail: string }[]
}
