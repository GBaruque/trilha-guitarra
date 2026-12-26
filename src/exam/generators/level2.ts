import { parseNote, pcOf, STANDARD_TUNING, mod12 } from '../../theory/notes'
import {
  bluesChord,
  MINOR_PENTATONIC,
  pentatonicShape,
  sameChord,
  shapeFretRange,
  spellScale,
  twelveBarChords,
} from '../../theory/scales'
import { distinct, int, pick, type Rng } from '../rng'
import type { ExamBlock, Question } from '../types'
import { normDegree, numbersIn, parseNumber, samePositions, spellEq } from './common'
import { blockA1, blockB1, blockC1 } from './level1'

export const MINOR_KEYS = ['A', 'E', 'D', 'G', 'C', 'F', 'B', 'F#', 'C#', 'G#', 'Bb', 'Eb']
export const BLUES_KEYS = ['A', 'E', 'G', 'C', 'D', 'F', 'Bb', 'B', 'Eb']

// ---------- Bloco A: pentatônica ----------

export function qPentaNotes(rng: Rng, id: string, key = pick(rng, MINOR_KEYS)): Question {
  const notes = spellScale(key, MINOR_PENTATONIC)
  return {
    id,
    block: 'A',
    prompt: `Escreva as 5 notas da pentatônica menor de ${key}m, a partir da tônica, com a grafia correta.`,
    timeLimitSec: 40,
    input: { kind: 'texts', labels: MINOR_PENTATONIC.map((d) => d.label) },
    check: (r) => !!r.texts && notes.every((n, i) => spellEq(r.texts![i], n)),
    expected: notes.join(' '),
  }
}

export function blockA2(rng: Rng, n = 15): ExamBlock {
  // garante tons com sustenido e com bemol
  const forced = ['F#', 'Bb']
  const qs = distinct(
    n,
    () => qPentaNotes(rng, '', forced.shift() ?? pick(rng, MINOR_KEYS)),
    (q) => q.prompt,
    n * 200,
  )
  // há só 12 tons: completa com repetidos se necessário
  while (qs.length < n) qs.push(qPentaNotes(rng, ''))
  return { id: 'A', title: 'Pentatônica', questions: qs.map((q, i) => ({ ...q, id: `2A-${i}` })) }
}

// ---------- Bloco B: formas ----------

function shapeBoard(keyPc: number, shape: number) {
  const notes = pentatonicShape(keyPc, shape)
  const [lo, hi] = shapeFretRange(notes)
  return { notes, fromFret: Math.max(0, lo - 2), toFret: Math.max(hi + 2, 12) }
}

export function qMarkRoots(rng: Rng, id: string): Question {
  const key = pick(rng, MINOR_KEYS)
  const shape = int(rng, 1, 5)
  const { notes, fromFret, toFret } = shapeBoard(pcOf(parseNote(key)!), shape)
  const roots = notes.filter((n) => n.isRoot).map((n) => ({ string: n.string, fret: n.fret }))
  return {
    id,
    block: 'B',
    prompt: `Esta é a forma ${shape} da pentatônica de ${key}m. Marque todas as tônicas (${key}) dentro dela.`,
    timeLimitSec: 25,
    input: { kind: 'fretboard' },
    fretboard: {
      fromFret,
      toFret,
      marks: notes.map((n) => ({ string: n.string, fret: n.fret })),
      selectable: true,
    },
    check: (r) => samePositions(r.positions, roots),
    expected: roots.map((p) => `corda ${p.string} casa ${p.fret}`).join(', '),
  }
}

export function qDegreeAt(rng: Rng, id: string): Question {
  const key = pick(rng, MINOR_KEYS)
  const shape = int(rng, 1, 5)
  const { notes, fromFret, toFret } = shapeBoard(pcOf(parseNote(key)!), shape)
  const target = pick(rng, notes)
  return {
    id,
    block: 'B',
    prompt: `Forma ${shape} de ${key}m. Qual é o grau da nota destacada? (1, b3, 4, 5 ou b7)`,
    timeLimitSec: 20,
    input: { kind: 'text', placeholder: 'grau' },
    fretboard: {
      fromFret,
      toFret,
      marks: notes.map((n) => ({ string: n.string, fret: n.fret })),
      point: { string: target.string, fret: target.fret },
    },
    check: (r) => normDegree(r.text) === target.degree,
    expected: target.degree,
  }
}

export function qShape1Root(rng: Rng, id: string): Question {
  const key = pick(rng, MINOR_KEYS)
  const fret = mod12(pcOf(parseNote(key)!) - STANDARD_TUNING[6])
  const answers = fret === 0 ? [0, 12] : [fret, fret + 12].filter((f) => f <= 22)
  return {
    id,
    block: 'B',
    prompt: `Na forma 1 de ${key}m, em que casa da corda 6 fica a tônica? (sem diagrama)`,
    timeLimitSec: 15,
    input: { kind: 'text', placeholder: 'casa' },
    check: (r) => answers.includes(parseNumber(r.text) ?? -1),
    expected: answers.join(' ou '),
  }
}

export function blockB2(rng: Rng, n = 15): ExamBlock {
  const makers = [qMarkRoots, qMarkRoots, qDegreeAt, qDegreeAt, qShape1Root]
  const qs = distinct(n, () => pick(rng, makers)(rng, ''), (q) => q.prompt + q.expected)
  return { id: 'B', title: 'Formas', questions: qs.map((q, i) => ({ ...q, id: `2B-${i}` })) }
}

// ---------- Bloco C: blues ----------

export function qWrite12(rng: Rng, id: string): Question {
  const key = pick(rng, BLUES_KEYS)
  const quick = rng() < 0.5
  const chords = twelveBarChords(key, quick)
  return {
    id,
    block: 'C',
    prompt: `Escreva os 12 compassos de um blues em ${key}, ${quick ? 'COM' : 'SEM'} quick change, usando acordes com sétima (ex.: A7).`,
    timeLimitSec: 120,
    input: { kind: 'texts', labels: chords.map((_, i) => `${i + 1}`) },
    check: (r) => !!r.texts && chords.every((c, i) => sameChord(r.texts![i] ?? '', c)),
    expected: chords.join(' | '),
  }
}

export function qWhichChord(rng: Rng, id: string): Question {
  const key = pick(rng, BLUES_KEYS)
  const deg = pick(rng, ['IV', 'V'] as const)
  const chord = bluesChord(key, deg)
  return {
    id,
    block: 'C',
    prompt: `Num blues em ${key}, qual é o acorde do grau ${deg}? (com sétima)`,
    timeLimitSec: 20,
    input: { kind: 'text', placeholder: 'acorde' },
    check: (r) => sameChord(r.text ?? '', chord),
    expected: chord,
  }
}

export function qBarOf(rng: Rng, id: string): Question {
  const key = pick(rng, BLUES_KEYS)
  const quick = rng() < 0.5
  const bar = int(rng, 1, 12)
  const chord = twelveBarChords(key, quick)[bar - 1]
  return {
    id,
    block: 'C',
    prompt: `Blues em ${key} ${quick ? 'com' : 'sem'} quick change: que acorde toca no compasso ${bar}?`,
    timeLimitSec: 20,
    input: { kind: 'text', placeholder: 'acorde' },
    check: (r) => sameChord(r.text ?? '', chord),
    expected: chord,
  }
}

export function qTurnaround(_rng: Rng, id: string): Question {
  return {
    id,
    block: 'C',
    prompt: 'Em quais compassos do blues de 12 compassos fica o turnaround? (escreva os números)',
    timeLimitSec: 20,
    input: { kind: 'text', placeholder: 'ex.: 3 e 4' },
    check: (r) => numbersIn(r.text).sort((a, b) => a - b).join(',') === '11,12',
    expected: '11 e 12',
  }
}

export function qFirstV(_rng: Rng, id: string): Question {
  return {
    id,
    block: 'C',
    prompt: 'Em que compasso o acorde V aparece pela primeira vez no blues de 12 compassos?',
    timeLimitSec: 15,
    input: { kind: 'text', placeholder: 'compasso' },
    check: (r) => parseNumber(r.text) === 9,
    expected: '9',
  }
}

export function blockC2(rng: Rng, n = 10): ExamBlock {
  const qs: Question[] = [qWrite12(rng, ''), qWrite12(rng, ''), qTurnaround(rng, ''), qFirstV(rng, '')]
  const more = distinct(n - qs.length, () => pick(rng, [qWhichChord, qBarOf])(rng, ''), (q) => q.prompt)
  return { id: 'C', title: 'Blues', questions: [...qs, ...more].map((q, i) => ({ ...q, id: `2C-${i}` })) }
}

// ---------- Bloco D: percepção ----------

export function qHearChange(rng: Rng, id: string): Question {
  const key = pick(rng, BLUES_KEYS)
  const quick = rng() < 0.5
  return {
    id,
    block: 'D',
    prompt: 'Ouça o blues (4 cliques de contagem antes). Em que compasso o acorde muda pela primeira vez?',
    timeLimitSec: 90,
    input: { kind: 'text', placeholder: 'compasso' },
    audio: { kind: 'blues', key, quickChange: quick, bpm: 100 },
    check: (r) => parseNumber(r.text) === (quick ? 2 : 5),
    expected: quick ? '2 (quick change)' : '5',
  }
}

export function qHearBend(rng: Rng, id: string): Question {
  const from = int(rng, 57, 69)
  const size = pick(rng, [1, 2])
  return {
    id,
    block: 'D',
    prompt: 'Ouça o bend. Ele subiu meio tom ou um tom?',
    timeLimitSec: 30,
    input: { kind: 'choice', options: ['meio tom', 'um tom'] },
    audio: { kind: 'bend', fromMidi: from, toMidi: from + size },
    check: (r) => r.choice === size - 1,
    expected: size === 1 ? 'meio tom' : 'um tom',
  }
}

export function blockD2(rng: Rng, n = 10): ExamBlock {
  const nChange = Math.round(n * 0.4)
  const qs = [
    ...Array.from({ length: nChange }, () => qHearChange(rng, '')),
    ...Array.from({ length: n - nChange }, () => qHearBend(rng, '')),
  ]
  return { id: 'D', title: 'Percepção', questions: qs.map((q, i) => ({ ...q, id: `2D-${i}` })) }
}

/** 20% da prova cobre o nível 1. */
export function reviewBlockFromL1(rng: Rng, n: number): ExamBlock {
  const a = blockA1(rng, Math.ceil(n * 0.4)).questions
  const b = blockB1(rng, Math.ceil(n * 0.35)).questions
  const c = blockC1(rng, n - Math.ceil(n * 0.4) - Math.ceil(n * 0.35), false).questions
  return {
    id: 'R',
    title: 'Revisão do nível 1',
    questions: [...a, ...b, ...c].map((q, i) => ({ ...q, block: 'R', id: `2R-${i}` })),
  }
}

export function level2Blocks(rng: Rng): ExamBlock[] {
  const main = [blockA2(rng), blockB2(rng), blockC2(rng), blockD2(rng)]
  const total = main.reduce((s, b) => s + b.questions.length, 0)
  // revisão = 20% do total final: r = 0.25 * principal
  return [...main, reviewBlockFromL1(rng, Math.round(total * 0.25))]
}
