import type { Level } from './types'

const LICKS = `Licks em Am, forma 1 (casa 5)
Legenda: h = hammer-on, p = pull-off, b = bend (o número depois é a nota alvo),
r = solta o bend, / = slide, ~ = vibrato

Lick 1: bend de um tom na corda 3, resolvendo na tônica
G|-7b9--7b9r7-5----|
D|---------------7~|

Lick 2: pergunta (sobe) e resposta (desce)
B|-------5-8-|  B|-8-5-------|
G|---5-7-----|  G|-----7-5---|
D|-7---------|  D|---------7~|

Lick 3: hammer e pull na corda 1
e|-5h8p5-----5h8p5---|
B|-------8-5-------8~|

Lick 4: bend na corda 2 com nota da corda 1
e|------5--5--|
B|-8b10----8b10r8-5~|

Lick 5: blue note (b5) de passagem
G|-5-------------|
D|---5-6-7-5-----|
A|-----------7~--|

Lick 6: slide até a forma 1, terminando na quinta (E)
A|-----------5-7~|
E|-3/5-8-5-------|

Lick 7: repetição em tercina
B|-8--5----8--5----8--5----|
G|------7------7------7~---|

Lick 8: double stop (duas cordas juntas)
e|-5--5--5-----|
B|-5--5--5-8-5-|
G|-------------7~|

Lick 9: bend de meio tom (b3 até a 3)
G|-5b6--5----|
D|--------7~-|

Lick 10: final clássico de turnaround
e|-8-5-----------|
B|-----8-5-------|
G|---------7-5---|
D|-------------7~|`

export const level2: Level = {
  id: 2,
  title: 'Pentatônica, blues e primeiros solos',
  short: 'Pentatônica e blues',
  weeks: '6 a 8 semanas',
  goal: 'Começar a solar: pentatônica no braço inteiro, bends afinados e a forma do blues de 12 compassos.',
  prerequisite: 'Nível 1 aprovado, incluindo a prova de retenção.',
  hasTheory: true,
  theoryBlocks: [
    { id: 'A', title: 'Pentatônica', detail: '15 questões, 40 s cada, grafia exata' },
    { id: 'B', title: 'Formas', detail: '15 questões, 15 a 25 s cada' },
    { id: 'C', title: 'Blues', detail: '10 questões, incluindo escrever 12 compassos' },
    { id: 'D', title: 'Percepção', detail: '10 questões de ouvido' },
    { id: 'R', title: 'Revisão do nível 1', detail: '20% da prova' },
  ],
  modules: [
    {
      id: '2.1',
      title: 'Pentatônica menor, forma 1',
      summary: 'Graus 1, b3, 4, 5, b7 e como a tônica na corda 6 define o tom.',
      sections: [
        { type: 'p', text: 'A pentatônica menor tem 5 notas e é a escala mais usada em solos de rock e blues. Em lá menor (Am) as notas são A, C, D, E e G.' },
        { type: 'p', text: 'Mais importante que as notas são os graus, a distância de cada nota até a tônica: 1 (tônica), b3 (terça menor, 3 semitons), 4 (5 semitons), 5 (7 semitons) e b7 (sétima menor, 10 semitons). Com os graus você monta a escala em qualquer tom.' },
        { type: 'pentaShape', title: 'Forma 1 de Am (tônicas em destaque)', key: 'A', shape: 1, showDegrees: true },
        { type: 'p', text: 'A forma 1 começa na tônica da corda 6. Para tocar em outro tom, é só mover a forma inteira: em Em ela começa na casa 0 ou 12, em Gm na casa 3, em Dm na casa 10.' },
        { type: 'h', text: 'Grafia correta' },
        { type: 'p', text: 'Cada grau usa uma letra fixa: a b3 é sempre a terceira letra a partir da tônica. Por isso a pentatônica de F#m é F# A B C# E (e não Gb A B Db E), e a de Bbm é Bb Db Eb F Ab. A prova cobra a grafia exata.' },
        { type: 'tip', text: 'Toque a forma sempre começando e terminando na tônica, e fale o grau de cada nota. Isso cria o hábito de "ouvir" onde está o repouso.' },
        { type: 'trainer', id: 'tonica-formas', label: 'Treinar: tônicas nas formas' },
      ],
    },
    {
      id: '2.2',
      title: 'Técnicas de expressão',
      summary: 'Hammer-on, pull-off, slide, bend e vibrato.',
      sections: [
        { type: 'list', items: [
          'Hammer-on (h): toque uma nota e "martele" outro dedo numa casa mais alta, sem palhetar.',
          'Pull-off (p): o contrário. Puxe o dedo da corda para o lado, fazendo soar a nota de baixo.',
          'Slide (/ ou \\): toque e deslize o dedo até outra casa sem soltar a pressão.',
          'Bend (b): empurre a corda para cima (ou puxe para baixo, nas cordas graves) até a nota subir meio tom ou um tom.',
          'Vibrato (~): pequenas oscilações regulares de bend numa nota longa.',
        ] },
        { type: 'h', text: 'Bend afinado' },
        { type: 'p', text: 'Um bend desafinado é o erro que mais denuncia um iniciante. O método: toque primeiro a nota alvo (2 casas acima para um tom), memorize o som, volte e chegue nela com o bend. Use 2 ou 3 dedos juntos empurrando a corda.' },
        { type: 'tip', text: 'Na forma 1 de Am, os bends mais usados são: corda 3 casa 7 subindo um tom (D para E) e corda 2 casa 8 subindo um tom (G para A).' },
        { type: 'trainer', id: 'bend', label: 'Treinar: bend afinado' },
      ],
    },
    {
      id: '2.3',
      title: 'Blues de 12 compassos',
      summary: 'Forma I-IV-V, acordes com sétima, quick change, turnaround e shuffle.',
      sections: [
        { type: 'p', text: 'O blues de 12 compassos usa três acordes: o I (do tom), o IV (4 notas acima) e o V (5 notas acima). Em lá: A7, D7 e E7. Os acordes com sétima (7) dão o som característico do blues.' },
        { type: 'tab', title: 'Forma padrão (um acorde por compasso)', text: '| A7 | A7 | A7 | A7 |\n| D7 | D7 | A7 | A7 |\n| E7 | D7 | A7 | E7 |' },
        { type: 'list', items: [
          'Quick change: o compasso 2 vai para o IV (D7) e volta para o I no compasso 3.',
          'Turnaround: os compassos 11 e 12, que "viram" a forma de volta para o começo. O V no compasso 12 puxa para o I.',
          'Shuffle: as colcheias são tocadas com balanço, a primeira longa e a segunda curta (como uma tercina com a nota do meio calada).',
        ] },
        { type: 'tab', title: 'Riff boogie de shuffle em A', text: 'D|-2-2-4-4-5-5-4-4-|\nA|-0-0-0-0-0-0-0-0-|  (sobre A7: tônica com 5, 6 e b7)\nPara D7: corda 4 solta + o mesmo desenho na corda 3.\nPara E7: corda 6 solta + o mesmo desenho na corda 5.' },
        { type: 'trainer', id: 'backing', label: 'Abrir backing track de blues' },
      ],
    },
    {
      id: '2.4',
      title: 'Escala blues e frases',
      summary: 'A blue note, licks, pergunta e resposta, e respiração entre frases.',
      sections: [
        { type: 'p', text: 'A escala blues é a pentatônica menor com uma nota a mais: a b5 (quinta diminuta), a "blue note". Em Am: A C D Eb E G. Ela soa melhor de passagem, entre o 4 e o 5, do que parada.' },
        { type: 'h', text: 'Como uma frase funciona' },
        { type: 'list', items: [
          'Pergunta e resposta: uma frase sobe ou fica "em suspenso"; a seguinte responde e repousa.',
          'Repetição com variação: repita uma ideia e mude só o final. É assim que o ouvinte acompanha o solo.',
          'Respiração: deixe espaço. Um solo sem pausas soa como exercício, não como música.',
          'Termine frases importantes na tônica, de preferência com vibrato.',
        ] },
        { type: 'tab', title: 'Os 10 licks do nível', text: LICKS },
      ],
    },
    {
      id: '2.5',
      title: 'As 5 formas da pentatônica',
      summary: 'Como as formas se encaixam e cobrem o braço inteiro.',
      sections: [
        { type: 'p', text: 'As mesmas 5 notas aparecem no braço inteiro, organizadas em 5 formas que se encaixam como peças: a última nota de uma forma em cada corda é a primeira da forma seguinte.' },
        { type: 'pentaShape', title: 'Forma 2 de Am', key: 'A', shape: 2, showDegrees: true },
        { type: 'pentaShape', title: 'Forma 3 de Am', key: 'A', shape: 3, showDegrees: true },
        { type: 'pentaShape', title: 'Forma 4 de Am', key: 'A', shape: 4, showDegrees: true },
        { type: 'pentaShape', title: 'Forma 5 de Am', key: 'A', shape: 5, showDegrees: true },
        { type: 'tip', text: 'Aprenda cada forma pelas tônicas, não pelo desenho. Se você sabe onde estão as tônicas, o resto da forma se organiza em volta delas.' },
        { type: 'p', text: 'Exercício de conexão: toque uma frase na forma 1, repita a mesma frase uma oitava acima na forma 4 e depois na forma 5. As mesmas notas, outro lugar.' },
      ],
    },
    {
      id: '2.6',
      title: 'Arpejo com palheta',
      summary: 'Acordes tocados nota a nota, como nas intros de baladas de rock.',
      sections: [
        { type: 'p', text: 'Arpejar é tocar as notas do acorde uma de cada vez, deixando todas soarem. É o som das intros limpas de muitas baladas de rock dos anos 90 e 2000 antes do refrão com distorção.' },
        { type: 'tab', title: 'Padrão em colcheias sobre Am, F, C, G', text: '    Am               F\ne|-------0-------|-------1-------|\nB|-----1---1-----|-----1---1-----|\nG|---2-------2---|---2-------2---|\nD|-2-------------|-3-------------|\n    C                G\ne|-------0-------|-------3-------|\nB|-----1---1-----|-----0---0-----|\nG|---0-------0---|---0-------0---|\nA|-3-------------|---------------|\nE|---------------|-3-------------|' },
        { type: 'list', items: [
          'Mantenha o acorde inteiro pressionado, mesmo tocando uma corda por vez.',
          'Palhetada para baixo nas notas graves e alternada nas agudas.',
          'Deixe as notas se sobreporem: nada de abafar entre elas.',
        ] },
      ],
    },
  ],
  practical: [
    {
      id: 'formas-am',
      title: '5 formas de Am a 90 BPM',
      mode: 'record',
      bpm: 90,
      instructions: ['Toque as 5 formas da pentatônica de Am, subindo e descendo cada uma, em colcheias.', 'Sem parar entre as formas: da forma 1 vá direto para a 2, e assim por diante.'],
      rubric: ['tempo', 'limpeza', 'andamento'],
      backing: { kind: 'metronome' },
    },
    {
      id: 'bends',
      title: '5 bends afinados',
      mode: 'bends',
      instructions: ['O app toca a nota alvo e mostra de onde partir. Faça o bend e sustente na nota alvo.', 'Cada bend precisa ficar a no máximo 15 cents da nota alvo, medido pelo microfone.'],
      bends: { count: 5, toleranceCents: 15 },
      rubric: ['afinacao'],
    },
    {
      id: 'shuffle-e',
      title: 'Shuffle de 12 compassos em E a 90 BPM',
      mode: 'record',
      bpm: 90,
      instructions: ['Riff boogie de shuffle em E (E7, A7, B7), duas voltas completas.', 'Turnaround correto no fim de cada volta.'],
      rubric: ['tempo', 'limpeza', 'andamento'],
      backing: { kind: 'metronome' },
    },
    {
      id: 'licks',
      title: '3 licks a 80 BPM',
      mode: 'record',
      bpm: 80,
      instructions: ['Toque os licks 1, 4 e 10 do módulo 2.4, um depois do outro, com 1 compasso de pausa entre eles.', 'Bends precisam chegar na nota alvo.'],
      rubric: ['tempo', 'limpeza', 'andamento', 'afinacao'],
      backing: { kind: 'metronome' },
    },
    {
      id: 'arpejo',
      title: 'Intro arpejada a 70 BPM',
      mode: 'record',
      bpm: 70,
      instructions: ['Padrão de arpejo do módulo 2.6 sobre Am, F, C, G, 4 voltas.', 'Todas as notas devem soar e se sobrepor, sem trastejar.'],
      rubric: ['tempo', 'limpeza', 'andamento'],
      backing: { kind: 'metronome' },
    },
  ],
  application: {
    title: 'Improviso de blues e solo escrito',
    instructions: [
      'Improvise 2 voltas de blues em A (24 compassos) sobre o backing track a 80 BPM e grave.',
      'Depois escreva em tablatura um solo de 8 compassos sobre Am, F, C, G (2 compassos por acorde).',
    ],
    checklist: [
      'Usei pelo menos 3 formas diferentes da pentatônica',
      'Fiz pelo menos 4 bends afinados',
      'Notas longas têm vibrato',
      'Há pergunta e resposta audíveis',
      'Há pausas entre as frases',
      'A última nota de cada volta é a tônica (A)',
      'O solo escrito tem 8 compassos e está em tablatura com ritmo indicado',
    ],
    needsText: true,
  },
}
