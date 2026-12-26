import { parseNote } from '../../theory/notes'
import {
  ANALYSIS_DEGREES,
  chordEquals,
  chordMidis,
  chordName,
  chordNotes,
  CHORD_FORMULAS,
  DEGREES,
  harmonicField7,
  harmonicMinorScale,
  harmonicMinorV7,
  MINOR_DEGREES,
  minorField,
  normDegreeLabel,
  type ChordQuality,
} from '../../theory/harmony'
import { distinct, int, pick, shuffle, type Rng } from '../rng'
import type { ExamBlock, Question } from '../types'
import { spellEq } from './common'
import { blockA1, blockB1 } from './level1'
import { blockA2, blockC2 } from './level2'
import { blockA3, blockC3, blockD3 } from './level3'

const KEYS = ['C', 'G', 'D', 'A', 'E', 'F', 'Bb', 'Eb']
const MINOR_KEYS = ['A', 'E', 'D', 'G', 'C', 'B', 'F#', 'F']
const SEVENTHS: ChordQuality[] = ['maj7', 'm7', 'dom7', 'm7b5', 'dim7']
const ROOTS = ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'Bb', 'Eb', 'F#', 'Ab']

// ---------- A: tétrades ----------

export function qSeventhNotes(rng: Rng, id: string): Question {
  let root = pick(rng, ROOTS)
  let q = pick(rng, SEVENTHS)
  let notes = chordNotes(root, q)
  for (let k = 0; notes.some((n) => Math.abs(parseNote(n)!.accidental) > 1) && k < 50; k++) {
    root = pick(rng, ROOTS)
    q = pick(rng, SEVENTHS)
    notes = chordNotes(root, q)
  }
  return {
    id,
    block: 'A',
    prompt: `Escreva as notas de ${chordName(root, q)} (${CHORD_FORMULAS[q].label}): 1, 3, 5 e 7.`,
    timeLimitSec: 35,
    input: { kind: 'texts', labels: ['1', '3', '5', '7'] },
    check: (r) => !!r.texts && notes.every((n, i) => spellEq(r.texts![i], n)),
    expected: notes.join(' '),
  }
}

export function qField7(rng: Rng, id: string): Question {
  const key = pick(rng, KEYS)
  const f = harmonicField7(key)
  return {
    id,
    block: 'A',
    prompt: `Escreva o campo harmônico de ${key} maior em tétrades (ex.: Cmaj7, Dm7, G7, Bm7(b5)).`,
    timeLimitSec: 75,
    input: { kind: 'texts', labels: [...DEGREES] },
    check: (r) => !!r.texts && f.every((c, i) => chordEquals(r.texts![i] ?? '', c)),
    expected: f.join(' '),
  }
}

export function qDegree7(rng: Rng, id: string): Question {
  const key = pick(rng, KEYS)
  const i = int(rng, 0, 6)
  const c = harmonicField7(key)[i]
  return {
    id,
    block: 'A',
    prompt: `Qual é a tétrade do grau ${DEGREES[i]} em ${key} maior?`,
    timeLimitSec: 25,
    input: { kind: 'text', placeholder: 'cifra' },
    check: (r) => chordEquals(r.text ?? '', c),
    expected: c,
  }
}

export function blockA4(rng: Rng, n = 15): ExamBlock {
  const qs = distinct(n, () => pick(rng, [qSeventhNotes, qSeventhNotes, qField7, qDegree7])(rng, ''), (q) => q.prompt)
  return { id: 'A', title: 'Tétrades', questions: qs.map((q, i) => ({ ...q, id: `4A-${i}` })) }
}

// ---------- B: tom menor ----------

export function qMinorField(rng: Rng, id: string): Question {
  const key = pick(rng, MINOR_KEYS)
  const f = minorField(key)
  return {
    id,
    block: 'B',
    prompt: `Escreva o campo harmônico de ${key} menor natural (tríades), do i ao bVII.`,
    timeLimitSec: 60,
    input: { kind: 'texts', labels: MINOR_DEGREES },
    check: (r) => !!r.texts && f.every((c, i) => chordEquals(r.texts![i] ?? '', c)),
    expected: f.join(' '),
  }
}

export function qHarmonicV(rng: Rng, id: string): Question {
  const key = pick(rng, MINOR_KEYS)
  const v = harmonicMinorV7(key)
  return {
    id,
    block: 'B',
    prompt: `No tom de ${key} menor, usando a escala menor harmônica, qual é o acorde do V com sétima?`,
    timeLimitSec: 25,
    input: { kind: 'text', placeholder: 'cifra' },
    check: (r) => chordEquals(r.text ?? '', v),
    expected: v,
  }
}

export function qRaisedNote(rng: Rng, id: string): Question {
  const key = pick(rng, MINOR_KEYS)
  const n = harmonicMinorScale(key)[6]
  return {
    id,
    block: 'B',
    prompt: `Qual nota da escala de ${key} menor harmônica é diferente da menor natural? (escreva a nota como fica na harmônica)`,
    timeLimitSec: 25,
    input: { kind: 'text', placeholder: 'nota' },
    check: (r) => spellEq(r.text, n),
    expected: `${n} (7º grau elevado)`,
  }
}

export function blockB4(rng: Rng, n = 10): ExamBlock {
  const qs = distinct(n, () => pick(rng, [qMinorField, qHarmonicV, qRaisedNote])(rng, ''), (q) => q.prompt, n * 100)
  while (qs.length < n) qs.push(qHarmonicV(rng, ''))
  return { id: 'B', title: 'Tom menor', questions: qs.map((q, i) => ({ ...q, id: `4B-${i}` })) }
}

// ---------- C: empréstimo modal ----------

const BORROWED = ANALYSIS_DEGREES.filter((d) => d.borrowed)
const DIATONIC = ANALYSIS_DEGREES.filter((d) => !d.borrowed)

export function qFindBorrowed(rng: Rng, id: string): Question {
  const key = pick(rng, KEYS)
  const b = pick(rng, BORROWED)
  const others = shuffle(rng, DIATONIC).slice(0, 3)
  const pos = int(rng, 1, 3)
  const seq = [DIATONIC[0], ...others.slice(0, 2)]
  seq.splice(pos, 0, b)
  const chords = seq.map((d) => d.chord(key))
  const target = b.chord(key)
  return {
    id,
    block: 'C',
    prompt: `Tom de ${key} maior: ${chords.join(' – ')}. Qual acorde é emprestado do tom menor paralelo, e qual é o grau dele? (ex.: "Bb bVII")`,
    timeLimitSec: 40,
    input: { kind: 'texts', labels: ['acorde', 'grau'] },
    check: (r) => !!r.texts && chordEquals(r.texts[0] ?? '', target) && normDegreeLabel(r.texts[1] ?? '') === normDegreeLabel(b.label),
    expected: `${target} ${b.label}`,
  }
}

export function qBorrowedChord(rng: Rng, id: string): Question {
  const key = pick(rng, KEYS)
  const b = pick(rng, BORROWED)
  const c = b.chord(key)
  return {
    id,
    block: 'C',
    prompt: `Em ${key} maior, qual acorde é o ${b.label} emprestado de ${key} menor?`,
    timeLimitSec: 25,
    input: { kind: 'text', placeholder: 'cifra' },
    check: (r) => chordEquals(r.text ?? '', c),
    expected: c,
  }
}

export function blockC4(rng: Rng, n = 10): ExamBlock {
  const qs = distinct(n, () => (rng() < 0.5 ? qFindBorrowed : qBorrowedChord)(rng, ''), (q) => q.prompt)
  return { id: 'C', title: 'Empréstimo modal', questions: qs.map((q, i) => ({ ...q, id: `4C-${i}` })) }
}

// ---------- D: análise ----------

/** Uma progressão de 8 acordes com 1 ou 2 emprestados; cada acorde vira uma questão. */
export function analysisQuestions(rng: Rng, prefix: string): Question[] {
  const key = pick(rng, KEYS)
  const nBorrow = int(rng, 1, 2)
  const degs = [DIATONIC[0], ...Array.from({ length: 7 - nBorrow }, () => pick(rng, DIATONIC.slice(1))), ...shuffle(rng, BORROWED).slice(0, nBorrow)]
  const body = shuffle(rng, degs.slice(1))
  const seq = [degs[0], ...body]
  const chords = seq.map((d) => d.chord(key))
  return seq.map((d, i) => ({
    id: `${prefix}-${i}`,
    block: 'D',
    prompt: `Análise, tom de ${key} maior: ${chords.join(' | ')}. Qual é o grau do ${i + 1}º acorde (${chords[i]})? Use minúscula para acorde menor e b para emprestados (ex.: vi, IV, bVII, iv).`,
    timeLimitSec: 25,
    input: { kind: 'text', placeholder: 'grau' },
    check: (r) => normDegreeLabel(r.text ?? '') === normDegreeLabel(d.label),
    expected: d.label,
  }))
}

export function blockD4(rng: Rng): ExamBlock {
  const qs = [...analysisQuestions(rng, 'a'), ...analysisQuestions(rng, 'b')]
  return { id: 'D', title: 'Análise', questions: qs.map((q, i) => ({ ...q, id: `4D-${i}` })) }
}

// ---------- E: percepção ----------

export function qHearSeventh(rng: Rng, id: string): Question {
  const q = pick(rng, ['maj7', 'm7', 'dom7'] as const)
  const root = pick(rng, ['C', 'D', 'E', 'F', 'G', 'A'])
  const options = ['maj7', 'm7', '7']
  return {
    id,
    block: 'E',
    prompt: 'Ouça a tétrade. Qual é: maj7, m7 ou 7 (dominante)?',
    timeLimitSec: 25,
    input: { kind: 'choice', options },
    audio: { kind: 'chord', midis: chordMidis(chordName(root, q), 48) },
    check: (r) => r.choice === ['maj7', 'm7', 'dom7'].indexOf(q),
    expected: q === 'dom7' ? '7' : q,
  }
}

const BORROW_PROGS = [
  { name: 'I – bVII – IV – I', labels: ['I', 'bVII', 'IV', 'I'] },
  { name: 'I – V – IV – I', labels: ['I', 'V', 'IV', 'I'] },
  { name: 'I – bVI – bVII – I', labels: ['I', 'bVI', 'bVII', 'I'] },
  { name: 'I – IV – iv – I', labels: ['I', 'IV', 'iv', 'I'] },
]

export function qHearBorrowed(rng: Rng, id: string): Question {
  const p = pick(rng, BORROW_PROGS)
  const key = pick(rng, ['C', 'D', 'E', 'G', 'A'])
  const chords = p.labels.map((l) => ANALYSIS_DEGREES.find((d) => d.label === l)!.chord(key))
  const options = shuffle(rng, BORROW_PROGS.map((x) => x.name))
  return {
    id,
    block: 'E',
    prompt: 'Ouça a progressão. Qual destas é?',
    timeLimitSec: 60,
    input: { kind: 'choice', options },
    audio: { kind: 'progression', chords, bpm: 80 },
    check: (r) => r.choice !== undefined && options[r.choice] === p.name,
    expected: p.name,
  }
}

export function blockE4(rng: Rng, n = 15): ExamBlock {
  const n7 = Math.round(n * 0.6)
  const qs = [...Array.from({ length: n7 }, () => qHearSeventh(rng, '')), ...Array.from({ length: n - n7 }, () => qHearBorrowed(rng, ''))]
  return { id: 'E', title: 'Percepção', questions: qs.map((q, i) => ({ ...q, id: `4E-${i}` })) }
}

export function reviewBlock4(rng: Rng, n: number): ExamBlock {
  const parts = [blockA1(rng, 3), blockB1(rng, 3), blockA2(rng, 3), blockC2(rng, 4), blockA3(rng, 4), blockC3(rng, 4), blockD3(rng, 4)]
  const pool = shuffle(rng, parts.flatMap((b) => b.questions))
  return { id: 'R', title: 'Revisão dos níveis 1 a 3', questions: pool.slice(0, n).map((q, i) => ({ ...q, block: 'R', id: `4R-${i}` })) }
}

export function level4Blocks(rng: Rng): ExamBlock[] {
  const main = [blockA4(rng), blockB4(rng), blockC4(rng), blockD4(rng), blockE4(rng)]
  const total = main.reduce((s, b) => s + b.questions.length, 0)
  return [...main, reviewBlock4(rng, Math.round(total * 0.25))]
}

