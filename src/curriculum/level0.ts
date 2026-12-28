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
      summary: 'G, C, D, Em, Am, E e A: como ler o diagrama, onde fica cada nota e som limpo.',
      sections: [
        { type: 'p', text: 'O diagnóstico confere uma coisa só: se você troca os 7 acordes abertos mais usados no tempo, sem parar. Este módulo e o próximo preparam para isso. Se você já faz isso com folga, pode ir direto para a prova.' },
        { type: 'h', text: 'Como ler o diagrama' },
        { type: 'list', items: [
          'As linhas em pé são as cordas: a da esquerda é a corda 6 (E grave, a mais grossa) e a da direita é a corda 1 (E agudo).',
          'As linhas deitadas são as casas. A barra grossa em cima é a pestana do violão (casa 0).',
          'O círculo é a casa que você aperta. O número dentro é só uma sugestão de dedo (1 indicador, 2 médio, 3 anelar, 4 mínimo). Muita gente usa outras digitações, como o A com os dedos 2, 3 e 4 ou o G com os 4 dedos. Vale a que soar limpa e deixar as trocas mais fáceis para você.',
          'Círculo vazio em cima: corda solta, toca sem apertar. × em cima: essa corda não pode soar.',
        ] },
        { type: 'chords', title: 'Os 7 acordes do diagnóstico. Os números são sugestão de dedos; clique em Ouvir para conferir o som.', names: ['G', 'C', 'D', 'Em', 'Am', 'E', 'A'] },
        { type: 'h', text: 'Som limpo' },
        { type: 'list', items: [
          'Aperte com a ponta do dedo, bem perto do traste (a barrinha de metal), não no meio da casa.',
          'O dedo fica "em pé", em arco, para não encostar na corda de baixo.',
          'O polegar fica atrás do braço, mais ou menos no meio da mão. Não aperte com força: só o suficiente para não trastejar.',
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
        { type: 'h', text: 'O que fica igual entre os acordes' },
        { type: 'p', text: 'Antes de treinar uma troca, procure as notas que os dois acordes têm em comum. Na sua digitação, o dedo que aperta essa nota não precisa sair da corda: ele vira o seu dedo-guia. Qual dedo é depende de como você monta o acorde, e tudo bem.' },
        { type: 'list', items: [
          'C ↔ Am: duas notas ficam iguais (corda 4 casa 2 e corda 2 casa 1). Só muda a corda 5 casa 3, que vai para a corda 3 casa 2.',
          'Am ↔ E: a mesma forma, uma corda mais para o lado grave. A mão inteira se move como um bloco.',
          'Em ↔ G: a corda 5 casa 2 existe nos dois. As outras notas mudam: no G entram a corda 6 casa 3 e a corda 1 casa 3 (e a corda 2 casa 3, se você usa o G com 4 dedos).',
          'D ↔ A: os dois giram em torno da casa 2, e a corda 3 casa 2 existe nos dois.',
          'G ↔ C: é a troca mais difícil, porque nenhuma nota fica. Comece pela nota mais grave do C (corda 5 casa 3) e deixe as outras chegarem depois.',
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
