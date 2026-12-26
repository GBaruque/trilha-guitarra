import { describe, expect, it } from 'vitest'
import { findMode, modeForDegree, modeScale, MODES, parentMajor } from './modes'

describe('modos', () => {
  const m = (id: string) => MODES.find((x) => x.id === id)!
  it('escalas com grafia', () => {
    expect(modeScale('D', m('dorico'))).toEqual(['D', 'E', 'F', 'G', 'A', 'B', 'C'])
    expect(modeScale('A', m('mixolidio'))).toEqual(['A', 'B', 'C#', 'D', 'E', 'F#', 'G'])
    expect(modeScale('F', m('lidio'))).toEqual(['F', 'G', 'A', 'B', 'C', 'D', 'E'])
    expect(modeScale('E', m('frigio'))).toEqual(['E', 'F', 'G', 'A', 'B', 'C', 'D'])
  })
  it('escala maior de origem', () => {
    expect(parentMajor('D', m('dorico'))).toBe('C')
    expect(parentMajor('A', m('mixolidio'))).toBe('D')
    expect(parentMajor('F#', m('eolio'))).toBe('A')
    expect(parentMajor('Bb', m('lidio'))).toBe('F')
    expect(parentMajor('B', m('locrio'))).toBe('C')
  })
  it('lê nomes', () => {
    expect(findMode('Dórico')?.id).toBe('dorico')
    expect(findMode('modo mixolídio')?.id).toBe('mixolidio')
    expect(findMode('jônico')?.id).toBe('jonio')
    expect(findMode('xyz')).toBeUndefined()
  })
  it('modo por grau', () => {
    expect(modeForDegree('C', 1)).toMatchObject({ chord: 'Dm7', root: 'D' })
    expect(modeForDegree('G', 4).mode.id).toBe('mixolidio')
  })
})
