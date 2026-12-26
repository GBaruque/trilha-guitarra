import { FLAT_NAMES, fretsOf, mod12, NATURAL_PCS, parseNote, pcAt, pcOf, SHARP_NAMES, sameSpelling } from '../../theory/notes'
import { distinct, int, pick, type Rng } from '../rng'
import type { ExamBlock, Question } from '../types'
import { norm, parseNumber, samePositions, soundEq } from './common'
import { beatsOf, DICTATION_CELLS, fig, FIGURES } from './rhythm'

const NOTE_OPTIONS_TEXT = 'Escreva a nota (ex.: F#, Bb).'

// ---------- Bloco A: notas no braço ----------

export function qNoteAt(rng: Rng, id: string): Question {
  const string = pick(rng, [6, 5])
  const fret = int(rng, 0, 12)
  const pc = pcAt({ string, fret })
  const names = SHARP_NAMES[pc] === FLAT_NAMES[pc] ? SHARP_NAMES[pc] : `${SHARP_NAMES[pc]} ou ${FLAT_NAMES[pc]}`
  return {
    id,
    block: 'A',
    prompt: `Que nota soa na corda ${string}, casa ${fret}? ${NOTE_OPTIONS_TEXT}`,
    timeLimitSec: 15,
    input: { kind: 'text', placeholder: 'nota' },
    fretboard: { fromFret: 0, toFret: 12, point: { string, fret } },
    check: (r) => soundEq(r.text, SHARP_NAMES[pc]),
    expected: names,
  }
}

export function qFindNote(rng: Rng, id: string): Question {
  const pc = pick(rng, NATURAL_PCS)
  const name = SHARP_NAMES[pc]
  const expected = [6, 5].flatMap((string) => fretsOf(pc, string, 12).map((fret) => ({ string, fret })))
  return {
    id,
    block: 'A',
    prompt: `Marque todas as posições de ${name} nas cordas 6 e 5, da casa 0 à 12.`,
    timeLimitSec: 25,
    input: { kind: 'fretboard' },
    fretboard: { fromFret: 0, toFret: 12, strings: [6, 5], selectable: true },
    check: (r) => samePositions(r.positions, expected),
    expected: expected.map((p) => `corda ${p.string} casa ${p.fret}`).join(', '),
  }
}

export function blockA1(rng: Rng, n = 20): ExamBlock {
  const nFind = Math.round(n * 0.3)
  const named = distinct(n - nFind, () => qNoteAt(rng, ''), (q) => q.prompt)
  const finds = distinct(nFind, () => qFindNote(rng, ''), (q) => q.prompt)
  const questions = [...named, ...finds].map((q, i) => ({ ...q, id: `1A-${i}` }))
  return { id: 'A', title: 'Notas no braço', questions }
}

// ---------- Bloco B: tom, semitom e enarmonia ----------

const ALL_SPELLINGS = ['C', 'C#', 'Db', 'D', 'D#', 'Eb', 'E', 'F', 'F#', 'Gb', 'G', 'G#', 'Ab', 'A', 'A#', 'Bb', 'B']
const ENHARMONIC_ASKS = ['C#', 'Db', 'D#', 'Eb', 'F#', 'Gb', 'G#', 'Ab', 'A#', 'Bb', 'E#', 'Fb', 'B#', 'Cb']

export function qStep(rng: Rng, id: string): Question {
  const from = pick(rng, ALL_SPELLINGS)
  const size = pick(rng, [1, 2])
  const dir = pick(rng, [1, -1])
  const target = mod12(pcOf(parseNote(from)!) + size * dir)
  const sizeTxt = size === 1 ? 'meio tom' : '1 tom'
  return {
    id,
    block: 'B',
    prompt: `Qual nota está ${sizeTxt} ${dir > 0 ? 'acima' : 'abaixo'} de ${from}?`,
    timeLimitSec: 20,
    input: { kind: 'text', placeholder: 'nota' },
    check: (r) => soundEq(r.text, SHARP_NAMES[target]),
    expected: SHARP_NAMES[target] === FLAT_NAMES[target] ? SHARP_NAMES[target] : `${SHARP_NAMES[target]} ou ${FLAT_NAMES[target]}`,
  }
}

export function qSemitones(rng: Rng, id: string): Question {
  const a = pick(rng, ALL_SPELLINGS)
  let b = pick(rng, ALL_SPELLINGS)
  while (soundEq(b, a)) b = pick(rng, ALL_SPELLINGS)
  const n = mod12(pcOf(parseNote(b)!) - pcOf(parseNote(a)!))
  return {
    id,
    block: 'B',
    prompt: `Quantos semitons há de ${a} subindo até o ${b} mais próximo?`,
    timeLimitSec: 20,
    input: { kind: 'text', placeholder: 'número' },
    check: (r) => parseNumber(r.text) === n,
    expected: String(n),
  }
}

export function qEnharmonic(rng: Rng, id: string): Question {
  const from = pick(rng, ENHARMONIC_ASKS)
  const pc = pcOf(parseNote(from)!)
  const alt = [SHARP_NAMES[pc], FLAT_NAMES[pc]].find((n) => !sameSpelling(n, from)) ?? SHARP_NAMES[pc]
  return {
    id,
    block: 'B',
    prompt: `Escreva ${from} de outra forma (mesmo som, outro nome).`,
    timeLimitSec: 20,
    input: { kind: 'text', placeholder: 'nota' },
    check: (r) => soundEq(r.text, from) && !sameSpelling(r.text!.trim(), from),
    expected: alt,
  }
}

export function blockB1(rng: Rng, n = 15): ExamBlock {
  const makers = [qStep, qStep, qSemitones, qEnharmonic]
  const qs = distinct(n, () => pick(rng, makers)(rng, ''), (q) => q.prompt)
  return { id: 'B', title: 'Tom, semitom e enarmonia', questions: qs.map((q, i) => ({ ...q, id: `1B-${i}` })) }
}

// ---------- Bloco C: ritmo ----------

const SOUND_FIGS = FIGURES.filter((f) => !f.rest)
const label = (id: string) => fig(id).label

export function qSum(rng: Rng, id: string): Question {
  const count = int(rng, 2, 4)
  const ids = Array.from({ length: count }, () => pick(rng, FIGURES.filter((f) => f.beats <= 2)).id)
  const total = beatsOf(ids)
  return {
    id,
    block: 'C',
    prompt: `Quantos tempos (em semínimas) duram juntas: ${ids.map(label).join(' + ')}?`,
    timeLimitSec: 30,
    input: { kind: 'text', placeholder: 'ex.: 2,5' },
    check: (r) => parseNumber(r.text) === total,
    expected: String(total).replace('.', ','),
  }
}

export function qHowMany(rng: Rng, id: string): Question {
  const big = pick(rng, SOUND_FIGS.slice(0, 3))
  const small = pick(rng, SOUND_FIGS.filter((f) => f.beats < big.beats))
  const n = big.beats / small.beats
  return {
    id,
    block: 'C',
    prompt: `Quantas ${small.label}s cabem em uma ${big.label}?`,
    timeLimitSec: 20,
    input: { kind: 'text', placeholder: 'número' },
    check: (r) => parseNumber(r.text) === n,
    expected: String(n),
  }
}

export function qComplete(rng: Rng, id: string): Question {
  // monta um compasso 4/4 faltando exatamente uma figura de som
  const missing = pick(rng, SOUND_FIGS.filter((f) => f.beats <= 2))
  let rest = 4 - missing.beats
  const given: string[] = []
  while (rest > 0) {
    const options = FIGURES.filter((f) => f.beats <= rest && f.beats >= 0.5)
    const f = pick(rng, options.length ? options : [fig('semicolcheia')])
    given.push(f.id)
    rest -= f.beats
  }
  return {
    id,
    block: 'C',
    prompt: `Um compasso 4/4 tem: ${given.map(label).join(', ')}. Que figura única (de som) completa o compasso?`,
    timeLimitSec: 30,
    input: { kind: 'text', placeholder: 'nome da figura' },
    check: (r) => norm(r.text ?? '') === norm(missing.label),
    expected: missing.label,
  }
}

export function makeDictation(rng: Rng, bars = 2): string[] {
  const out: string[] = []
  for (let b = 0; b < bars; b++) {
    let left = 4
    while (left > 0) {
      const cell = pick(rng, DICTATION_CELLS.filter((c) => beatsOf(c) <= left))
      out.push(...cell)
      left -= beatsOf(cell)
    }
  }
  return out
}

export function qDictation(rng: Rng, id: string): Question {
  const figures = makeDictation(rng, 2)
  const options = ['minima', 'seminima', 'colcheia', 'semicolcheia', 'p-seminima', 'p-colcheia'].map((v) => ({
    value: v,
    label: label(v),
  }))
  return {
    id,
    block: 'C',
    prompt: 'Ditado rítmico: ouça os 2 compassos (4/4, depois de 4 cliques de contagem) e monte a sequência de figuras. Você pode ouvir até 3 vezes.',
    timeLimitSec: 120,
    input: { kind: 'sequence', options, maxLen: 24 },
    audio: { kind: 'rhythm', figures, bpm: 80 },
    check: (r) => !!r.sequence && r.sequence.join(',') === figures.join(','),
    expected: figures.map(label).join(', '),
  }
}

export function blockC1(rng: Rng, n = 10, withDictation = true): ExamBlock {
  const nDict = withDictation ? 2 : 0
  const makers = [qSum, qHowMany, qComplete]
  const qs = distinct(n - nDict, () => pick(rng, makers)(rng, ''), (q) => q.prompt)
  for (let i = 0; i < nDict; i++) qs.push(qDictation(rng, ''))
  return { id: 'C', title: 'Ritmo', questions: qs.map((q, i) => ({ ...q, id: `1C-${i}` })) }
}

export function level1Blocks(rng: Rng): ExamBlock[] {
  return [blockA1(rng), blockB1(rng), blockC1(rng)]
}
