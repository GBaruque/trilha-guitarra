
import {
  ANALYSIS_DEGREES,
  chordContains,
  chordEquals,
  commonChords,
  DEGREES,
  harmonicField,
  majorScale,
  normAnalysisLabel,
  parseChord,
  secLabel,
  secondaryDominant,
  SEC_TARGETS,
} from '../../theory/harmony'
import { distinct, pick, shuffle, type Rng } from '../rng'
import type { ExamBlock, Question } from '../types'
import { parseNumber } from './common'
import { blockA3, blockD3 } from './level3'
import { blockA4, blockC4 } from './level4'
import { blockA5, blockB5, blockC5 } from './level5'

const KEYS = ['C', 'G', 'D', 'A', 'E', 'F', 'Bb', 'Eb']

// ---------- A: dominantes secundários ----------

export function qWriteSecDom(rng: Rng, id: string): Question {
  const key = pick(rng, KEYS)
  const t = pick(rng, SEC_TARGETS)
  const c = secondaryDominant(key, t)
  return {
    id,
    block: 'A',
    prompt: `Em ${key} maior, qual é o ${secLabel(t)} (dominante secundário que resolve em ${harmonicField(key)[t]})?`,
    timeLimitSec: 25,
    input: { kind: 'text', placeholder: 'cifra' },
    check: (r) => chordEquals(r.text ?? '', c),
    expected: c,
  }
}

export function qResolveSecDom(rng: Rng, id: string): Question {
  const key = pick(rng, KEYS)
  const t = pick(rng, SEC_TARGETS)
  const c = secondaryDominant(key, t)
  const target = harmonicField(key)[t]
  return {
    id,
    block: 'A',
    prompt: `Em ${key} maior aparece o acorde ${c}, que não é do campo. Ele é dominante secundário de qual acorde do tom? (escreva a cifra do acorde de resolução)`,
    timeLimitSec: 25,
    input: { kind: 'text', placeholder: 'cifra' },
    check: (r) => chordEquals(r.text ?? '', target),
    expected: `${target} (${secLabel(t)})`,
  }
}

export function blockA6(rng: Rng, n = 15): ExamBlock {
  const qs = distinct(n, () => (rng() < 0.5 ? qWriteSecDom : qResolveSecDom)(rng, ''), (q) => q.prompt)
  return { id: 'A', title: 'Dominantes secundários', questions: qs.map((q, i) => ({ ...q, id: `6A-${i}` })) }
}

// ---------- B: modulação ----------

function neighbourKey(rng: Rng, key: string): string {
  const sc = majorScale(key)
  return pick(rng, [sc[4], sc[3]]) // tom da dominante ou da subdominante
}

export function qPivot(rng: Rng, id: string): Question {
  const k1 = pick(rng, KEYS)
  const k2 = neighbourKey(rng, k1)
  const common = commonChords(k1, k2)
  return {
    id,
    block: 'B',
    prompt: `Uma música vai de ${k1} maior para ${k2} maior por acorde pivô. Escreva um acorde (tríade) que pertence aos dois campos e sirva de pivô.`,
    timeLimitSec: 30,
    input: { kind: 'text', placeholder: 'cifra' },
    check: (r) => common.some((c) => chordEquals(r.text ?? '', c)),
    expected: common.join(' ou '),
  }
}

export function qCommonCount(rng: Rng, id: string): Question {
  const k1 = pick(rng, KEYS)
  const k2 = neighbourKey(rng, k1)
  const n = commonChords(k1, k2).length
  return {
    id,
    block: 'B',
    prompt: `Quantas tríades os campos harmônicos de ${k1} maior e ${k2} maior têm em comum?`,
    timeLimitSec: 40,
    input: { kind: 'text', placeholder: 'número' },
    check: (r) => parseNumber(r.text) === n,
    expected: String(n),
  }
}

export function qNewKey(rng: Rng, id: string): Question {
  const k1 = pick(rng, KEYS)
  const k2 = neighbourKey(rng, k1)
  const v7 = secondaryDominant(k2, 0)
  return {
    id,
    block: 'B',
    prompt: `A música está em ${k1} maior. No refrão final, os acordes passam a girar em torno de ${harmonicField(k2)[0]} e o ${v7} sempre resolve nele. Para qual tom ela modulou?`,
    timeLimitSec: 30,
    input: { kind: 'text', placeholder: 'tom' },
    check: (r) => {
      const t = (r.text ?? '').trim().replace(/\s+maior$/i, '')
      const c = parseChord(t)
      return !!c && c.quality === 'maj' && chordEquals(t, k2)
    },
    expected: `${k2} maior`,
  }
}

export function blockB6(rng: Rng, n = 10): ExamBlock {
  const qs = distinct(n, () => pick(rng, [qPivot, qCommonCount, qNewKey])(rng, ''), (q) => q.prompt, n * 100)
  while (qs.length < n) qs.push(qPivot(rng, ''))
  return { id: 'B', title: 'Modulação', questions: qs.map((q, i) => ({ ...q, id: `6B-${i}` })) }
}

// ---------- C: rearmonização ----------

export function qReharm(rng: Rng, id: string): Question {
  const key = pick(rng, KEYS)
  const sc = majorScale(key)
  const note = pick(rng, sc)
  const field = harmonicField(key)
  const options = field.filter((c) => chordContains(c, note))
  return {
    id,
    block: 'C',
    prompt: `A melodia sustenta a nota ${note} em ${key} maior. Escreva 2 acordes diferentes do campo de ${key} que contenham essa nota (opções de rearmonização).`,
    timeLimitSec: 40,
    input: { kind: 'texts', labels: ['1º acorde', '2º acorde'] },
    check: (r) => {
      if (!r.texts || r.texts.length < 2) return false
      const [a, b] = r.texts
      const inField = (x: string) => options.some((c) => chordEquals(x ?? '', c))
      return inField(a) && inField(b) && !chordEquals(a, b)
    },
    expected: options.join(' | '),
  }
}

export function qSameFunction(rng: Rng, id: string): Question {
  const key = pick(rng, KEYS)
  const f = harmonicField(key)
  const groups = [
    { fn: 'tônica', from: 0, alts: [5, 2] },
    { fn: 'subdominante', from: 3, alts: [1] },
  ]
  const g = pick(rng, groups)
  const alts = g.alts.map((i) => f[i])
  return {
    id,
    block: 'C',
    prompt: `Em ${key} maior, troque o ${f[g.from]} (${DEGREES[g.from]}) por outro acorde do campo com a mesma função (${g.fn}).`,
    timeLimitSec: 25,
    input: { kind: 'text', placeholder: 'cifra' },
    check: (r) => alts.some((c) => chordEquals(r.text ?? '', c)),
    expected: alts.join(' ou '),
  }
}

export function blockC6(rng: Rng, n = 10): ExamBlock {
  const qs = distinct(n, () => (rng() < 0.6 ? qReharm : qSameFunction)(rng, ''), (q) => q.prompt)
  return { id: 'C', title: 'Rearmonização', questions: qs.map((q, i) => ({ ...q, id: `6C-${i}` })) }
}

// ---------- D: análise longa ----------

interface Slot {
  label: string
  chord: string
}

export function analysis6(rng: Rng, prefix: string): Question[] {
  const key = pick(rng, KEYS)
  const f = harmonicField(key)
  const diat = (i: number): Slot => ({ label: DEGREES[i], chord: f[i] })
  const sec = (t: number): Slot => ({ label: secLabel(t), chord: secondaryDominant(key, t) })
  const borrowed = ANALYSIS_DEGREES.filter((d) => d.borrowed)
  const b = pick(rng, borrowed)
  // dois dominantes secundários resolvendo, um empréstimo e cadência final
  const [t1, t2] = shuffle(rng, SEC_TARGETS).slice(0, 2)
  const slots: Slot[] = [diat(0), sec(t1), diat(t1), sec(t2), diat(t2), { label: b.label, chord: b.chord(key) }, diat(4), diat(0)]
  const chords = slots.map((s) => s.chord)
  return slots.map((s, i) => ({
    id: `${prefix}-${i}`,
    block: 'D',
    prompt: `Análise, tom de ${key} maior: ${chords.join(' | ')}. Qual é a função do ${i + 1}º acorde (${chords[i]})? Use graus (I, vi, bVII…) e V7/x para dominante secundário.`,
    timeLimitSec: 30,
    input: { kind: 'text', placeholder: 'ex.: V7/vi' },
    check: (r) => normAnalysisLabel(r.text ?? '') === normAnalysisLabel(s.label),
    expected: s.label,
  }))
}

export function blockD6(rng: Rng): ExamBlock {
  const qs = [...analysis6(rng, 'a'), ...analysis6(rng, 'b')]
  return { id: 'D', title: 'Análise', questions: qs.map((q, i) => ({ ...q, id: `6D-${i}` })) }
}

export function reviewBlock6(rng: Rng, n: number): ExamBlock {
  const parts = [blockA3(rng, 2), blockD3(rng, 3), blockA4(rng, 3), blockC4(rng, 3), blockA5(rng, 3), blockB5(rng, 3), blockC5(rng, 3)]
  const pool = shuffle(rng, parts.flatMap((b) => b.questions))
  return { id: 'R', title: 'Revisão dos níveis 3 a 5', questions: pool.slice(0, n).map((q, i) => ({ ...q, block: 'R', id: `6R-${i}` })) }
}

export function level6Blocks(rng: Rng): ExamBlock[] {
  const main = [blockA6(rng), blockB6(rng), blockC6(rng), blockD6(rng)]
  const total = main.reduce((s, b) => s + b.questions.length, 0)
  return [...main, reviewBlock6(rng, Math.round(total * 0.25))]
}

