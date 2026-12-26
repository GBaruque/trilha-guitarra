// Transforma leituras de altura (quadro a quadro) em notas tocadas.

export interface NoteEvent {
  midi: number
  at: number
}

/**
 * Emite uma nota quando a mesma altura (arredondada ao semitom) fica estável
 * por `minStableMs`. Só emite de novo depois de mudar de nota ou de silêncio.
 */
export class StableNoteTracker {
  private candidate: number | null = null
  private since = 0
  private emitted: number | null = null
  private readonly minStableMs: number

  constructor(minStableMs = 90) {
    this.minStableMs = minStableMs
  }

  push(at: number, midi: number | null): NoteEvent | null {
    if (midi === null) {
      this.candidate = null
      this.emitted = null
      return null
    }
    const m = Math.round(midi)
    if (m !== this.candidate) {
      this.candidate = m
      this.since = at
      return null
    }
    if (m !== this.emitted && at - this.since >= this.minStableMs) {
      this.emitted = m
      return { midi: m, at }
    }
    return null
  }

  reset() {
    this.candidate = null
    this.emitted = null
  }
}

/** Avalia uma sequência esperada de classes de altura contra as notas detectadas. */
export interface SequenceProgress {
  index: number
  errors: number
  done: boolean
}

export function advanceSequence(expectedPcs: number[], p: SequenceProgress, midi: number): SequenceProgress {
  if (p.done) return p
  const pc = ((midi % 12) + 12) % 12
  if (pc === expectedPcs[p.index]) {
    const index = p.index + 1
    return { index, errors: p.errors, done: index >= expectedPcs.length }
  }
  // repetir a nota anterior (corda ainda soando) não conta como erro
  if (p.index > 0 && pc === expectedPcs[p.index - 1]) return p
  return { ...p, errors: p.errors + 1 }
}
