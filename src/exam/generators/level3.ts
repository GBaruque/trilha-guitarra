import { formatNote, parseNote } from '../../theory/notes'
import {
  chordEquals,

  chordName,
  chordNotes,
  CHORD_FORMULAS,
  DEGREES,
  EAR_INTERVALS,
  harmonicField,
  INTERVALS,
  intervalBetween,
  keySignature,
  majorScale,
  noteAbove,
  parseIntervalName,
  progression,
  PROGRESSIONS,
  relativeMinor,
  type ChordQuality,
} from '../../theory/harmony'
import { distinct, int, pick, shuffle, type Rng } from '../rng'
import type { ExamBlock, Question } from '../types'
import { norm, spellEq } from './common'
import { blockA1, blockB1 } from './level1'
import { blockA2, blockB2, blockC2 } from './level2'

const ROOTS = ['C', 'C#', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
/** tons maiores com até 5 acidentes */
export const KEYS3 = ['C', 'G', 'D', 'A', 'E', 'B', 'F', 'Bb', 'Eb', 'Ab', 'Db']

// ---------- A: intervalos ----------

export function qNoteAtInterval(rng: Rng, id: string): Question {
  let root = pick(rng, ROOTS)
  let iv = pick(rng, INTERVALS.slice(0, -1))
  let ans = noteAbove(root, iv)
  // evita respostas com dobrado sustenido/bemol
  for (let k = 0; Math.abs(ans.accidental) > 1 && k < 50; k++) {
    root = pick(rng, ROOTS)
    iv = pick(rng, INTERVALS.slice(0, -1))
    ans = noteAbove(root, iv)
  }
  const expected = formatNote(ans)
  return {
    id,
    block: 'A',
    prompt: `Que nota está uma ${iv.label} (${iv.name}) acima de ${root}? Grafia exata.`,
    timeLimitSec: 20,
    input: { kind: 'text', placeholder: 'nota' },
    check: (r) => spellEq(r.text, expected),
    expected,
  }
}

export function qNameInterval(rng: Rng, id: string): Question {
  let a = pick(rng, ROOTS)
  let iv = pick(rng, INTERVALS.slice(0, -1))
  let b = noteAbove(a, iv)
  for (let k = 0; Math.abs(b.accidental) > 1 && k < 50; k++) {
    a = pick(rng, ROOTS)
    iv = pick(rng, INTERVALS.slice(0, -1))
    b = noteAbove(a, iv)
  }
  const bn = formatNote(b)
  return {
    id,
    block: 'A',
    prompt: `Qual é o intervalo de ${a} subindo até ${bn}? (ex.: 3M, 5J, 2A ou "terça maior")`,
    timeLimitSec: 20,
    input: { kind: 'text', placeholder: 'intervalo' },
    check: (r) => parseIntervalName(r.text ?? '') === intervalBetween(a, bn)?.name,
    expected: `${iv.name} (${iv.label})`,
  }
}

export function blockA3(rng: Rng, n = 20): ExamBlock {
  const qs = distinct(n, () => (rng() < 0.5 ? qNoteAtInterval : qNameInterval)(rng, ''), (q) => q.prompt)
  return { id: 'A', title: 'Intervalos', questions: qs.map((q, i) => ({ ...q, id: `3A-${i}` })) }
}

// ---------- B: escalas e tonalidades ----------

export function qWriteMajor(rng: Rng, id: string): Question {
  const key = pick(rng, KEYS3)
  const notes = majorScale(key)
  return {
    id,
    block: 'B',
    prompt: `Escreva a escala de ${key} maior, do 1º ao 7º grau, com a grafia correta.`,
    timeLimitSec: 45,
    input: { kind: 'texts', labels: ['1', '2', '3', '4', '5', '6', '7'] },
    check: (r) => !!r.texts && notes.every((n, i) => spellEq(r.texts![i], n)),
    expected: notes.join(' '),
  }
}

export function parseSignature(s: string | undefined): number | null {
  const t = norm(s ?? '')
  if (/^0$|^nenhum|^zero|^sem/.test(t)) return 0
  const m = /^(\d)\s*(#|sustenidos?|b|bemois|bemol)$/.exec(t)
  if (!m) return null
  return Number(m[1]) * (m[2].startsWith('b') ? -1 : 1)
}

export function qSignature(rng: Rng, id: string): Question {
  const key = pick(rng, KEYS3)
  const n = keySignature(key)
  const expected = n === 0 ? '0' : `${Math.abs(n)} ${n > 0 ? 'sustenido' : 'bemol'}${Math.abs(n) > 1 ? (n > 0 ? 's' : ' (bemóis)') : ''}`
  return {
    id,
    block: 'B',
    prompt: `Quantos acidentes tem a armadura de ${key} maior? (ex.: 3#, 2b ou 0)`,
    timeLimitSec: 20,
    input: { kind: 'text', placeholder: 'ex.: 3#' },
    check: (r) => parseSignature(r.text) === n,
    expected: n === 0 ? '0' : `${Math.abs(n)}${n > 0 ? '#' : 'b'} (${expected})`,
  }
}

export function qRelative(rng: Rng, id: string): Question {
  const key = pick(rng, KEYS3)
  const rel = relativeMinor(key)
  return {
    id,
    block: 'B',
    prompt: `Qual é a relativa menor de ${key} maior?`,
    timeLimitSec: 20,
    input: { kind: 'text', placeholder: 'ex.: Em' },
    check: (r) => chordEquals(r.text ?? '', `${rel}m`) || spellEq(r.text, rel),
    expected: `${rel}m`,
  }
}

export function blockB3(rng: Rng, n = 15): ExamBlock {
  const qs = distinct(n, () => pick(rng, [qWriteMajor, qWriteMajor, qSignature, qRelative])(rng, ''), (q) => q.prompt, n * 100)
  while (qs.length < n) qs.push(qSignature(rng, ''))
  return { id: 'B', title: 'Escalas e tonalidades', questions: qs.map((q, i) => ({ ...q, id: `3B-${i}` })) }
}

// ---------- C: acordes ----------

const QUALITIES: ChordQuality[] = ['maj', 'min', 'dim', 'aug', 'sus2', 'sus4', 'add9']
const TRIADS: ChordQuality[] = ['maj', 'min', 'dim', 'aug']
const CHORD_ROOTS = ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'Bb', 'Eb', 'F#', 'Ab', 'C#']

const okNotes = (notes: string[]) => notes.every((n) => Math.abs(parseNote(n)!.accidental) <= 1)

export function qChordNotes(rng: Rng, id: string): Question {
  let root = pick(rng, CHORD_ROOTS)
  let q = pick(rng, QUALITIES)
  let notes = chordNotes(root, q)
  for (let k = 0; !okNotes(notes) && k < 50; k++) {
    root = pick(rng, CHORD_ROOTS)
    q = pick(rng, QUALITIES)
    notes = chordNotes(root, q)
  }
  const labels = ['1', ...CHORD_FORMULAS[q].intervals.map((iv) => (iv === '2M' && q === 'add9' ? '9' : iv.slice(0, 1)))]
  return {
    id,
    block: 'C',
    prompt: `Escreva as notas de ${chordName(root, q)} (${CHORD_FORMULAS[q].label}), na ordem dos graus.`,
    timeLimitSec: 30,
    input: { kind: 'texts', labels },
    check: (r) => !!r.texts && notes.every((n, i) => spellEq(r.texts![i], n)),
    expected: notes.join(' '),
  }
}

export function qNameChord(rng: Rng, id: string): Question {
  let root = pick(rng, CHORD_ROOTS)
  let q = pick(rng, TRIADS)
  let notes = chordNotes(root, q)
  for (let k = 0; !okNotes(notes) && k < 50; k++) {
    root = pick(rng, CHORD_ROOTS)
    q = pick(rng, TRIADS)
    notes = chordNotes(root, q)
  }
  // apresenta numa inversão sorteada
  const inv = int(rng, 0, 2)
  const shown = [...notes.slice(inv), ...notes.slice(0, inv)]
  const name = chordName(root, q)
  return {
    id,
    block: 'C',
    prompt: `Que acorde formam as notas ${shown.join(' – ')} (do grave para o agudo)? Escreva a cifra (ex.: F#m, Bdim, Caug).`,
    timeLimitSec: 25,
    input: { kind: 'text', placeholder: 'cifra' },
    check: (r) => chordEquals(r.text ?? '', inv === 0 ? name : `${name}/${shown[0]}`),
    expected: inv === 0 ? name : `${name} (ou ${name}/${shown[0]}, na ${inv}ª inversão)`,
  }
}

export function blockC3(rng: Rng, n = 15): ExamBlock {
  const qs = distinct(n, () => (rng() < 0.55 ? qChordNotes : qNameChord)(rng, ''), (q) => q.prompt)
  return { id: 'C', title: 'Acordes', questions: qs.map((q, i) => ({ ...q, id: `3C-${i}` })) }
}

// ---------- D: campo harmônico ----------

export function qWriteField(rng: Rng, id: string): Question {
  const key = pick(rng, KEYS3)
  const field = harmonicField(key)
  return {
    id,
    block: 'D',
    prompt: `Escreva o campo harmônico de ${key} maior (tríades), do I ao vii°.`,
    timeLimitSec: 60,
    input: { kind: 'texts', labels: [...DEGREES] },
    check: (r) => !!r.texts && field.every((c, i) => chordEquals(r.texts![i] ?? '', c)),
    expected: field.join(' '),
  }
}

export function qTranspose(rng: Rng, id: string): Question {
  const p = pick(rng, PROGRESSIONS)
  const from = pick(rng, KEYS3)
  let to = pick(rng, KEYS3)
  while (to === from) to = pick(rng, KEYS3)
  const src = progression(from, p.degrees)
  const dst = progression(to, p.degrees)
  return {
    id,
    block: 'D',
    prompt: `Transponha a progressão ${src.join(' – ')} (tom de ${from}) para o tom de ${to}.`,
    timeLimitSec: 50,
    input: { kind: 'texts', labels: ['1º', '2º', '3º', '4º'] },
    check: (r) => !!r.texts && dst.every((c, i) => chordEquals(r.texts![i] ?? '', c)),
    expected: dst.join(' '),
  }
}

const normRoman = (s: string | undefined) => (s ?? '').trim().replace(/[°º]|dim$/i, '').toLowerCase()

export function qDegreeOf(rng: Rng, id: string): Question {
  const key = pick(rng, KEYS3)
  const field = harmonicField(key)
  const i = int(rng, 1, 6)
  return {
    id,
    block: 'D',
    prompt: `No tom de ${key} maior, qual é o grau do acorde ${field[i]}? (em algarismos romanos)`,
    timeLimitSec: 20,
    input: { kind: 'text', placeholder: 'ex.: vi' },
    check: (r) => normRoman(r.text) === normRoman(DEGREES[i]),
    expected: DEGREES[i],
  }
}

export function blockD3(rng: Rng, n = 15): ExamBlock {
  const qs = distinct(n, () => pick(rng, [qWriteField, qTranspose, qDegreeOf, qDegreeOf])(rng, ''), (q) => q.prompt)
  return { id: 'D', title: 'Campo harmônico', questions: qs.map((q, i) => ({ ...q, id: `3D-${i}` })) }
}

// ---------- E: percepção ----------

export function qHearInterval(rng: Rng, id: string): Question {
  const iv = pick(rng, EAR_INTERVALS)
  const from = int(rng, 52, 64)
  return {
    id,
    block: 'E',
    prompt: 'Ouça as duas notas (a segunda é mais aguda). Qual é o intervalo? (ex.: 3M, 5J, 4A)',
    timeLimitSec: 30,
    input: { kind: 'text', placeholder: 'intervalo' },
    audio: { kind: 'interval', fromMidi: from, toMidi: from + iv.semitones },
    // de ouvido não há grafia: 4A e 5d valem igual
    check: (r) => {
      const n = parseIntervalName(r.text ?? '')
      const got = INTERVALS.find((x) => x.name === n)
      return !!got && got.semitones === iv.semitones
    },
    expected: `${iv.name} (${iv.label})`,
  }
}

export function qHearTriad(rng: Rng, id: string): Question {
  const q = pick(rng, ['maj', 'min'] as const)
  const root = int(rng, 48, 59)
  return {
    id,
    block: 'E',
    prompt: 'Ouça o acorde. Ele é maior ou menor?',
    timeLimitSec: 20,
    input: { kind: 'choice', options: ['maior', 'menor'] },
    audio: { kind: 'chord', midis: [root, root + (q === 'maj' ? 4 : 3), root + 7] },
    check: (r) => r.choice === (q === 'maj' ? 0 : 1),
    expected: q === 'maj' ? 'maior' : 'menor',
  }
}

export function qHearProgression(rng: Rng, id: string): Question {
  const p = pick(rng, PROGRESSIONS)
  const key = pick(rng, ['C', 'G', 'D', 'A', 'E', 'F'])
  const options = shuffle(rng, PROGRESSIONS.map((x) => x.name))
  return {
    id,
    block: 'E',
    prompt: 'Ouça a progressão de 4 acordes (o primeiro dá a referência de tom só se for o I). Qual é?',
    timeLimitSec: 60,
    input: { kind: 'choice', options },
    audio: { kind: 'progression', chords: progression(key, p.degrees), bpm: 80 },
    check: (r) => r.choice !== undefined && options[r.choice] === p.name,
    expected: p.name,
  }
}

export function blockE3(rng: Rng, n = 15): ExamBlock {
  const nInt = Math.round(n * 0.47)
  const nTri = Math.round(n * 0.27)
  const qs = [
    ...Array.from({ length: nInt }, () => qHearInterval(rng, '')),
    ...Array.from({ length: nTri }, () => qHearTriad(rng, '')),
    ...Array.from({ length: n - nInt - nTri }, () => qHearProgression(rng, '')),
  ]
  return { id: 'E', title: 'Percepção', questions: qs.map((q, i) => ({ ...q, id: `3E-${i}` })) }
}

export function reviewBlock3(rng: Rng, n: number): ExamBlock {
  const parts = [blockA1(rng, 4), blockB1(rng, 4), blockA2(rng, 4), blockB2(rng, 4), blockC2(rng, 4)]
  const pool = shuffle(rng, parts.flatMap((b) => b.questions))
  return { id: 'R', title: 'Revisão dos níveis 1 e 2', questions: pool.slice(0, n).map((q, i) => ({ ...q, block: 'R', id: `3R-${i}` })) }
}

export function level3Blocks(rng: Rng): ExamBlock[] {
  const main = [blockA3(rng), blockB3(rng), blockC3(rng), blockD3(rng), blockE3(rng)]
  const total = main.reduce((s, b) => s + b.questions.length, 0)
  return [...main, reviewBlock3(rng, Math.round(total * 0.25))]
}

