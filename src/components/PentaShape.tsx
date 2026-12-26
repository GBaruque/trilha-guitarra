import { parseNote, pcOf } from '../theory/notes'
import { pentatonicShape, shapeFretRange } from '../theory/scales'
import Fretboard from './Fretboard'

export default function PentaShape({ keyName, shape, showDegrees }: { keyName: string; shape: number; showDegrees?: boolean }) {
  const notes = pentatonicShape(pcOf(parseNote(keyName)!), shape)
  const [lo, hi] = shapeFretRange(notes)
  return (
    <Fretboard
      spec={{
        fromFret: Math.max(0, lo - 1),
        toFret: hi + 1,
        marks: notes.map((n) => ({ string: n.string, fret: n.fret, root: n.isRoot, label: showDegrees ? n.degree : undefined })),
      }}
    />
  )
}
