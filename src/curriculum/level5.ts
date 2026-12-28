import type { Level } from './types'

const ARPEJOS = `Arpejos de tétrades, tônica na corda 6 (Gmaj7) e na corda 5 (Cm7)

Gmaj7 (G B D F#), casas 2 a 7
G|---------------4-7-|
D|-----------4-5-----|
A|-------2-5---------|
E|-3-----------------|

Cm7 (C Eb G Bb), casas 3 a 6
B|-------------4-|
G|---------3-5---|
D|-------5-------|
A|-3-6-----------|

Toque subindo e descendo, uma nota por palhetada, falando o grau (1 3 5 7).`

const LICKS5 = `Frases do módulo 5.4

Legato (hammer e pull em semicolcheias), Am:
e|-5h8p5-----------------|
B|-------8p5-------------|
G|-----------7p5---------|
D|---------------7p5-----|

Double stop com bend (corda 3 e 2), Am:
B|-8---8---8-----|
G|-7b9-7b9-7b9r7-|

Sweep curto de tríade (Am, casa 12):
e|-------12-17p12-------|
B|----13---------13-----|
G|-14---------------14--|
  (uma palhetada para cima, escorregando pelas cordas; outra para baixo na volta)`

export const level5: Level = {
  id: 5,
  title: 'Modos, arpejos e improvisação melódica',
  short: 'Solo melódico',
  weeks: '8 a 12 semanas',
  goal: 'Fazer o solo seguir os acordes: notas-alvo, arpejos e a cor de cada modo.',
  prerequisite: 'Nível 4 aprovado, incluindo a prova de retenção.',
  hasTheory: true,
  theoryBlocks: [
    { id: 'A', title: 'Arpejos', detail: '15 questões' },
    { id: 'B', title: 'Modos', detail: '15 questões' },
    { id: 'C', title: 'Escolha de escala', detail: '10 questões' },
    { id: 'D', title: 'Percepção', detail: '15 questões de ouvido' },
    { id: 'R', title: 'Revisão dos níveis 2 a 4', detail: '20% da prova' },
  ],
  modules: [
    {
      id: '5.1',
      title: 'Arpejos e notas-alvo',
      summary: 'Arpejos de tríades e tétrades; a 3ª e a 7ª como notas-alvo.',
      sections: [
        { type: 'p', text: 'Arpejo é o acorde tocado nota por nota. Num solo, é o mapa das notas que mais "combinam" com o acorde do momento.' },
        { type: 'p', text: 'As notas-guia são a 3ª e a 7ª: elas dizem se o acorde é maior ou menor e se é maj7, m7 ou dominante. Cair numa delas no tempo 1 de cada acorde faz o solo soar como se seguisse a harmonia, mesmo usando poucas notas.' },
        { type: 'tab', title: 'Arpejos', text: ARPEJOS },
        { type: 'tip', text: 'Exercício: sobre Am7 – D7, toque só a pentatônica de Am, mas mire o C (3ª de Am7) no tempo 1 do primeiro compasso e o F# (3ª de D7) no tempo 1 do segundo. O F# não está na pentatônica: é exatamente isso que faz a frase soar "certa".' },
        { type: 'trainer', id: 'arpejos', label: 'Treinar: arpejos e notas-guia' },
      ],
    },
    {
      id: '5.2',
      title: 'Modos da escala maior',
      summary: 'Os 7 modos como cor sobre um acorde; foco em jônio, dórico, mixolídio e eólio.',
      sections: [
        { type: 'p', text: 'Um modo é a escala maior começando em outro grau. D dórico tem as mesmas notas de C maior, mas com D como centro. O que muda é o acorde de fundo e, por isso, a função de cada nota.' },
        { type: 'list', items: [
          'Jônio (I): a escala maior. Cor: alegre, resolvida. Grau característico: 4.',
          'Dórico (ii): menor com 6ª maior. Cor: menor "com luz", muito usado no rock e no funk. Grau: 6.',
          'Frígio (iii): menor com b2. Cor: escura, pesada, espanhola. Grau: b2.',
          'Lídio (IV): maior com #4. Cor: flutuante, de trilha sonora. Grau: #4.',
          'Mixolídio (V): maior com b7. Cor: rock e blues, sobre acordes dominantes. Grau: b7.',
          'Eólio (vi): o menor natural. Cor: melancólica. Grau: b6.',
          'Lócrio (vii): instável, sobre m7(b5). Grau: b5.',
        ] },
        { type: 'p', text: 'Para tocar um modo, não decore 7 desenhos novos. Pense na escala maior de origem e destaque o grau característico do modo sobre o acorde de fundo.' },
        { type: 'trainer', id: 'modos', label: 'Treinar: modos' },
      ],
    },
    {
      id: '5.3',
      title: 'Blues avançado',
      summary: 'Pentatônica menor e maior misturadas, mixolídio no blues e notas do acorde em cada mudança.',
      sections: [
        { type: 'list', items: [
          'Pentatônica maior sobre o I7: em A, a pentatônica de F#m (A B C# E F#). Soa mais "doce".',
          'Misturar a b3 (C) e a 3 (C#) no mesmo lick: o bend de C até C# é o som clássico do blues.',
          'Mixolídio no I7: o modo A mixolídio (A B C# D E F# G) contém todas as notas de A7.',
          'Seguir o acorde: no IV7 (D7), mire o F# e o C; no V7 (E7), mire o G# e o D.',
        ] },
        { type: 'tip', text: 'Exercício: improvise 3 voltas de blues em A mudando a nota-alvo a cada acorde. Grave e confira se dá para "ouvir" a troca de acorde só pelo seu solo.' },
        { type: 'trainer', id: 'backing', label: 'Abrir backing track de blues' },
      ],
    },
    {
      id: '5.4',
      title: 'Fraseado e técnica',
      summary: 'Legato, sweep curto de tríade, tapping básico, double stops e bends de duas notas.',
      sections: [
        { type: 'tab', title: 'Frases', text: LICKS5 },
        { type: 'list', items: [
          'Legato: só a primeira nota de cada corda é palhetada. A força vem do martelo da mão esquerda.',
          'Double stop: duas notas juntas, geralmente cordas vizinhas. Fica ótimo com um bend na corda de baixo.',
          'Tapping básico: a mão direita bate uma nota aguda e puxa para a nota da mão esquerda.',
          'Sweep curto: um movimento só da palheta por 3 cordas, com cada nota soando separada.',
        ] },
      ],
    },
    {
      id: '5.5',
      title: 'Construção de solo',
      summary: 'Arco do solo, motivo que se desenvolve e uso de silêncio.',
      sections: [
        { type: 'list', items: [
          'Começo: frases curtas e mais graves, com espaço. Apresente um motivo.',
          'Desenvolvimento: repita o motivo mudando ritmo, região ou final.',
          'Clímax: a região mais aguda, a nota mais longa ou o bend mais forte, perto do fim.',
          'Resolução: volte para uma nota do acorde final, com vibrato.',
        ] },
        { type: 'p', text: 'Os solos mais lembrados do rock dos anos 80 a 2000 são cantáveis: dá para assobiar. Se você não consegue cantar o seu solo, ele provavelmente tem notas demais.' },
      ],
    },
  ],
  practical: [
    {
      id: 'arpejos-ii-v-i',
      title: 'Arpejos sobre ii-V-I a 90 BPM',
      mode: 'record',
      bpm: 90,
      instructions: ['Arpejos de Dm7, G7 e Cmaj7, e depois de Am7, D7 e Gmaj7, em colcheias, um compasso por acorde.', 'Cada arpejo sobe e desce sem parar.'],
      rubric: ['tempo', 'limpeza', 'andamento'],
      backing: { kind: 'progression', chords: ['Dm7', 'G7', 'Cmaj7', 'Cmaj7', 'Am7', 'D7', 'Gmaj7', 'Gmaj7'] },
    },
    {
      id: 'notas-alvo',
      title: 'Solo com nota-alvo em cada acorde',
      mode: 'record',
      bpm: 80,
      instructions: ['Sobre Am – F – C – G (o app toca em loop), improvise 4 voltas.', 'No tempo 1 de cada acorde, a nota precisa ser a 3ª ou a 7ª do acorde. Ouça a gravação e confira cada troca.'],
      rubric: ['tempo', 'limpeza', 'afinacao'],
      backing: { kind: 'progression', chords: ['Am', 'F', 'C', 'G'] },
    },
    {
      id: 'legato',
      title: 'Frase em legato a 90 BPM',
      mode: 'record',
      bpm: 90,
      instructions: ['Frase de legato do módulo 5.4, em semicolcheias, 4 vezes seguidas.', 'Todas as notas com o mesmo volume, sem palhetar o que é ligado.'],
      rubric: ['tempo', 'limpeza', 'andamento'],
      backing: { kind: 'metronome' },
    },
  ],
  application: {
    title: 'Solo composto e blues seguindo os acordes',
    instructions: [
      'Componha e grave um solo de 16 compassos para a música do nível 4.',
      'Depois improvise 3 voltas de blues seguindo os acordes, no backing track.',
      'Escreva o solo composto em tablatura no campo abaixo.',
    ],
    checklist: [
      'O solo tem 16 compassos',
      'Há um motivo inicial que reaparece desenvolvido',
      'Há um clímax claro e uma resolução',
      'Pelo menos 4 notas-alvo (3ª ou 7ª) caem em tempos fortes',
      'No blues, a troca de acorde dá para ouvir pelo solo',
      'No blues, não repeti o mesmo lick inteiro',
      'Escrevi o solo em tablatura',
    ],
    needsText: true,
  },
}
