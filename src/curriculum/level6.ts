import type { Level } from './types'

const SEC_DOM = `Dominantes secundários em C maior

Sem:   | C    | Am   | Dm   | G    |
Com:   | C    | E7   | Am   | A7   | Dm   | G7   | C   |
              V7/vi         V7/ii

Cada V7/x é o acorde 7 construído uma 5ª justa acima do alvo.
O E7 tem G#, que não existe em C: é essa nota que "puxa" para o Am.`

const MINOR_BLUES = `Blues menor em A (12 compassos)

| Am7 | Am7 | Am7 | Am7 |
| Dm7 | Dm7 | Am7 | Am7 |
| F7  | E7  | Am7 | E7  |

Escala: pentatônica de Am e blues de Am; sobre o E7, mire o G# (3ª do E7).`

export const level6: Level = {
  id: 6,
  title: 'Harmonia avançada, arranjo e repertório',
  short: 'Avançado',
  weeks: '12 semanas ou mais',
  goal: 'Entender e usar dominantes secundários, modulação e rearmonização, e arranjar uma música completa.',
  prerequisite: 'Nível 5 aprovado, incluindo a prova de retenção.',
  hasTheory: true,
  theoryBlocks: [
    { id: 'A', title: 'Dominantes secundários', detail: '15 questões' },
    { id: 'B', title: 'Modulação', detail: '10 questões' },
    { id: 'C', title: 'Rearmonização', detail: '10 questões' },
    { id: 'D', title: 'Análise', detail: '2 progressões, nota por acorde' },
    { id: 'R', title: 'Revisão dos níveis 3 a 5', detail: '25% da prova' },
  ],
  modules: [
    {
      id: '6.1',
      title: 'Dominantes secundários',
      summary: 'O V7 de cada acorde do campo e como ele cria movimento.',
      sections: [
        { type: 'p', text: 'Todo acorde maior ou menor do campo pode ganhar o seu próprio dominante: um acorde 7 uma 5ª justa acima dele. Em C, o V7 de Am é E7, o V7 de Dm é A7, o V7 de G é D7.' },
        { type: 'tab', title: 'Exemplo', text: SEC_DOM },
        { type: 'p', text: 'Na análise, escreva V7/vi, V7/ii, V7/V. O acorde do diminuto (vii°) não recebe dominante secundário, porque não funciona como centro.' },
        { type: 'tip', text: 'Exercício: pegue a progressão da sua música do nível 4 e coloque um dominante secundário antes de um acorde. Toque as duas versões e compare.' },
        { type: 'trainer', id: 'secundarios', label: 'Treinar: dominantes secundários' },
      ],
    },
    {
      id: '6.2',
      title: 'Modulação',
      summary: 'Troca de tom por acorde pivô, modulação direta e a subida de tom no refrão final.',
      sections: [
        { type: 'list', items: [
          'Acorde pivô: um acorde que existe nos dois tons. De C para G, o Am é vi em C e ii em G.',
          'Modulação direta: a música simplesmente muda de tom, normalmente no início de uma parte nova.',
          'Subida de tom no refrão final: subir meio tom ou um tom inteiro para o último refrão. É muito comum nas baladas de rock dos anos 80 a 2000.',
        ] },
        { type: 'p', text: 'Para saber se houve modulação, procure um novo V7 que resolve sempre no mesmo acorde e notas que não existiam no tom anterior.' },
        { type: 'trainer', id: 'modulacao', label: 'Treinar: modulação e rearmonização' },
      ],
    },
    {
      id: '6.3',
      title: 'Rearmonização',
      summary: 'Trocar acordes mantendo a melodia: substituição por função e por nota comum.',
      sections: [
        { type: 'list', items: [
          'Mesma função: I pode virar vi ou iii (tônica); IV pode virar ii (subdominante).',
          'Nota comum: qualquer acorde que contenha a nota da melodia pode ficar embaixo dela.',
          'Dominante secundário antes do alvo, para dar mais movimento.',
          'Empréstimo modal (nível 4): iv, bVI e bVII trazem cor menor a uma música maior.',
        ] },
        { type: 'tip', text: 'A melodia manda: depois de rearmonizar, cante a melodia por cima. Se alguma nota soar errada, o acorde não contém essa nota nem a trata como passagem.' },
      ],
    },
    {
      id: '6.4',
      title: 'Blues menor',
      summary: 'Forma, escala e o V7 do tom menor.',
      sections: [
        { type: 'tab', title: 'Forma', text: MINOR_BLUES },
        { type: 'p', text: 'O blues menor é mais sombrio que o blues dominante. A mudança mais característica é o F7 indo para E7 nos compassos 9 e 10.' },
      ],
    },
    {
      id: '6.5',
      title: 'Arranjo e gravação',
      summary: 'Partes de guitarra que se complementam, dinâmica e uma gravação caseira organizada.',
      sections: [
        { type: 'list', items: [
          'Divida as funções: base de acordes, riff, guitarra de textura (arpejo ou nota longa) e solo.',
          'Duas guitarras não devem tocar a mesma coisa na mesma região. Se uma está grave, a outra vai para o agudo ou usa inversões.',
          'Dinâmica entre as partes: verso mais leve, refrão mais cheio, ponte diferente das duas.',
          'Gravação: clique no fone, uma faixa por instrumento e guitarra base dobrada (gravada duas vezes).',
        ] },
      ],
    },
  ],
  practical: [
    {
      id: 'progressao-secundarios',
      title: 'Progressão com dominantes secundários',
      mode: 'record',
      bpm: 80,
      instructions: ['Base em colcheias sobre C – E7 – Am – A7 – Dm – G7 – C – C, duas voltas, sem parar nas trocas.'],
      rubric: ['tempo', 'limpeza', 'andamento'],
      backing: { kind: 'metronome' },
    },
    {
      id: 'blues-menor',
      title: 'Solo sobre blues menor',
      mode: 'record',
      bpm: 75,
      instructions: ['Improvise 2 voltas sobre o blues menor em A (o app toca em loop).', 'No E7, mire o G#. Ouça a gravação e confira.'],
      rubric: ['tempo', 'limpeza', 'afinacao', 'dinamica'],
      backing: { kind: 'progression', chords: ['Am7', 'Am7', 'Am7', 'Am7', 'Dm7', 'Dm7', 'Am7', 'Am7', 'F7', 'E7', 'Am7', 'E7'] },
    },
    {
      id: 'ouvido-6',
      title: 'Transcrição de progressão',
      mode: 'ear',
      earMinutes: 10,
      earKind: 'secondary',
      instructions: ['O app toca, em loop, 4 acordes de um tom sorteado: um deles é um dominante secundário que resolve no acorde seguinte.', 'Em até 10 minutos, escreva os 4 acordes com a grafia certa (o dominante com o 7). Errar um acorde reprova.'],
      rubric: [],
    },
  ],
  application: {
    title: 'EP: 2 músicas originais e 1 arranjo próprio',
    instructions: [
      'Grave 2 músicas suas e 1 cover rearranjado (por exemplo, uma balada de rock em outro andamento ou com outra harmonia).',
      'Cada música precisa de pelo menos 2 guitarras com papéis diferentes.',
      'Em pelo menos uma música, use um dominante secundário e uma modulação.',
      'Descreva no campo abaixo a forma, os acordes com análise e o que cada guitarra faz.',
    ],
    checklist: [
      'Gravei 2 músicas originais e 1 arranjo',
      'Cada faixa tem pelo menos 2 guitarras com papéis diferentes',
      'Usei um dominante secundário e escrevi a análise',
      'Usei uma modulação e marquei onde acontece',
      'Há um solo construído com motivo, clímax e resolução',
      'A dinâmica muda entre as partes',
      'Escrevi a análise de todos os acordes',
    ],
    needsText: true,
  },
}
