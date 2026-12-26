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

import { harmonicField7, harmonicMinorScale, harmonicMinorV7, minorField, naturalMinorScale, ANALYSIS_DEGREES } from './harmony'

describe('tétrades e tom menor', () => {
  it('tétrades', () => {
    expect(chordNotes('C', 'maj7')).toEqual(['C', 'E', 'G', 'B'])
    expect(chordNotes('D', 'm7')).toEqual(['D', 'F', 'A', 'C'])
    expect(chordNotes('G', 'dom7')).toEqual(['G', 'B', 'D', 'F'])
    expect(chordNotes('B', 'm7b5')).toEqual(['B', 'D', 'F', 'A'])
    expect(chordNotes('B', 'dim7')).toEqual(['B', 'D', 'F', 'Ab'])
  })
  it('cifras de tétrades', () => {
    expect(parseChord('CM7')?.quality).toBe('maj7')
    expect(parseChord('C7M')?.quality).toBe('maj7')
    expect(parseChord('Cmaj7')?.quality).toBe('maj7')
    expect(parseChord('Cm7')?.quality).toBe('m7')
    expect(parseChord('G7')?.quality).toBe('dom7')
    expect(parseChord('Bm7(b5)')?.quality).toBe('m7b5')
    expect(parseChord('Bø')?.quality).toBe('m7b5')
    expect(chordEquals('Cmaj7', 'C7M')).toBe(true)
    expect(chordEquals('C7', 'Cmaj7')).toBe(false)
  })
  it('campo em tétrades', () => {
    expect(harmonicField7('C')).toEqual(['Cmaj7', 'Dm7', 'Em7', 'Fmaj7', 'G7', 'Am7', 'Bm7(b5)'])
  })
  it('menor natural e harmônico', () => {
    expect(naturalMinorScale('A')).toEqual(['A', 'B', 'C', 'D', 'E', 'F', 'G'])
    expect(harmonicMinorScale('E')).toEqual(['E', 'F#', 'G', 'A', 'B', 'C', 'D#'])
    expect(minorField('E')).toEqual(['Em', 'F#dim', 'G', 'Am', 'Bm', 'C', 'D'])
    expect(harmonicMinorV7('A')).toBe('E7')
  })
  it('acordes emprestados em G', () => {
    const byLabel = (l: string) => ANALYSIS_DEGREES.find((d) => d.label === l)!.chord('G')
    expect(byLabel('bVII')).toBe('F')
    expect(byLabel('bVI')).toBe('Eb')
    expect(byLabel('iv')).toBe('Cm')
    expect(byLabel('bIII')).toBe('Bb')
  })
})

import { chordContains, commonChords, normAnalysisLabel, secLabel, secondaryDominant } from './harmony'

describe('nível 6', () => {
  it('dominantes secundários', () => {
    expect(secondaryDominant('C', 5)).toBe('E7')
    expect(secondaryDominant('C', 4)).toBe('D7')
    expect(secondaryDominant('G', 1)).toBe('E7')
    expect(secondaryDominant('F', 2)).toBe('E7')
    expect(secondaryDominant('Bb', 3)).toBe('Bb7')
    expect(secLabel(5)).toBe('V7/vi')
  })
  it('acordes comuns entre tons', () => {
    expect(commonChords('C', 'G')).toEqual(['C', 'Em', 'G', 'Am'])
  })
  it('acorde contém nota', () => {
    expect(chordContains('Am', 'E')).toBe(true)
    expect(chordContains('F', 'E')).toBe(false)
  })
  it('normaliza rótulos de análise', () => {
    expect(normAnalysisLabel('V/vi')).toBe('V7/vi')
    expect(normAnalysisLabel(' V7 / ii ')).toBe('V7/ii')
  })
})
