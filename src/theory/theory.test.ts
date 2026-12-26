import { describe, expect, it } from 'vitest'
import { fretsOf, parseNote, pcAt, sameSound, sameSpelling, spellWithLetter, formatNote } from './notes'
import {
  BLUES_SCALE,
  MAJOR_SCALE,
  MINOR_PENTATONIC,
  pentatonicShape,
  sameChord,
  spellScale,
  twelveBarChords,
} from './scales'

describe('notas', () => {
  it('interpreta grafias', () => {
    expect(parseNote('c#')).toEqual({ letter: 'C', accidental: 1 })
    expect(parseNote('Eb')).toEqual({ letter: 'E', accidental: -1 })
    expect(parseNote('F##')).toEqual({ letter: 'F', accidental: 2 })
    expect(parseNote('H')).toBeNull()
    expect(parseNote('')).toBeNull()
  })
  it('diferencia som e grafia', () => {
    expect(sameSound('C#', 'Db')).toBe(true)
    expect(sameSpelling('C#', 'Db')).toBe(false)
    expect(sameSound('E#', 'F')).toBe(true)
    expect(sameSound('Cb', 'B')).toBe(true)
  })
  it('acha notas no braço', () => {
    expect(pcAt({ string: 6, fret: 5 })).toBe(9) // A
    expect(pcAt({ string: 5, fret: 3 })).toBe(0) // C
    expect(fretsOf(7, 6)).toEqual([3])
    expect(fretsOf(4, 6)).toEqual([0, 12])
  })
  it('grafa com letra fixa', () => {
    expect(formatNote(spellWithLetter('E', 3))).toBe('Eb')
    expect(formatNote(spellWithLetter('B', 0))).toBe('B#')
  })
})

describe('escalas', () => {
  it('pentatônica menor com grafia correta', () => {
    expect(spellScale('A', MINOR_PENTATONIC)).toEqual(['A', 'C', 'D', 'E', 'G'])
    expect(spellScale('F#', MINOR_PENTATONIC)).toEqual(['F#', 'A', 'B', 'C#', 'E'])
    expect(spellScale('Bb', MINOR_PENTATONIC)).toEqual(['Bb', 'Db', 'Eb', 'F', 'Ab'])
    expect(spellScale('G#', MINOR_PENTATONIC)).toEqual(['G#', 'B', 'C#', 'D#', 'F#'])
  })
  it('escala blues e maior', () => {
    expect(spellScale('A', BLUES_SCALE)).toEqual(['A', 'C', 'D', 'Eb', 'E', 'G'])
    expect(spellScale('F#', MAJOR_SCALE)).toEqual(['F#', 'G#', 'A#', 'B', 'C#', 'D#', 'E#'])
  })
  it('forma 1 de Am é a caixa da casa 5', () => {
    const s = pentatonicShape(9, 1)
    const byString = (n: number) => s.filter((x) => x.string === n).map((x) => x.fret)
    expect(byString(6)).toEqual([5, 8])
    expect(byString(5)).toEqual([5, 7])
    expect(byString(4)).toEqual([5, 7])
    expect(byString(3)).toEqual([5, 7])
    expect(byString(2)).toEqual([5, 8])
    expect(byString(1)).toEqual([5, 8])
    expect(s.filter((x) => x.isRoot).map((x) => `${x.string}:${x.fret}`)).toEqual(['6:5', '4:7', '1:5'])
  })
  it('forma 2 de Am', () => {
    const s = pentatonicShape(9, 2)
    const byString = (n: number) => s.filter((x) => x.string === n).map((x) => x.fret)
    expect(byString(6)).toEqual([8, 10])
    expect(byString(5)).toEqual([7, 10])
    expect(byString(2)).toEqual([8, 10])
  })
  it('todas as formas de todos os tons ficam no braço', () => {
    for (let pc = 0; pc < 12; pc++)
      for (let k = 1; k <= 5; k++) {
        const s = pentatonicShape(pc, k)
        expect(s).toHaveLength(12)
        for (const n of s) {
          expect(n.fret).toBeGreaterThanOrEqual(0)
          expect(n.fret).toBeLessThanOrEqual(22)
          expect(pcAt(n)).toBe((pc + MINOR_PENTATONIC.find((d) => d.label === n.degree)!.semitones) % 12)
        }
      }
  })
})

describe('blues', () => {
  it('12 compassos em A com e sem quick change', () => {
    expect(twelveBarChords('A', false)).toEqual(['A7', 'A7', 'A7', 'A7', 'D7', 'D7', 'A7', 'A7', 'E7', 'D7', 'A7', 'E7'])
    expect(twelveBarChords('A', true)[1]).toBe('D7')
  })
  it('grafia dos acordes em tons com bemol', () => {
    expect(twelveBarChords('Bb', false).slice(4, 5)).toEqual(['Eb7'])
    expect(twelveBarChords('Bb', false)[8]).toBe('F7')
  })
  it('compara acordes pela grafia', () => {
    expect(sameChord('bb7', 'Bb7')).toBe(true)
    expect(sameChord('A#7', 'Bb7')).toBe(false)
    expect(sameChord('A7', 'A')).toBe(false)
  })
})
