import { Link } from 'react-router-dom'
import { formatDate } from '../components/useNow'
import { useStatuses } from '../components/useProgress'
import { LEVELS, UPCOMING } from '../curriculum'
import { nextStep } from '../components/nextStep'
import { useModuleRows } from '../components/useModules'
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
  const rows = useModuleRows()
  if (!st || !rows) return <p>Carregando…</p>
  const next = nextStep(LEVELS, st.statuses, rows, st.now)
  const fresh = rows.size === 0 && st.statuses.every((s) => !s.passed)
  return (
    <section>
      <h1>Sua trilha</h1>
      {next?.step.to && (
        <div className="next-step">
          <div>
            <span className="muted">{fresh ? 'Comece por aqui' : 'Continuar de onde parou'} · {next.level.id === 0 ? next.level.title : `Nível ${next.level.id}`}</span>
            <strong>{next.step.label}</strong>
          </div>
          <Link className="button primary" to={next.step.to}>{fresh ? 'Começar' : 'Continuar'}</Link>
        </div>
      )}
      <details className="how" open={fresh}>
        <summary>Como funciona a trilha</summary>
        <ol>
          <li>Comece pelo diagnóstico: ele mostra se você pode pular o nível 1.</li>
          <li>Em cada nível, estude os módulos na ordem. Cada módulo tem explicação, exemplos, tarefas de prática com a guitarra e um questionário curto. Ele fica concluído quando você faz as tarefas e passa no questionário.</li>
          <li>Depois dos módulos, faça as provas do nível: teórica, práticas e aplicação. Elas são exigentes de propósito, com 85% em cada bloco.</li>
          <li>Passou, o próximo nível abre. Duas semanas depois vem uma prova de retenção curta para confirmar que o conteúdo ficou.</li>
          <li>Os Treinos do menu servem para praticar sem pressão, quantas vezes quiser. Antes de tocar, configure a entrada em Áudio.</li>
        </ol>
      </details>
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
