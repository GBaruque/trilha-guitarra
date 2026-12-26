import { useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import QuestionView, { Countdown } from '../components/QuestionView'
import { formatDate, formatWait } from '../components/useNow'
import { useStatuses } from '../components/useProgress'
import { getLevel } from '../curriculum'
import { db } from '../db'
import { buildRetentionExam, buildTheoryExam, newSeed } from '../exam/exams'
import { canTakeRetention, canTakeTheory, grade } from '../exam/rules'
import type { Exam, ExamResult, Question, Response } from '../exam/types'

type Phase = { name: 'intro' } | { name: 'running'; exam: Exam; rowId: number; index: number } | { name: 'done'; exam: Exam; result: ExamResult; given: Record<string, Response | undefined> }

function describe(r: Response | undefined): string {
  if (!r) return '(sem resposta)'
  if (r.text !== undefined) return r.text || '(vazio)'
  if (r.texts) return r.texts.join(' ') || '(vazio)'
  if (r.positions) return r.positions.map((p) => `corda ${p.string} casa ${p.fret}`).join(', ') || '(nada marcado)'
  if (r.choice !== undefined) return `opção ${r.choice + 1}`
  if (r.sequence) return r.sequence.join(', ') || '(vazio)'
  return '(sem resposta)'
}

export default function ExamPage({ kind }: { kind: 'theory' | 'retention' }) {
  const levelId = Number(useParams().levelId)
  const level = getLevel(levelId)
  const st = useStatuses()
  const [phase, setPhase] = useState<Phase>({ name: 'intro' })
  const answers = useRef<Record<string, Response | undefined>>({})
  const flat = useMemo<Question[]>(() => (phase.name === 'intro' ? [] : phase.exam.blocks.flatMap((b) => b.questions)), [phase])

  if (!level || !st) return <p>Carregando…</p>
  const status = st.statuses.find((s) => s.levelId === levelId)!
  const title = kind === 'theory' ? `Prova teórica do nível ${levelId}` : `Prova de retenção do nível ${levelId}`

  const start = async () => {
    const seed = newSeed()
    const exam = kind === 'theory' ? buildTheoryExam(levelId, seed) : buildRetentionExam(levelId, seed)
    answers.current = {}
    // a tentativa é registrada no início: abandonar a prova conta como reprovação
    const rowId = (await db.theory.add({ levelId, kind, at: Date.now(), passed: false, blockScores: {}, total: 0, seed, finished: false })) as number
    setPhase({ name: 'running', exam, rowId, index: 0 })
  }

  const answer = async (r: Response | undefined) => {
    if (phase.name !== 'running') return
    const q = flat[phase.index]
    answers.current[q.id] = r
    if (phase.index + 1 < flat.length) return setPhase({ ...phase, index: phase.index + 1 })
    const result = grade(phase.exam, answers.current)
    await db.theory.update(phase.rowId, { passed: result.passed, blockScores: result.blockScores, total: result.total, finished: true })
    setPhase({ name: 'done', exam: phase.exam, result, given: { ...answers.current } })
  }

  if (phase.name === 'intro') {
    const can = kind === 'theory' ? canTakeTheory(status, st.now) : { ok: canTakeRetention(status), reason: status.retention === 'waiting' && status.retentionDueAt ? `Liberada em ${formatDate(status.retentionDueAt)}.` : 'Não disponível agora.' }
    const wait = status.theoryAvailableAt && status.theoryAvailableAt > st.now ? ` Faltam ${formatWait(status.theoryAvailableAt - st.now)}.` : ''
    return (
      <section>
        <p><Link to={`/nivel/${levelId}`}>← {level.title}</Link></p>
        <h1>{title}</h1>
        {kind === 'theory' ? (
          <>
            <ul>
              {level.theoryBlocks?.map((b) => (
                <li key={b.id}><strong>Bloco {b.id}, {b.title}:</strong> {b.detail}</li>
              ))}
            </ul>
            <div className="rules">
              <p><strong>Para passar: 85% em cada bloco.</strong> A média não compensa um bloco abaixo de 85%.</p>
              <p>Cada questão tem tempo limite. Quando o tempo acaba, ela conta como errada. Não dá para voltar a uma questão.</p>
              <p>Sem consulta. Se reprovar, a próxima tentativa só abre 72 horas depois, com questões novas.</p>
              <p><strong>A tentativa começa a contar quando você clica em começar.</strong> Fechar a página ou sair no meio conta como reprovação.</p>
            </div>
          </>
        ) : (
          <div className="rules">
            <p>10 questões sorteadas do nível inteiro. <strong>Para passar: 80% no total.</strong></p>
            <p>Se reprovar, o nível volta para "em revisão": você precisa refazer a prova teórica dele antes de fazer provas do próximo nível.</p>
            <p>Sair no meio conta como reprovação.</p>
          </div>
        )}
        {can.ok ? (
          <button className="primary" onClick={start}>Começar agora</button>
        ) : (
          <p className="locked">{can.reason}{wait}</p>
        )}
      </section>
    )
  }

  if (phase.name === 'running') {
    const q = flat[phase.index]
    const block = phase.exam.blocks.find((b) => b.questions.includes(q))!
    return (
      <section>
        <div className="exam-bar">
          <span>{title}</span>
          <span>Bloco {block.id}: {block.title}</span>
          <span>Questão {phase.index + 1} de {flat.length}</span>
          <Countdown seconds={q.timeLimitSec} resetKey={q.id} onEnd={() => answer(undefined)} />
        </div>
        <QuestionView q={q} onSubmit={answer} />
      </section>
    )
  }

  const { result, exam, given } = phase
  const wrong = exam.blocks.flatMap((b) => b.questions).filter((q) => {
    const r = given[q.id]
    try {
      return !r || !q.check(r)
    } catch {
      return true
    }
  })
  return (
    <section>
      <h1>{result.passed ? 'Aprovado' : 'Reprovado'}</h1>
      <table className="scores">
        <thead><tr><th>Bloco</th><th>Acertos</th><th>Mínimo</th></tr></thead>
        <tbody>
          {exam.blocks.map((b) => {
            const s = result.blockScores[b.id]
            const ok = exam.passRule === 'total' || s >= exam.passPct - 1e-9
            return (
              <tr key={b.id} className={ok ? 'ok' : 'fail'}>
                <td>{b.id}. {b.title}</td>
                <td>{Math.round(s * 100)}%</td>
                <td>{Math.round(exam.passPct * 100)}%</td>
              </tr>
            )
          })}
        </tbody>
      </table>
      {!result.passed && <p>Use os próximos 3 dias para revisar os pontos abaixo. A próxima prova terá questões diferentes.</p>}
      {wrong.length > 0 && (
        <>
          <h2>Questões erradas ({wrong.length})</h2>
          <ol className="review">
            {wrong.map((q) => (
              <li key={q.id}>
                <p>{q.prompt}</p>
                <p className="muted">Sua resposta: {describe(given[q.id])}</p>
                <p className="good">Certo: {q.expected}</p>
              </li>
            ))}
          </ol>
        </>
      )}
      <p><Link to={`/nivel/${levelId}`}>Voltar ao nível</Link></p>
    </section>
  )
}
