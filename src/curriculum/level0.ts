import type { Level } from './types'

export const level0: Level = {
  id: 0,
  title: 'Diagnóstico de entrada',
  short: 'Entrada',
  weeks: '1 dia',
  goal: 'Confirmar que a troca de acordes abertos está firme antes de começar o nível 1.',
  prerequisite: 'Nenhum.',
  hasTheory: false,
  modules: [],
  practical: [
    {
      id: 'troca-acordes',
      title: 'Troca de 7 acordes abertos',
      mode: 'record',
      bpm: 70,
      instructions: [
        'Toque G, C, D, Em, Am, E e A, nessa ordem, repetindo o ciclo.',
        'Cada acorde dura 4 tempos, tocado em semínimas (uma batida por clique).',
        'Grave 2 minutos seguidos com o metrônomo a 70 BPM, sem parar.',
        'A troca precisa acontecer no tempo 1 do compasso seguinte, sem "buraco" nem atraso.',
      ],
      rubric: ['tempo', 'limpeza', 'andamento'],
      backing: { kind: 'metronome' },
    },
  ],
}
