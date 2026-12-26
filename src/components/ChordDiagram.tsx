import { playChord } from '../audio/engine'
import { openChordMidis, type OpenChord } from '../theory/openChords'

/** Diagrama vertical de acorde: cordas em pé (6 à esquerda), casas de cima para baixo. */
export default function ChordDiagram({ chord, size = 1 }: { chord: OpenChord; size?: number }) {
  const w = 110 * size
  const h = 150 * size
  const left = 18 * size
  const top = 34 * size
  const gapX = (w - 2 * left) / 5
  const gapY = (h - top - 14 * size) / 4
  const x = (i: number) => left + i * gapX
  const y = (f: number) => top + f * gapY
  return (
    <figure className="chord-diagram">
      <figcaption>{chord.name}</figcaption>
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label={`Acorde ${chord.name}: ${chord.frets}`}>
        <rect x={x(0)} y={y(0) - 3 * size} width={x(5) - x(0)} height={4 * size} fill="var(--string)" />
        {[0, 1, 2, 3, 4].map((f) => <line key={f} x1={x(0)} x2={x(5)} y1={y(f)} y2={y(f)} stroke="var(--fret)" />)}
        {[0, 1, 2, 3, 4, 5].map((s) => <line key={s} x1={x(s)} x2={x(s)} y1={y(0)} y2={y(4)} stroke="var(--string)" />)}
        {[...chord.frets].map((f, i) => {
          const finger = chord.fingers[i]
          if (f === 'x')
            return <text key={i} x={x(i)} y={y(0) - 10 * size} textAnchor="middle" fontSize={12 * size} fill="var(--fail)">×</text>
          if (f === '0')
            return <circle key={i} cx={x(i)} cy={y(0) - 14 * size} r={4.5 * size} fill="none" stroke="var(--text)" />
          const fy = (y(Number(f) - 1) + y(Number(f))) / 2
          return (
            <g key={i}>
              <circle cx={x(i)} cy={fy} r={8 * size} fill="var(--accent)" />
              <text x={x(i)} y={fy + 4 * size} textAnchor="middle" fontSize={11 * size} fill="var(--bg)" fontWeight="700">{finger === '-' ? '' : finger}</text>
            </g>
          )
        })}
      </svg>
      <button onClick={() => playChord(openChordMidis(chord), 1.8)}>Ouvir</button>
    </figure>
  )
}
