import { OPEN_CHORDS, openChordMarks, openChordMidis } from '../../theory/openChords'
import { pick, shuffle, type Rng } from '../rng'
import type { Question } from '../types'

export function qWhichOpenChord(rng: Rng, id: string): Question {
  const c = pick(rng, OPEN_CHORDS)
  const options = shuffle(rng, OPEN_CHORDS.map((x) => x.name))
  return {
    id,
    block: 'A',
    prompt: 'Qual acorde é este? (os números são uma sugestão de dedos; corda sem marca não é tocada, marca na casa 0 é corda solta)',
    timeLimitSec: 30,
    input: { kind: 'choice', options },
    fretboard: { fromFret: 0, toFret: 4, marks: openChordMarks(c) },
    check: (r) => r.choice !== undefined && options[r.choice] === c.name,
    expected: c.name,
  }
}

/** Onde soa cada corda no acorde: casa apertada, solta ou não tocada (sem cobrar qual dedo). */
export function qOpenChordString(rng: Rng, id: string): Question {
  const c = pick(rng, OPEN_CHORDS)
  const i = pick(rng, [0, 1, 2, 3, 4, 5])
  const f = c.frets[i]
  const answer = f === 'x' ? 'x' : f
  return {
    id,
    block: 'A',
    prompt: `No acorde ${c.name} aberto, o que acontece na corda ${6 - i}? Responda o número da casa apertada, 0 para corda solta ou x se ela não é tocada.`,
    timeLimitSec: 30,
    input: { kind: 'text', placeholder: 'casa, 0 ou x' },
    check: (r) => (r.text ?? '').trim().toLowerCase() === answer,
    expected: answer === 'x' ? 'x (não é tocada)' : answer === '0' ? '0 (corda solta)' : answer,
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
