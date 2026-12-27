import type { Level } from './types'

export const level0: Level = {
  id: 0,
  title: 'Diagnóstico de entrada',
  short: 'Entrada',
  weeks: '1 dia a 2 semanas',
  goal: 'Confirmar que a troca de acordes abertos está firme antes de começar o nível 1. Se precisar, os 2 módulos de preparação ensinam as formas e a troca no tempo.',
  prerequisite: 'Nenhum.',
  hasTheory: false,
  modules: [
    {
      id: '0.1',
      title: 'Os 7 acordes abertos',
      summary: 'G, C, D, Em, Am, E e A: como ler o diagrama, posição dos dedos e som limpo.',
      sections: [
        { type: 'p', text: 'O diagnóstico confere uma coisa só: se você troca os 7 acordes abertos mais usados no tempo, sem parar. Este módulo e o próximo preparam para isso. Se você já faz isso com folga, pode ir direto para a prova.' },
        { type: 'h', text: 'Como ler o diagrama' },
        { type: 'list', items: [
          'As linhas em pé são as cordas: a da esquerda é a corda 6 (E grave, a mais grossa) e a da direita é a corda 1 (E agudo).',
          'As linhas deitadas são as casas. A barra grossa em cima é a pestana do violão (casa 0).',
          'O círculo com número é onde o dedo aperta. Dedos: 1 indicador, 2 médio, 3 anelar, 4 mínimo.',
          'Círculo vazio em cima: corda solta, toca sem apertar. × em cima: essa corda não pode soar.',
        ] },
        { type: 'chords', title: 'Os 7 acordes do diagnóstico (clique em Ouvir para conferir o som)', names: ['G', 'C', 'D', 'Em', 'Am', 'E', 'A'] },
        { type: 'h', text: 'Som limpo' },
        { type: 'list', items: [
          'Aperte com a ponta do dedo, bem perto do traste (a barrinha de metal), não no meio da casa.',
          'O dedo fica "em pé", em arco, para não encostar na corda de baixo.',
          'O polegar fica atrás do braço, mais ou menos atrás do dedo 2. Não aperte com força: só o suficiente para não trastejar.',
          'Teste corda por corda: toque cada corda do acorde separada. Se alguma sair abafada ou com chiado, ajuste o dedo antes de seguir.',
        ] },
        { type: 'tip', text: 'Exercício: forme o acorde, toque corda por corda, tire a mão do braço, e forme de novo. Faça 10 vezes por acorde. O objetivo é os dedos caírem juntos, não um de cada vez.' },
        { type: 'trainer', id: 'acordes-abertos', label: 'Treinar: reconhecer formas e som' },
      ],
    },
    {
      id: '0.2',
      title: 'Troca de acordes no tempo',
      summary: 'Dedos-guia, antecipar a troca e o exercício de 1 minuto.',
      sections: [
        { type: 'p', text: 'A maior parte das paradas acontece na troca. O segredo é mover o mínimo possível e começar a sair do acorde um pouco antes do tempo 1.' },
        { type: 'h', text: 'Dedos-guia' },
        { type: 'list', items: [
          'C ↔ Am: os dedos 1 e 2 ficam no lugar. Só o dedo 3 muda de corda (corda 5 casa 3 → corda 3 casa 2).',
          'Am ↔ E: a mesma forma, uma corda acima. Mova os 3 dedos juntos, como um bloco.',
          'Em ↔ G: no Em os dedos 2 e 3 estão nas cordas 5 e 4, casa 2. No G o dedo 2 vai para a corda 6 (casa 3), o dedo 1 entra na corda 5 (casa 2) e o dedo 3 vai para a corda 1 (casa 3). Treine primeiro só o dedo 2, que é o guia.',
          'D ↔ A: os dois acordes ficam em volta da casa 2. No A, os três dedos ficam lado a lado nas cordas 4, 3 e 2, casa 2.',
          'G ↔ C: é a troca mais difícil, porque os 3 dedos mudam. O dedo 3 vai da corda 1 para a corda 5, o dedo 2 da corda 6 para a corda 4 e o dedo 1 da corda 5 para a corda 2. Comece pelo dedo 3, que define a nota mais grave do C.',
        ] },
        { type: 'chords', names: ['C', 'Am', 'E', 'Em', 'G'] },
        { type: 'h', text: 'Antecipar a troca' },
        { type: 'p', text: 'Com 4 batidas por acorde, use a quarta batida para tirar os dedos e já ir para o próximo acorde. Pode tocar essa batida com cordas soltas: é normal e quase não se ouve. O importante é o tempo 1 do próximo acorde cair no clique, com o acorde já formado.' },
        { type: 'tip', text: 'Exercício de 1 minuto: escolha 2 acordes, ligue um cronômetro e troque entre eles o mais rápido possível, tocando uma batida em cada. Conte as trocas. Anote o número e repita todo dia. Quando passar de 40 trocas por minuto, o par está pronto.' },
        { type: 'trainer', id: 'troca', label: 'Abrir o treino de troca no tempo' },
        { type: 'trainer', id: 'metronomo', label: 'Abrir metrônomo' },
      ],
    },
  ],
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
