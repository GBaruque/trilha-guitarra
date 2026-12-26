// Notas, alturas e o braço da guitarra em afinação padrão.

export const LETTERS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'] as const
export type Letter = (typeof LETTERS)[number]

const LETTER_PC: Record<Letter, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }

export const SHARP_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
export const FLAT_NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']
export const NATURAL_PCS = [0, 2, 4, 5, 7, 9, 11]

export interface SpelledNote {
  letter: Letter
  /** -2 = bb, -1 = b, 0 = natural, 1 = #, 2 = ## */
  accidental: number
}

export const mod12 = (n: number) => ((n % 12) + 12) % 12

export function pcOf(note: SpelledNote): number {
  return mod12(LETTER_PC[note.letter] + note.accidental)
}

export function letterPc(letter: Letter): number {
  return LETTER_PC[letter]
}

/** Interpreta "C#", "db", "E♭", "F##", "Bbb". Devolve null se não for uma nota. */
export function parseNote(raw: string): SpelledNote | null {
  const s = raw.trim().replace(/♯/g, '#').replace(/♭/g, 'b').replace(/𝄪/g, '##')
  const m = /^([a-gA-G])(#{1,2}|b{1,2}|x)?$/.exec(s)
  if (!m) return null
  const letter = m[1].toUpperCase() as Letter
  const acc = m[2] ?? ''
  let accidental = 0
  if (acc === 'x' || acc === '##') accidental = 2
  else if (acc === '#') accidental = 1
  else if (acc === 'b') accidental = -1
  else if (acc === 'bb') accidental = -2
  return { letter, accidental }
}

export function formatNote(note: SpelledNote): string {
  const acc =
    note.accidental > 0 ? '#'.repeat(note.accidental) : note.accidental < 0 ? 'b'.repeat(-note.accidental) : ''
  return note.letter + acc
}

/** Grafa a classe de altura `pc` usando a letra dada (ex.: letra E, pc 3 -> Eb). */
export function spellWithLetter(letter: Letter, pc: number): SpelledNote {
  let diff = mod12(pc - LETTER_PC[letter])
  if (diff > 6) diff -= 12
  return { letter, accidental: diff }
}

export function addLetters(letter: Letter, steps: number): Letter {
  const i = LETTERS.indexOf(letter)
  return LETTERS[(((i + steps) % 7) + 7) % 7]
}

/** Duas grafias representam o mesmo som? (C# e Db -> true) */
export function sameSound(a: string, b: string): boolean {
  const na = parseNote(a)
  const nb = parseNote(b)
  return !!na && !!nb && pcOf(na) === pcOf(nb)
}

/** Grafia exata igual? (C# e Db -> false) */
export function sameSpelling(a: string, b: string): boolean {
  const na = parseNote(a)
  const nb = parseNote(b)
  return !!na && !!nb && na.letter === nb.letter && na.accidental === nb.accidental
}

// ---------- braço ----------

/** Corda (1 = mi agudo, 6 = mi grave) -> altura MIDI da corda solta. */
export const STANDARD_TUNING: Record<number, number> = { 6: 40, 5: 45, 4: 50, 3: 55, 2: 59, 1: 64 }
export const STRINGS = [6, 5, 4, 3, 2, 1]

export interface FretPos {
  string: number
  fret: number
}

export const midiAt = (pos: FretPos) => STANDARD_TUNING[pos.string] + pos.fret
export const pcAt = (pos: FretPos) => mod12(midiAt(pos))

/** Todas as casas (0..maxFret) da corda onde soa a classe de altura `pc`. */
export function fretsOf(pc: number, string: number, maxFret = 12): number[] {
  const out: number[] = []
  for (let f = 0; f <= maxFret; f++) if (pcAt({ string, fret: f }) === pc) out.push(f)
  return out
}

export function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12)
}

export function freqToMidi(freq: number): number {
  return 69 + 12 * Math.log2(freq / 440)
}

/** Distância em cents entre duas frequências (positivo = f acima de ref). */
export function centsBetween(f: number, ref: number): number {
  return 1200 * Math.log2(f / ref)
}

/** Nome de exibição padrão de uma classe de altura. */
export function pcName(pc: number, preferFlats = false): string {
  return (preferFlats ? FLAT_NAMES : SHARP_NAMES)[mod12(pc)]
}
