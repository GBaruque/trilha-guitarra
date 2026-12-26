// Intervalos, escala maior, tonalidades, tríades e campo harmônico.
import { addLetters, formatNote, LETTERS, letterPc, mod12, parseNote, pcOf, spellWithLetter, type SpelledNote } from './notes'

export interface Interval {
  /** ex.: "3M", "5J", "2A" */
  name: string
  label: string
  letterSteps: number
  semitones: number
}

const I = (name: string, label: string, letterSteps: number, semitones: number): Interval => ({ name, label, letterSteps, semitones })

export const INTERVALS: Interval[] = [
  I('2m', 'segunda menor', 1, 1),
  I('2M', 'segunda maior', 1, 2),
  I('2A', 'segunda aumentada', 1, 3),
  I('3m', 'terça menor', 2, 3),
  I('3M', 'terça maior', 2, 4),
  I('4J', 'quarta justa', 3, 5),
  I('4A', 'quarta aumentada', 3, 6),
  I('5d', 'quinta diminuta', 4, 6),
  I('5J', 'quinta justa', 4, 7),
  I('5A', 'quinta aumentada', 4, 8),
  I('6m', 'sexta menor', 5, 8),
  I('6M', 'sexta maior', 5, 9),
  I('7m', 'sétima menor', 6, 10),
  I('7d', 'sétima diminuta', 6, 9),
  I('7M', 'sétima maior', 6, 11),
  I('8J', 'oitava justa', 7, 12),
]

/** Os intervalos "comuns" usados na percepção (sem aumentados/diminutos). */
export const EAR_INTERVALS = INTERVALS.filter((i) => !/[Ad]$/.test(i.name) || i.name === '4A')

export const intervalByName = (n: string) => INTERVALS.find((i) => i.name === n)

export function noteAbove(root: string | SpelledNote, iv: Interval): SpelledNote {
  const r = typeof root === 'string' ? parseNote(root)! : root
  return spellWithLetter(addLetters(r.letter, iv.letterSteps % 7), pcOf(r) + iv.semitones)
}

export const noteAboveName = (root: string, ivName: string) => formatNote(noteAbove(root, intervalByName(ivName)!))

/** Nome do intervalo ascendente de a até b (dentro da oitava), pela grafia. */
export function intervalBetween(a: string, b: string): Interval | undefined {
  const na = parseNote(a)
  const nb = parseNote(b)
  if (!na || !nb) return undefined
  const steps = (((LETTERS.indexOf(nb.letter) - LETTERS.indexOf(na.letter)) % 7) + 7) % 7
  const semis = mod12(pcOf(nb) - pcOf(na))
  if (steps === 0) return semis === 0 ? intervalByName('8J') : undefined
  return INTERVALS.find((i) => i.letterSteps === steps && i.semitones === semis)
}

/** Aceita "3M", "3m", "5J", "terça maior", "quinta justa"… Devolve o nome curto ou null. */
export function parseIntervalName(raw: string): string | null {
  const s = raw.trim()
  const short = /^([2-8])\s*([mMJjAad])$/.exec(s)
  if (short) {
    const q = short[2] === 'j' ? 'J' : short[2] === 'a' ? 'A' : short[2]
    return `${short[1]}${q}`
  }
  const t = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, '')
  const ord: Record<string, string> = { segunda: '2', terca: '3', quarta: '4', quinta: '5', sexta: '6', setima: '7', oitava: '8' }
  const qual: Record<string, string> = { menor: 'm', maior: 'M', justa: 'J', aumentada: 'A', diminuta: 'd' }
  const m = /^(segunda|terca|quarta|quinta|sexta|setima|oitava|[2-8])(menor|maior|justa|aumentada|diminuta)$/.exec(t)
  if (!m) return null
  return `${ord[m[1]] ?? m[1]}${qual[m[2]]}`
}

// ---------- escala maior e tonalidades ----------

const MAJOR_STEPS = [0, 2, 4, 5, 7, 9, 11]

export function majorScale(root: string): string[] {
  const r = parseNote(root)!
  return MAJOR_STEPS.map((s, i) => formatNote(spellWithLetter(addLetters(r.letter, i), pcOf(r) + s)))
}

/** Número de acidentes da armadura: positivo = sustenidos, negativo = bemóis. */
export function keySignature(root: string): number {
  return majorScale(root).reduce((n, x) => n + (parseNote(x)!.accidental), 0)
}

export const MAJOR_KEYS = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'F', 'Bb', 'Eb', 'Ab', 'Db']

export function relativeMinor(root: string): string {
  return majorScale(root)[5]
}

// ---------- acordes ----------

export type ChordQuality = 'maj' | 'min' | 'dim' | 'aug' | 'sus2' | 'sus4' | 'add9' | 'maj7' | 'm7' | 'dom7' | 'm7b5' | 'dim7'

export const CHORD_FORMULAS: Record<ChordQuality, { suffix: string; label: string; intervals: string[] }> = {
  maj: { suffix: '', label: 'maior', intervals: ['3M', '5J'] },
  min: { suffix: 'm', label: 'menor', intervals: ['3m', '5J'] },
  dim: { suffix: 'dim', label: 'diminuta', intervals: ['3m', '5d'] },
  aug: { suffix: 'aug', label: 'aumentada', intervals: ['3M', '5A'] },
  sus2: { suffix: 'sus2', label: 'sus2', intervals: ['2M', '5J'] },
  sus4: { suffix: 'sus4', label: 'sus4', intervals: ['4J', '5J'] },
  add9: { suffix: 'add9', label: 'add9', intervals: ['3M', '5J', '2M'] },
  maj7: { suffix: 'maj7', label: 'maior com sétima maior', intervals: ['3M', '5J', '7M'] },
  m7: { suffix: 'm7', label: 'menor com sétima', intervals: ['3m', '5J', '7m'] },
  dom7: { suffix: '7', label: 'dominante (maior com sétima menor)', intervals: ['3M', '5J', '7m'] },
  m7b5: { suffix: 'm7(b5)', label: 'meio-diminuto', intervals: ['3m', '5d', '7m'] },
  dim7: { suffix: 'dim7', label: 'diminuto com sétima diminuta', intervals: ['3m', '5d', '7d'] },
}

export function chordNotes(root: string, q: ChordQuality): string[] {
  return [root, ...CHORD_FORMULAS[q].intervals.map((iv) => noteAboveName(root, iv))].map((n) => formatNote(parseNote(n)!))
}

export interface ParsedChord {
  root: SpelledNote
  quality: ChordQuality
  bass?: SpelledNote
}

/** Interpreta "F#m", "Bb", "Cdim", "C°", "Gaug", "G+", "Dsus4", "Cadd9", "C/E". */
export function parseChord(s: string): ParsedChord | null {
  const m = /^\s*([A-Ga-g](?:#{1,2}|b{1,2})?)\s*([^/\s]*)\s*(?:\/\s*([A-Ga-g](?:#{1,2}|b{1,2})?))?\s*$/.exec(s)
  if (!m) return null
  const root = parseNote(m[1])
  if (!root) return null
  const suf = m[2].toLowerCase().replace('º', '°')
  const map: Record<string, ChordQuality> = {
    '': 'maj', maj: 'maj', m: 'min', min: 'min', '-': 'min', dim: 'dim', '°': 'dim', 'm(b5)': 'dim', mb5: 'dim',
    aug: 'aug', '+': 'aug', '(#5)': 'aug', '#5': 'aug', sus2: 'sus2', sus4: 'sus4', sus: 'sus4', add9: 'add9', '(add9)': 'add9', add2: 'add9',
    maj7: 'maj7', '7+': 'maj7', 'Δ': 'maj7', m7: 'm7', min7: 'm7', '-7': 'm7', '7': 'dom7',
    'm7(b5)': 'm7b5', m7b5: 'm7b5', 'ø': 'm7b5', 'ø7': 'm7b5', dim7: 'dim7', '°7': 'dim7',
  }
  // caixa importa: "M" = maior, "M7"/"7M" = sétima maior, "m7" = menor com sétima
  const quality = m[2] === 'M' ? 'maj' : m[2] === 'M7' || m[2] === '7M' ? 'maj7' : map[suf]
  if (!quality) return null
  const bass = m[3] ? parseNote(m[3]) ?? undefined : undefined
  return { root, quality, bass }
}

export const sameSpelled = (a: SpelledNote, b: SpelledNote) => a.letter === b.letter && a.accidental === b.accidental

/** Mesmo acorde (fundamental com grafia exata e mesma qualidade); baixo opcional. */
export function chordEquals(answer: string, expected: string, requireBass = false): boolean {
  const a = parseChord(answer)
  const e = parseChord(expected)
  if (!a || !e) return false
  if (!sameSpelled(a.root, e.root) || a.quality !== e.quality) return false
  if (requireBass) return !!a.bass && !!e.bass && sameSpelled(a.bass, e.bass)
  return !a.bass || !e.bass || sameSpelled(a.bass, e.bass)
}

export function chordName(root: string, q: ChordQuality, bass?: string): string {
  return `${formatNote(parseNote(root)!)}${CHORD_FORMULAS[q].suffix}${bass ? `/${bass}` : ''}`
}

/** Identifica uma tríade a partir de 3 notas grafadas (qualquer ordem). */
export function identifyTriad(notes: string[]): { root: string; quality: ChordQuality } | null {
  for (const r of notes) {
    for (const q of ['maj', 'min', 'dim', 'aug'] as ChordQuality[]) {
      const tones = chordNotes(r, q)
      if (tones.every((t) => notes.some((n) => sameSpelled(parseNote(n)!, parseNote(t)!))) && notes.length === 3) return { root: r, quality: q }
    }
  }
  return null
}

// ---------- campo harmônico ----------

export const DEGREES = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'] as const
const FIELD_QUALITIES: ChordQuality[] = ['maj', 'min', 'min', 'maj', 'maj', 'min', 'dim']

export function harmonicField(root: string): string[] {
  return majorScale(root).map((n, i) => chordName(n, FIELD_QUALITIES[i]))
}

export const degreeIndex = (d: string) => DEGREES.findIndex((x) => x.replace('°', '').toLowerCase() === d.replace('°', '').toLowerCase())

export function progression(root: string, degrees: string[]): string[] {
  const f = harmonicField(root)
  return degrees.map((d) => f[degreeIndex(d)])
}

export const PROGRESSIONS: { name: string; degrees: string[] }[] = [
  { name: 'I-V-vi-IV', degrees: ['I', 'V', 'vi', 'IV'] },
  { name: 'vi-IV-I-V', degrees: ['vi', 'IV', 'I', 'V'] },
  { name: 'I-IV-V-IV', degrees: ['I', 'IV', 'V', 'IV'] },
  { name: 'I-vi-IV-V', degrees: ['I', 'vi', 'IV', 'V'] },
]

/** Alturas MIDI de um acorde para tocar (fundamental a partir de `base`). */
export function chordMidis(chord: string, base = 48): number[] {
  const c = parseChord(chord)!
  const root = base + mod12(letterPc(c.root.letter) + c.root.accidental)
  return [root, ...CHORD_FORMULAS[c.quality].intervals.map((n) => root + intervalByName(n)!.semitones + (c.quality === 'add9' && n === '2M' ? 12 : 0))]
}

// ---------- tétrades e tom menor ----------

const FIELD7: ChordQuality[] = ['maj7', 'm7', 'm7', 'maj7', 'dom7', 'm7', 'm7b5']

export function harmonicField7(root: string): string[] {
  return majorScale(root).map((n, i) => chordName(n, FIELD7[i]))
}

const NAT_MINOR = [0, 2, 3, 5, 7, 8, 10]

export function naturalMinorScale(root: string): string[] {
  const r = parseNote(root)!
  return NAT_MINOR.map((s, i) => formatNote(spellWithLetter(addLetters(r.letter, i), pcOf(r) + s)))
}

export function harmonicMinorScale(root: string): string[] {
  const sc = naturalMinorScale(root)
  const r = parseNote(root)!
  sc[6] = formatNote(spellWithLetter(addLetters(r.letter, 6), pcOf(r) + 11))
  return sc
}

export const MINOR_DEGREES = ['i', 'ii°', 'bIII', 'iv', 'v', 'bVI', 'bVII']
const MINOR_FIELD: ChordQuality[] = ['min', 'dim', 'maj', 'min', 'min', 'maj', 'maj']

export function minorField(root: string): string[] {
  return naturalMinorScale(root).map((n, i) => chordName(n, MINOR_FIELD[i]))
}

/** V maior (com sétima) do menor harmônico. */
export function harmonicMinorV7(root: string): string {
  return chordName(naturalMinorScale(root)[4], 'dom7')
}

// ---------- análise com empréstimo modal ----------

export interface DegreeDef {
  label: string
  borrowed: boolean
  chord: (key: string) => string
}

export const ANALYSIS_DEGREES: DegreeDef[] = [
  ...DEGREES.slice(0, 6).map((d, i) => ({ label: d, borrowed: false, chord: (k: string) => harmonicField(k)[i] })),
  { label: 'bIII', borrowed: true, chord: (k) => minorField(k)[2] },
  { label: 'iv', borrowed: true, chord: (k) => minorField(k)[3] },
  { label: 'bVI', borrowed: true, chord: (k) => minorField(k)[5] },
  { label: 'bVII', borrowed: true, chord: (k) => minorField(k)[6] },
]

export const normDegreeLabel = (s: string) => s.trim().replace(/♭/g, 'b').replace(/[°º]|dim$/, '')

// ---------- dominantes secundários, pivôs e rearmonização ----------

export const SEC_TARGETS = [1, 2, 3, 4, 5] // ii, iii, IV, V, vi

/** V7 do grau `target` (índice 0..6) do tom: em C, V7/vi = E7. */
export function secondaryDominant(key: string, target: number): string {
  const root = majorScale(key)[target]
  return chordName(noteAboveName(root, '5J'), 'dom7')
}

export const secLabel = (target: number) => `V7/${DEGREES[target].replace('°', '')}`

export function commonChords(k1: string, k2: string): string[] {
  const f2 = harmonicField(k2)
  return harmonicField(k1).filter((c) => f2.some((d) => chordEquals(c, d)))
}

export function chordContains(chord: string, note: string): boolean {
  const c = parseChord(chord)
  const n = parseNote(note)
  if (!c || !n) return false
  return chordNotes(formatNote(c.root), c.quality).some((x) => pcOf(parseNote(x)!) === pcOf(n))
}

export const normAnalysisLabel = (s: string) =>
  s
    .trim()
    .replace(/\s+/g, '')
    .replace(/♭/g, 'b')
    .replace(/[°º]/g, '')
    .replace(/^V\//, 'V7/')
