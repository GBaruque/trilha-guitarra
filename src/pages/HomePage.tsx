import { Link } from 'react-router-dom'
import { formatDate } from '../components/useNow'
import { useStatuses } from '../components/useProgress'
import { LEVELS, UPCOMING } from '../curriculum'
import type { LevelStatus } from '../exam/rules'

export function statusLabel(s: LevelStatus): { text: string; cls: string } {
  if (!s.studyUnlocked) return { text: 'Bloqueado', cls: 'locked' }
  if (s.passed) {
    if (s.retention === 'review') return { text: 'Em revisão', cls: 'fail' }
    if (s.retention === 'due') return { text: 'Aprovado · retenção pendente', cls: 'warn' }
    if (s.retention === 'waiting' && s.retentionDueAt) return { text: `Aprovado · retenção em ${formatDate(s.retentionDueAt)}`, cls: 'good' }
    return { text: 'Aprovado', cls: 'good' }
  }
  if (!s.examsUnlocked) return { text: 'Estudo liberado · provas bloqueadas', cls: 'warn' }
  return { text: 'Em andamento', cls: 'current' }
}

export default function HomePage() {
  const st = useStatuses()
  if (!st) return <p>Carregando…</p>
  return (
    <section>
      <h1>Sua trilha</h1>
      <p>Cada nível só abre depois das provas do anterior: teórica, prática e aplicação, e uma prova de retenção 2 semanas depois.</p>
      <ol className="levels">
        {LEVELS.map((l) => {
          const s = st.statuses.find((x) => x.levelId === l.id)!
          const lab = statusLabel(s)
          return (
            <li key={l.id} className={`level-card ${lab.cls}`}>
              <div>
                <h2>{l.id === 0 ? l.title : `Nível ${l.id} · ${l.title}`}</h2>
                <p className="muted">{l.weeks} · {l.goal}</p>
              </div>
              <div className="level-side">
                <span className={`badge ${lab.cls}`}>{lab.text}</span>
                {s.studyUnlocked && <Link className="button" to={`/nivel/${l.id}`}>Abrir</Link>}
              </div>
            </li>
          )
        })}
        {UPCOMING.map((u) => (
          <li key={u.id} className="level-card locked">
            <div>
              <h2>Nível {u.id} · {u.title}</h2>
              <p className="muted">Entra no app depois que você chegar perto dele.</p>
            </div>
            <span className="badge locked">Em breve</span>
          </li>
        ))}
      </ol>
    </section>
  )
}
