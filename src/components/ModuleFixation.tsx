import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import QuestionView from './QuestionView'
import { isModuleDone, moduleKey, updateModule, useModuleRows } from './useModules'
import { PRACTICE, QUIZ_PASS, QUIZ_SIZE } from '../curriculum/practice'
import { newSeed } from '../exam/exams'
import { pick, seeded } from '../exam/rng'
import type { Question, Response } from '../exam/types'
import { TRAINERS } from '../pages/TrainersPage'

function buildQuiz(trainerIds: string[]): Question[] {
  const gens = TRAINERS.filter((t) => trainerIds.includes(t.id)).flatMap((t) => t.gens)
  const rng = seeded(newSeed())
  const qs: Question[] = []
  const seen = new Set<string>()
  for (let tries = 0; qs.length < QUIZ_SIZE && tries < 200; tries++) {
    const q = pick(rng, gens)(rng, `f${qs.length}`)
    if (seen.has(q.prompt)) continue
    seen.add(q.prompt)
    qs.push(q)
  }
  return qs
}

function Quiz({ trainerIds, onFinish }: { trainerIds: string[]; onFinish: (right: number) => void }) {
  const qs = useMemo(() => buildQuiz(trainerIds), [trainerIds])
  const [i, setI] = useState(0)
  const [right, setRight] = useState(0)
  const [fb, setFb] = useState<{ ok: boolean; expected: string } | null>(null)
  const q = qs[i]
  const submit = (r: Response) => {
    let ok = false
    try {
      ok = q.check(r)
    } catch {
      ok = false
    }
    setFb({ ok, expected: q.expected })
    if (ok) setRight((n) => n + 1)
  }
  const next = () => {
    setFb(null)
    if (i + 1 >= qs.length) onFinish(right)
    else setI(i + 1)
  }
  return (
    <div className="quiz">
      <p className="muted">Questão {i + 1} de {qs.length} · acertos: {right}</p>
      {fb ? (
        <div>
          <p className="prompt">{q.prompt}</p>
          <p className={fb.ok ? 'good' : 'fail'}>{fb.ok ? 'Certo!' : `Errado. Certo: ${fb.expected}`}</p>
          <button className="primary" onClick={next} autoFocus>{i + 1 >= qs.length ? 'Ver resultado' : 'Próxima'}</button>
        </div>
      ) : (
        <QuestionView key={q.id} q={q} onSubmit={submit} maxPlays={3} />
      )}
    </div>
  )
}

export default function ModuleFixation({ levelId, moduleId, nextTo }: { levelId: number; moduleId: string; nextTo: string }) {
  const rows = useModuleRows()
  const p = PRACTICE[moduleId]
  const [quizOn, setQuizOn] = useState(false)
  const [last, setLast] = useState<number | null>(null)
  if (!p || !rows) return null
  const row = rows.get(moduleKey(levelId, moduleId))
  const done = isModuleDone(row, moduleId)

  const finishQuiz = async (right: number) => {
    setQuizOn(false)
    setLast(right)
    await updateModule(levelId, moduleId, (r) => ({
      ...r,
      quizBest: Math.max(r.quizBest ?? 0, right),
      quizPassedAt: r.quizPassedAt ?? (right >= QUIZ_PASS ? Date.now() : undefined),
    }))
  }
  const toggle = (i: number, v: boolean) => updateModule(levelId, moduleId, (r) => {
    r.tasks[i] = v
    return r
  })

  return (
    <section className="fixation">
      <h2>Fixe o conteúdo</h2>
      <p className="muted">O módulo fica concluído quando você passa no questionário e faz todas as tarefas de prática. Faça as tarefas com a guitarra na mão, de preferência em dias diferentes.</p>

      <h3>Prática</h3>
      <ul className="tasks">
        {p.tasks.map((t, i) => (
          <li key={i}>
            <label>
              <input type="checkbox" checked={!!row?.tasks[i]} onChange={(e) => toggle(i, e.target.checked)} />{' '}
              {t.text}
              {(t.minutes || t.bpm) && <span className="muted"> ({[t.minutes && `${t.minutes} min`, t.bpm && `${t.bpm} BPM`].filter(Boolean).join(', ')})</span>}
            </label>
          </li>
        ))}
      </ul>
      {p.tasks.some((t) => t.bpm) && <p><Link to="/ferramentas/metronomo">Abrir metrônomo</Link></p>}

      {!!p.quiz?.length && (
        <>
          <h3>Questionário</h3>
          {row?.quizPassedAt ? (
            <p className="good">Aprovado (melhor resultado: {row.quizBest} de {QUIZ_SIZE}).</p>
          ) : (
            <p className="muted">{QUIZ_SIZE} questões, precisa acertar {QUIZ_PASS}. Pode refazer quantas vezes quiser, cada vez com questões novas.</p>
          )}
          {last !== null && !quizOn && (
            <p className={last >= QUIZ_PASS ? 'good' : 'fail'}>
              Você acertou {last} de {QUIZ_SIZE}. {last >= QUIZ_PASS ? '' : 'Revise o módulo e tente de novo.'}
            </p>
          )}
          {quizOn ? (
            <Quiz trainerIds={p.quiz} onFinish={finishQuiz} />
          ) : (
            <button className={row?.quizPassedAt ? '' : 'primary'} onClick={() => setQuizOn(true)}>
              {row?.quizPassedAt ? 'Refazer para treinar' : last !== null ? 'Tentar de novo' : 'Começar questionário'}
            </button>
          )}
        </>
      )}

      {done && (
        <p className="done-box">
          <span className="badge good">Módulo concluído</span> <Link className="button primary" to={nextTo}>Continuar →</Link>
        </p>
      )}
    </section>
  )
}
