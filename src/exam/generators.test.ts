import { describe, expect, it } from 'vitest'
import { buildRetentionExam, buildTheoryExam } from './exams'
import { FIGURES } from './generators/rhythm'
import { qPentaNotes } from './generators/level2'
import { seeded } from './rng'
import type { Question, Response } from './types'

/** Monta a resposta certa a partir do texto "expected" mostrado na correção. */
function correctResponse(q: Question): Response {
  const e = q.expected
  switch (q.input.kind) {
    case 'text': {
      const first = e.split(' ou ')[0].replace(/\s+\(.*\)$/, '')
      return { text: first }
    }
    case 'texts':
      return { texts: e.includes(' | ') ? e.split(' | ') : e.split(' ') }
    case 'fretboard':
      return {
        positions: [...e.matchAll(/corda (\d) casa (\d+)/g)].map((m) => ({ string: +m[1], fret: +m[2] })),
      }
    case 'choice':
      return { choice: q.input.options.indexOf(e) }
    case 'sequence':
      return { sequence: e.split(', ').map((l) => FIGURES.find((f) => f.label === l)!.id) }
  }
}

describe('provas geradas', () => {
  for (const level of [1, 2, 3, 4, 5, 6]) {
    it(`nível ${level}: toda resposta certa é aceita e resposta vazia é recusada (50 provas)`, () => {
      for (let seed = 1; seed <= 50; seed++) {
        const exam = buildTheoryExam(level, seed)
        for (const b of exam.blocks)
          for (const q of b.questions) {
            expect(q.check(correctResponse(q)), `${q.id}: ${q.prompt} -> ${q.expected}`).toBe(true)
            expect(q.check({})).toBe(false)
          }
      }
    })
  }

  it('nível 1 tem os blocos e tamanhos do documento', () => {
    const e = buildTheoryExam(1, 7)
    expect(e.blocks.map((b) => [b.id, b.questions.length])).toEqual([
      ['A', 20],
      ['B', 15],
      ['C', 10],
    ])
  })

  it('nível 2 tem 20% de revisão do nível 1', () => {
    const e = buildTheoryExam(2, 7)
    const total = e.blocks.reduce((s, b) => s + b.questions.length, 0)
    const review = e.blocks.find((b) => b.id === 'R')!.questions.length
    expect(review / total).toBeCloseTo(0.2, 1)
  })

  it('nível 3 tem 5 blocos, revisão de 20% e 80 questões principais', () => {
    const e = buildTheoryExam(3, 11)
    expect(e.blocks.map((b) => b.id)).toEqual(['A', 'B', 'C', 'D', 'E', 'R'])
    const main = e.blocks.filter((b) => b.id !== 'R').reduce((s, b) => s + b.questions.length, 0)
    expect(main).toBe(80)
    expect(e.blocks.at(-1)!.questions).toHaveLength(20)
  })

  it('duas provas com sementes diferentes não são iguais', () => {
    const a = buildTheoryExam(1, 1).blocks[0].questions.map((q) => q.prompt)
    const b = buildTheoryExam(1, 2).blocks[0].questions.map((q) => q.prompt)
    expect(a).not.toEqual(b)
  })

  it('retenção tem 10 questões e corte de 80%', () => {
    const r = buildRetentionExam(2, 3)
    expect(r.blocks[0].questions).toHaveLength(10)
    expect(r.passPct).toBe(0.8)
  })

  it('pentatônica exige grafia correta', () => {
    const q = qPentaNotes(seeded(1), 'x', 'F#')
    expect(q.check({ texts: ['F#', 'A', 'B', 'C#', 'E'] })).toBe(true)
    expect(q.check({ texts: ['Gb', 'A', 'B', 'Db', 'E'] })).toBe(false)
    expect(q.check({ texts: ['F#', 'A', 'B', 'E', 'C#'] })).toBe(false)
  })
})
