import { describe, expect, it } from 'vitest'
import { raw, toLetters, toSyllabic } from './notation'

describe('notação silábica', () => {
  it('converte notas e cifras', () => {
    expect(toSyllabic('C D E F G A B')).toBe('Dó Ré Mi Fá Sol Lá Si')
    expect(toSyllabic('Am, F#m7(b5), Gmaj7, Bb e C#')).toBe('Lám, Fá#m7(b5), Solmaj7, Sib e Dó#')
    expect(toSyllabic('E7 | A7 | B7')).toBe('Mi7 | Lá7 | Si7')
    expect(toSyllabic('corda 6 (E grave)')).toBe('corda 6 (Mi grave)')
    expect(toSyllabic('Toque G, C, D, Em, Am, E e A, nessa ordem.')).toBe('Toque Sol, Dó, Ré, Mim, Lám, Mi e Lá, nessa ordem.')
    expect(toSyllabic('Em ↔ G: os dedos')).toBe('Mim ↔ Sol: os dedos')
  })
  it('não mexe em palavras', () => {
    expect(toSyllabic('A música termina. E depois, a corda E')).toBe('A música termina. E depois, a corda Mi')
    expect(toSyllabic('Em C maior, qual é o V?')).toBe('Em Dó maior, qual é o V?')
    expect(toSyllabic('CAGED, Drop D, Creed, Ampli, Bom')).toBe('CAGED, Drop Ré, Creed, Ampli, Bom')
    expect(toSyllabic('V7/vi e bVII')).toBe('V7/vi e bVII')
  })
  it('respeita trechos marcados e artigos com aspas', () => {
    expect(toSyllabic(raw('C D E') + ' e C')).toBe(raw('C D E') + ' e Dó')
    expect(toSyllabic('Am G F E7. A "cadência andaluza"')).toBe('Lám Sol Fá Mi7. A "cadência andaluza"')
  })
  it('é idempotente', () => {
    const s = toSyllabic('C – E7 – Am – A7 – Dm – G7 – C')
    expect(toSyllabic(s)).toBe(s)
  })
  it('lê respostas em sílabas', () => {
    expect(toLetters('Lám')).toBe('Am')
    expect(toLetters('fá#m7')).toBe('F#m7')
    expect(toLetters('Sib maior')).toBe('Bb maior')
    expect(toLetters('dó ré mi fá sol lá si')).toBe('C D E F G A B')
    expect(toLetters('do re mi fa sol la si')).toBe('C D E F G A B')
    expect(toLetters('mixolídio')).toBe('mixolídio')
    expect(toLetters('D dórico')).toBe('D dórico')
    expect(toLetters('Am7')).toBe('Am7')
  })
})
