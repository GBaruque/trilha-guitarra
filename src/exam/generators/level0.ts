import { OPEN_CHORDS, openChordMarks, openChordMidis } from '../../theory/openChords'
import { pick, shuffle, type Rng } from '../rng'
import type { Question } from '../types'

export function qWhichOpenChord(rng: Rng, id: string): Question {
  const c = pick(rng, OPEN_CHORDS)
  const options = shuffle(rng, OPEN_CHORDS.map((x) => x.name))
  return {
    id,
    block: 'A',
    prompt: 'Qual acorde é este? (os números são os dedos; corda sem marca não é tocada, marca na casa 0 é corda solta)',
    timeLimitSec: 30,
    input: { kind: 'choice', options },
    fretboard: { fromFret: 0, toFret: 4, marks: openChordMarks(c) },
    check: (r) => r.choice !== undefined && options[r.choice] === c.name,
    expected: c.name,
  }
}

export function qOpenChordFinger(rng: Rng, id: string): Question {
  const c = pick(rng, OPEN_CHORDS)
  const strings = [...c.fingers].map((f, i) => ({ f, string: 6 - i, fret: c.frets[i] })).filter((x) => x.f !== '-')
  const s = pick(rng, strings)
  return {
    id,
    block: 'A',
    prompt: `No acorde ${c.name} aberto, qual dedo fica na corda ${s.string}, e em qual casa? (responda dedo e casa, ex.: 2 e 3)`,
    timeLimitSec: 30,
    input: { kind: 'texts', labels: ['dedo', 'casa'] },
    check: (r) => Number(r.texts?.[0]) === Number(s.f) && Number(r.texts?.[1]) === Number(s.fret),
    expected: `${s.f} ${s.fret}`,
  }
}

export function qHearMajorMinorOpen(rng: Rng, id: string): Question {
  const pair = pick(rng, [['E', 'Em'], ['A', 'Am']])
  const name = pick(rng, pair)
  const c = OPEN_CHORDS.find((x) => x.name === name)!
  return {
    id,
    block: 'B',
    prompt: `Ouça o acorde. É ${pair[0]} ou ${pair[1]}?`,
    timeLimitSec: 20,
    input: { kind: 'choice', options: pair },
    audio: { kind: 'chord', midis: openChordMidis(c) },
    check: (r) => r.choice !== undefined && pair[r.choice] === name,
    expected: name,
  }
}
