import { describe, expect, it } from 'vitest'
import { advanceSequence, StableNoteTracker } from './noteTracker'

describe('detector de nota estável', () => {
  it('só emite depois do tempo mínimo e uma vez por nota', () => {
    const t = new StableNoteTracker(90)
    expect(t.push(0, 45.1)).toBeNull()
    expect(t.push(50, 44.9)).toBeNull()
    expect(t.push(100, 45)).toEqual({ midi: 45, at: 100 })
    expect(t.push(150, 45)).toBeNull()
  })
  it('ignora oscilação curta e emite de novo após silêncio', () => {
    const t = new StableNoteTracker(90)
    t.push(0, 45)
    t.push(100, 45)
    expect(t.push(120, 47)).toBeNull()
    expect(t.push(150, 45)).toBeNull()
    t.push(200, null)
    t.push(210, 45)
    expect(t.push(310, 45)).toEqual({ midi: 45, at: 310 })
  })
})

describe('sequência de notas', () => {
  it('conta erros e conclui', () => {
    const seq = [4, 5, 7]
    let p = { index: 0, errors: 0, done: false }
    p = advanceSequence(seq, p, 40) // E
    p = advanceSequence(seq, p, 40) // E de novo: tolerado
    p = advanceSequence(seq, p, 42) // F#: erro
    p = advanceSequence(seq, p, 41) // F
    p = advanceSequence(seq, p, 43) // G
    expect(p).toEqual({ index: 3, errors: 1, done: true })
  })
})
