import { Link, useParams } from 'react-router-dom'
import Fretboard from '../components/Fretboard'
import PentaShape from '../components/PentaShape'
import Tab from '../components/Tab'
import { getLevel } from '../curriculum'

export default function ModulePage() {
  const { levelId, moduleId } = useParams()
  const level = getLevel(Number(levelId))
  const idx = level?.modules.findIndex((m) => m.id === moduleId) ?? -1
  const m = level?.modules[idx]
  if (!level || !m) return <p>Módulo não encontrado.</p>
  const next = level.modules[idx + 1]
  return (
    <article className="module">
      <p><Link to={`/nivel/${level.id}`}>← Nível {level.id}</Link></p>
      <h1>{m.id} {m.title}</h1>
      <p className="lead">{m.summary}</p>
      {m.sections.map((s, i) => {
        switch (s.type) {
          case 'h':
            return <h2 key={i}>{s.text}</h2>
          case 'p':
            return <p key={i}>{s.text}</p>
          case 'list':
            return <ul key={i}>{s.items.map((t, j) => <li key={j}>{t}</li>)}</ul>
          case 'tip':
            return <aside key={i} className="tip">{s.text}</aside>
          case 'tab':
            return <Tab key={i} title={s.title} text={s.text} />
          case 'fretboard':
            return <figure key={i}><figcaption>{s.title}</figcaption><Fretboard spec={s.spec} /></figure>
          case 'pentaShape':
            return <figure key={i}><figcaption>{s.title}</figcaption><PentaShape keyName={s.key} shape={s.shape} showDegrees={s.showDegrees} /></figure>
          case 'trainer':
            return <p key={i}><Link className="button" to={s.id === 'metronomo' ? '/ferramentas/metronomo' : s.id === 'backing' ? '/ferramentas/backing' : `/treinos/${s.id}`}>{s.label}</Link></p>
        }
      })}
      {next && <p><Link to={`/nivel/${level.id}/modulo/${next.id}`}>Próximo: {next.id} {next.title} →</Link></p>}
    </article>
  )
}
