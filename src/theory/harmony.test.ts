import { describe, expect, it } from 'vitest'
import {
  chordEquals,
  chordMidis,
  chordNotes,
  harmonicField,
  identifyTriad,
  intervalBetween,
  keySignature,
  majorScale,
  noteAboveName,
  parseChord,
  parseIntervalName,
  progression,
  relativeMinor,
} from './harmony'

describe('intervalos', () => {
  it('nota acima com grafia correta', () => {
    expect(noteAboveName('C', '3M')).toBe('E')
    expect(noteAboveName('C', '2A')).toBe('D#')
    expect(noteAboveName('C', '3m')).toBe('Eb')
    expect(noteAboveName('F#', '3M')).toBe('A#')
    expect(noteAboveName('Bb', '5J')).toBe('F')
    expect(noteAboveName('B', '5d')).toBe('F')
    expect(noteAboveName('E', '7m')).toBe('D')
  })
  it('nomeia intervalos pela grafia', () => {
    expect(intervalBetween('C', 'D#')?.name).toBe('2A')
    expect(intervalBetween('C', 'Eb')?.name).toBe('3m')
    expect(intervalBetween('G', 'C')?.name).toBe('4J')
    expect(intervalBetween('A', 'G')?.name).toBe('7m')
    expect(intervalBetween('F', 'B')?.name).toBe('4A')
  })
  it('lê nomes digitados', () => {
    expect(parseIntervalName('3M')).toBe('3M')
    expect(parseIntervalName('3m')).toBe('3m')
    expect(parseIntervalName('terça maior')).toBe('3M')
    expect(parseIntervalName('Quinta Justa')).toBe('5J')
    expect(parseIntervalName('5j')).toBe('5J')
    expect(parseIntervalName('x')).toBeNull()
  })
})

describe('escala maior', () => {
  it('grafa escalas e armaduras', () => {
    expect(majorScale('D')).toEqual(['D', 'E', 'F#', 'G', 'A', 'B', 'C#'])
    expect(majorScale('Eb')).toEqual(['Eb', 'F', 'G', 'Ab', 'Bb', 'C', 'D'])
    expect(keySignature('E')).toBe(4)
    expect(keySignature('Ab')).toBe(-4)
    expect(keySignature('C')).toBe(0)
    expect(relativeMinor('G')).toBe('E')
    expect(relativeMinor('Eb')).toBe('C')
  })
})

describe('acordes', () => {
  it('monta tríades', () => {
    expect(chordNotes('C', 'maj')).toEqual(['C', 'E', 'G'])
    expect(chordNotes('F#', 'min')).toEqual(['F#', 'A', 'C#'])
    expect(chordNotes('B', 'dim')).toEqual(['B', 'D', 'F'])
    expect(chordNotes('C', 'aug')).toEqual(['C', 'E', 'G#'])
    expect(chordNotes('D', 'sus4')).toEqual(['D', 'G', 'A'])
    expect(chordNotes('G', 'add9')).toEqual(['G', 'B', 'D', 'A'])
  })
  it('interpreta cifras', () => {
    expect(parseChord('F#m')?.quality).toBe('min')
    expect(parseChord('C°')?.quality).toBe('dim')
    expect(parseChord('Bdim')?.quality).toBe('dim')
    expect(parseChord('Dsus4')?.quality).toBe('sus4')
    expect(parseChord('C/E')?.bass).toEqual({ letter: 'E', accidental: 0 })
    expect(parseChord('Hm')).toBeNull()
  })
  it('compara acordes', () => {
    expect(chordEquals('f#m', 'F#m')).toBe(true)
    expect(chordEquals('Gbm', 'F#m')).toBe(false)
    expect(chordEquals('C', 'C/E')).toBe(true)
    expect(chordEquals('C', 'C/E', true)).toBe(false)
  })
  it('identifica tríades invertidas', () => {
    expect(identifyTriad(['E', 'G', 'C'])).toEqual({ root: 'C', quality: 'maj' })
    expect(identifyTriad(['A', 'C', 'F#'])).toEqual({ root: 'F#', quality: 'dim' })
  })
  it('alturas para tocar', () => {
    expect(chordMidis('Am')).toEqual([57, 60, 64])
  })
})

describe('campo harmônico', () => {
  it('campo de G e de Bb', () => {
    expect(harmonicField('G')).toEqual(['G', 'Am', 'Bm', 'C', 'D', 'Em', 'F#dim'])
    expect(harmonicField('Bb')).toEqual(['Bb', 'Cm', 'Dm', 'Eb', 'F', 'Gm', 'Adim'])
  })
  it('progressões por grau', () => {
    expect(progression('E', ['I', 'V', 'vi', 'IV'])).toEqual(['E', 'B', 'C#m', 'A'])
  })
})
