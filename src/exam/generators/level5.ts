import { parseNote } from '../../theory/notes'
import { chordMidis, chordName, chordNotes, CHORD_FORMULAS, harmonicField7, type ChordQuality } from '../../theory/harmony'
import { findMode, modeForDegree, modeScale, MODES, parentMajor } from '../../theory/modes'
import { distinct, int, pick, shuffle, type Rng } from '../rng'
import type { ExamBlock, Question } from '../types'
import { normDegree, spellEq } from './common'
import { blockA2 } from './level2'
import { blockA3, blockC3, blockD3 } from './level3'
import { blockA4, blockB4, blockC4 } from './level4'

const ROOTS = ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'Bb', 'Eb', 'F#']
const KEYS = ['C', 'G', 'D', 'A', 'F', 'Bb', 'Eb']
const okSpell = (ns: string[]) => ns.every((n) => Math.abs(parseNote(n)!.accidental) <= 1)

// ---------- A: arpejos e notas-alvo ----------

const ARP: ChordQuality[] = ['maj', 'min', 'maj7', 'm7', 'dom7', 'm7b5']

export function qArpeggio(rng: Rng, id: string): Question {
  let root = pick(rng, ROOTS)
  let q = pick(rng, ARP)
  let notes = chordNotes(root, q)
  for (let k = 0; !okSpell(notes) && k < 50; k++) {
    root = pick(rng, ROOTS)
    q = pick(rng, ARP)
    notes = chordNotes(root, q)
  }
  const labels = ['1', ...CHORD_FORMULAS[q].intervals.map((i) => i.slice(0, 1))]
  return {
    id,
    block: 'A',
    prompt: `Escreva as notas do arpejo de ${chordName(root, q)}.`,
    timeLimitSec: 30,
    input: { kind: 'texts', labels },
    check: (r) => !!r.texts && notes.every((n, i) => spellEq(r.texts![i], n)),
    expected: notes.join(' '),
  }
}

export function qGuideTones(rng: Rng, id: string): Question {
  let root = pick(rng, ROOTS)
  let q = pick(rng, ['maj7', 'm7', 'dom7', 'm7b5'] as ChordQuality[])
  let notes = chordNotes(root, q)
  for (let k = 0; !okSpell(notes) && k < 50; k++) {
    root = pick(rng, ROOTS)
    q = pick(rng, ['maj7', 'm7', 'dom7', 'm7b5'] as ChordQuality[])
    notes = chordNotes(root, q)
  }
  return {
    id,
    block: 'A',
    prompt: `Quais são a 3ª e a 7ª (notas-guia) de ${chordName(root, q)}?`,
    timeLimitSec: 20,
    input: { kind: 'texts', labels: ['3ª', '7ª'] },
    check: (r) => !!r.texts && spellEq(r.texts[0], notes[1]) && spellEq(r.texts[1], notes[3]),
    expected: `${notes[1]} ${notes[3]}`,
  }
}

export function blockA5(rng: Rng, n = 15): ExamBlock {
  const qs = distinct(n, () => (rng() < 0.5 ? qArpeggio : qGuideTones)(rng, ''), (q) => q.prompt)
  return { id: 'A', title: 'Arpejos', questions: qs.map((q, i) => ({ ...q, id: `5A-${i}` })) }
}

// ---------- B: modos ----------

export function qParent(rng: Rng, id: string): Question {
  let mode = pick(rng, MODES.slice(1))
  let root = pick(rng, ROOTS)
  let parent = parentMajor(root, mode)
  for (let k = 0; (Math.abs(parseNote(parent)!.accidental) > 1 || !okSpell(modeScale(root, mode))) && k < 50; k++) {
    mode = pick(rng, MODES.slice(1))
    root = pick(rng, ROOTS)
    parent = parentMajor(root, mode)
  }
  return {
    id,
    block: 'B',
    prompt: `${root} ${mode.name} tem as mesmas notas de qual escala maior?`,
    timeLimitSec: 25,
    input: { kind: 'text', placeholder: 'nota' },
    check: (r) => spellEq(r.text, parent),
    expected: parent,
  }
}

export function qCharacteristic(rng: Rng, id: string): Question {
  const mode = pick(rng, MODES)
  return {
    id,
    block: 'B',
    prompt: `Qual é o grau característico do modo ${mode.name}? (ex.: 6, b2, #4)`,
    timeLimitSec: 20,
    input: { kind: 'text', placeholder: 'grau' },
    check: (r) => {
      const t = (r.text ?? '').trim().replace('♯', '#').replace('♭', 'b')
      return t === mode.characteristic || normDegree(t) === mode.characteristic || (mode.characteristic === '#4' && /^(#4|4#|4a)$/i.test(t))
    },
    expected: mode.characteristic,
  }
}

export function qModeScale(rng: Rng, id: string): Question {
  let mode = pick(rng, MODES.slice(1))
  let root = pick(rng, ROOTS)
  for (let k = 0; !okSpell(modeScale(root, mode)) && k < 50; k++) {
    mode = pick(rng, MODES.slice(1))
    root = pick(rng, ROOTS)
  }
  const sc = modeScale(root, mode)
  return {
    id,
    block: 'B',
    prompt: `Escreva a escala de ${root} ${mode.name}.`,
    timeLimitSec: 45,
    input: { kind: 'texts', labels: ['1', '2', '3', '4', '5', '6', '7'] },
    check: (r) => !!r.texts && sc.every((n, i) => spellEq(r.texts![i], n)),
    expected: sc.join(' '),
  }
}

export function blockB5(rng: Rng, n = 15): ExamBlock {
  const qs = distinct(n, () => pick(rng, [qParent, qParent, qCharacteristic, qModeScale])(rng, ''), (q) => q.prompt)
  return { id: 'B', title: 'Modos', questions: qs.map((q, i) => ({ ...q, id: `5B-${i}` })) }
}

// ---------- C: escolha de escala ----------

/** Aceita "dórico" ou "D dórico" (se a tônica vier, precisa estar certa). */
export function modeAnswer(text: string | undefined, root: string, modeId: string): boolean {
  const t = (text ?? '').trim()
  const m = /^([A-Ga-g](?:#|b)?)\s+(.+)$/.exec(t)
  if (m && parseNote(m[1]) && findMode(m[2])) return spellEq(m[1], root) && findMode(m[2])!.id === modeId
  return findMode(t)?.id === modeId
}

export function qScaleForChord(rng: Rng, id: string): Question {
  const key = pick(rng, KEYS)
  const i = int(rng, 0, 6)
  const { chord, mode, root } = modeForDegree(key, i)
  const field = harmonicField7(key)
  return {
    id,
    block: 'C',
    prompt: `Progressão no tom de ${key}: ${shuffle(rng, field).slice(0, 3).concat(chord).filter((c, j, a) => a.indexOf(c) === j).join(' – ')}. Usando só notas de ${key} maior, que modo você está tocando sobre ${chord}? (nome do modo)`,
    timeLimitSec: 30,
    input: { kind: 'text', placeholder: 'modo' },
    check: (r) => modeAnswer(r.text, root, mode.id),
    expected: `${root} ${mode.name}`,
  }
}

export function qModeForVamp(rng: Rng, id: string): Question {
  const opts = [
    { chords: (r: string) => [chordName(r, 'dom7')], mode: 'mixolidio' },
    { chords: (r: string) => [chordName(r, 'maj7')], mode: 'jonio' },
  ]
  const o = pick(rng, opts)
  const root = pick(rng, ['C', 'D', 'E', 'G', 'A'])
  const mode = MODES.find((m) => m.id === o.mode)!
  return {
    id,
    block: 'C',
    prompt: `Vamp de um acorde só: ${o.chords(root).join(' – ')}. Qual modo da escala combina com ele sem nota de choque? Escreva a tônica e o modo (ex.: "A dórico").`,
    timeLimitSec: 30,
    input: { kind: 'texts', labels: ['tônica', 'modo'] },
    check: (r) => !!r.texts && spellEq(r.texts[0], root) && findMode(r.texts[1] ?? '')?.id === mode.id,
    expected: `${root} ${mode.name}`,
  }
}

export function blockC5(rng: Rng, n = 10): ExamBlock {
  const qs = distinct(n, () => (rng() < 0.7 ? qScaleForChord : qModeForVamp)(rng, ''), (q) => q.prompt)
  return { id: 'C', title: 'Escolha de escala', questions: qs.map((q, i) => ({ ...q, id: `5C-${i}` })) }
}

// ---------- D: percepção ----------

const EAR_MODES = ['jonio', 'dorico', 'mixolidio', 'eolio']

export function qHearMode(rng: Rng, id: string): Question {
  const modeId = pick(rng, EAR_MODES)
  const mode = MODES.find((m) => m.id === modeId)!
  const rootMidi = int(rng, 57, 64)
  const options = EAR_MODES.map((x) => MODES.find((m) => m.id === x)!.name)
  return {
    id,
    block: 'D',
    prompt: 'Ouça o bordão e a escala tocada sobre ele. Qual é o modo?',
    timeLimitSec: 45,
    input: { kind: 'choice', options },
    audio: { kind: 'mode', rootMidi, steps: mode.steps },
    check: (r) => r.choice === EAR_MODES.indexOf(mode.id),
    expected: mode.name,
  }
}

export function qHearChordTone(rng: Rng, id: string): Question {
  const root = pick(rng, ['C', 'D', 'E', 'F', 'G', 'A'])
  const q = pick(rng, ['maj7', 'm7', 'dom7'] as ChordQuality[])
  const midis = chordMidis(chordName(root, q), 48)
  const which = int(rng, 0, 3)
  const options = ['tônica', '3ª', '5ª', '7ª']
  return {
    id,
    block: 'D',
    prompt: `Ouça o acorde (${chordName(root, q)}) e depois uma nota sozinha. Que nota do acorde ela é?`,
    timeLimitSec: 30,
    input: { kind: 'choice', options },
    audio: { kind: 'chord-note', midis, note: midis[which] + 12 },
    check: (r) => r.choice === which,
    expected: options[which],
  }
}

export function blockD5(rng: Rng, n = 15): ExamBlock {
  const nm = Math.round(n * 0.47)
  const qs = [...Array.from({ length: nm }, () => qHearMode(rng, '')), ...Array.from({ length: n - nm }, () => qHearChordTone(rng, ''))]
  return { id: 'D', title: 'Percepção', questions: qs.map((q, i) => ({ ...q, id: `5D-${i}` })) }
}

export function reviewBlock5(rng: Rng, n: number): ExamBlock {
  const parts = [blockA2(rng, 3), blockA3(rng, 3), blockC3(rng, 3), blockD3(rng, 3), blockA4(rng, 3), blockB4(rng, 3), blockC4(rng, 3)]
  const pool = shuffle(rng, parts.flatMap((b) => b.questions))
  return { id: 'R', title: 'Revisão dos níveis 2 a 4', questions: pool.slice(0, n).map((q, i) => ({ ...q, block: 'R', id: `5R-${i}` })) }
}

export function level5Blocks(rng: Rng): ExamBlock[] {
  const main = [blockA5(rng), blockB5(rng), blockC5(rng), blockD5(rng)]
  const total = main.reduce((s, b) => s + b.questions.length, 0)
  return [...main, reviewBlock5(rng, Math.round(total * 0.25))]
}

