import { midiAt } from './notes'

export interface OpenChord {
  name: string
  /** casas da corda 6 para a 1; x = não tocar */
  frets: string
  /** dedos da corda 6 para a 1 (1 indicador … 4 mínimo); - = solta ou abafada */
  fingers: string
}

export const OPEN_CHORDS: OpenChord[] = [
  { name: 'G', frets: '320003', fingers: '21---3' },
  { name: 'C', frets: 'x32010', fingers: '-32-1-' },
  { name: 'D', frets: 'xx0232', fingers: '---132' },
  { name: 'Em', frets: '022000', fingers: '-23---' },
  { name: 'Am', frets: 'x02210', fingers: '--231-' },
  { name: 'E', frets: '022100', fingers: '-231--' },
  { name: 'A', frets: 'x02220', fingers: '--123-' },
]

export const openChord = (name: string) => OPEN_CHORDS.find((c) => c.name === name)

/** Notas (MIDI) que soam no acorde, da corda 6 para a 1. */
export function openChordMidis(c: OpenChord): number[] {
  const out: number[] = []
  ;[...c.frets].forEach((f, i) => {
    if (f !== 'x') out.push(midiAt({ string: 6 - i, fret: Number(f) }))
  })
  return out
}

/** Posições pressionadas ou soltas, para desenhar no braço. */
export function openChordMarks(c: OpenChord) {
  return [...c.frets].flatMap((f, i) =>
    f === 'x' ? [] : [{ string: 6 - i, fret: Number(f), label: c.fingers[i] === '-' ? '' : c.fingers[i] }],
  )
}
