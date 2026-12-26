import type { FretboardSpec, FretMark } from '../exam/types'
import type { FretPos } from '../theory/notes'

interface Props {
  spec: FretboardSpec
  selected?: FretPos[]
  onToggle?: (p: FretPos) => void
  /** destaca posições (ex.: correção) */
  reveal?: FretPos[]
}

const STR_GAP = 28
const FRET_W = 56
const PAD_L = 36
const PAD_T = 24
const INLAYS = [3, 5, 7, 9, 15, 17, 19, 21]

export default function Fretboard({ spec, selected = [], onToggle, reveal = [] }: Props) {
  const { fromFret, toFret } = spec
  const active = spec.strings ?? [1, 2, 3, 4, 5, 6]
  const nFrets = toFret - fromFret + 1
  const width = PAD_L + nFrets * FRET_W + 16
  const height = PAD_T + 5 * STR_GAP + 40
  // corda 1 em cima, como na tablatura
  const y = (string: number) => PAD_T + (string - 1) * STR_GAP
  // casa f ocupa a coluna entre os trastes; casa 0 fica à esquerda da pestana
  const x = (fret: number) => PAD_L + (fret - fromFret) * FRET_W + FRET_W / 2
  const isSel = (p: FretPos, list: FretPos[]) => list.some((s) => s.string === p.string && s.fret === p.fret)
  const marks: FretMark[] = spec.marks ?? []

  const cells: FretPos[] = []
  if (spec.selectable) for (const s of active) for (let f = fromFret; f <= toFret; f++) cells.push({ string: s, fret: f })

  return (
    <svg className="fretboard" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Braço da guitarra">
      {/* casas */}
      {Array.from({ length: nFrets + 1 }, (_, i) => {
        const fx = PAD_L + i * FRET_W
        const fret = fromFret + i
        const nut = fret === 1 && fromFret === 0
        return <line key={i} x1={fx} x2={fx} y1={y(1)} y2={y(6)} stroke="var(--fret)" strokeWidth={nut ? 5 : 1.5} />
      })}
      {/* marcações */}
      {Array.from({ length: nFrets }, (_, i) => {
        const fret = fromFret + i
        const cx = x(fret)
        if (fret === 12 || fret === 24)
          return (
            <g key={fret}>
              <circle cx={cx} cy={y(2) + STR_GAP / 2} r={5} fill="var(--inlay)" />
              <circle cx={cx} cy={y(4) + STR_GAP / 2} r={5} fill="var(--inlay)" />
            </g>
          )
        return INLAYS.includes(fret) ? <circle key={fret} cx={cx} cy={y(3) + STR_GAP / 2} r={5} fill="var(--inlay)" /> : null
      })}
      {/* cordas */}
      {[1, 2, 3, 4, 5, 6].map((s) => (
        <g key={s}>
          <line x1={PAD_L} x2={width - 16} y1={y(s)} y2={y(s)} stroke="var(--string)" strokeWidth={0.8 + s * 0.35} opacity={active.includes(s) ? 1 : 0.35} />
          <text x={10} y={y(s) + 4} fontSize={11} fill="var(--muted)">{s}</text>
        </g>
      ))}
      {/* números das casas */}
      {Array.from({ length: nFrets }, (_, i) => (
        <text key={i} x={x(fromFret + i)} y={height - 8} fontSize={11} textAnchor="middle" fill="var(--muted)">
          {fromFret + i}
        </text>
      ))}
      {/* notas mostradas */}
      {marks.map((m) => (
        <g key={`m${m.string}-${m.fret}`}>
          <circle cx={x(m.fret)} cy={y(m.string)} r={11} fill={m.root ? 'var(--accent)' : 'var(--dot)'} stroke="var(--bg)" strokeWidth={1.5} />
          {m.label && (
            <text x={x(m.fret)} y={y(m.string) + 4} fontSize={10.5} textAnchor="middle" fill="var(--dot-text)" fontWeight={600}>
              {m.label}
            </text>
          )}
        </g>
      ))}
      {spec.point && <circle cx={x(spec.point.fret)} cy={y(spec.point.string)} r={14} fill="none" stroke="var(--warn)" strokeWidth={3} />}
      {reveal.map((p) => (
        <circle key={`r${p.string}-${p.fret}`} cx={x(p.fret)} cy={y(p.string)} r={13} fill="none" stroke="var(--good)" strokeWidth={2.5} strokeDasharray="4 3" />
      ))}
      {selected.map((p) => (
        <circle key={`s${p.string}-${p.fret}`} cx={x(p.fret)} cy={y(p.string)} r={10} fill="var(--select)" opacity={0.9} />
      ))}
      {cells.map((p) => (
        <rect
          key={`c${p.string}-${p.fret}`}
          x={x(p.fret) - FRET_W / 2}
          y={y(p.string) - STR_GAP / 2}
          width={FRET_W}
          height={STR_GAP}
          fill="transparent"
          style={{ cursor: 'pointer' }}
          onClick={() => onToggle?.(p)}
          aria-label={`corda ${p.string} casa ${p.fret}${isSel(p, selected) ? ' (marcada)' : ''}`}
        />
      ))}
    </svg>
  )
}

export function togglePos(list: FretPos[], p: FretPos): FretPos[] {
  return list.some((s) => s.string === p.string && s.fret === p.fret)
    ? list.filter((s) => !(s.string === p.string && s.fret === p.fret))
    : [...list, p]
}
