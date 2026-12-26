import type { Level } from './types'

const TETRADES = `Formas de tétrades (exemplos em G, tônica na corda 6, e em C, tônica na corda 5)

Tônica na corda 6                        Tônica na corda 5
     Gmaj7  Gm7  G7  Gm7(b5)                  Cmaj7  Cm7  C7  Cm7(b5)
e|-  x      x    x   x                   e|-  x      x    x   x
B|-  3      3    3   2                   B|-  5      4    5   4
G|-  4      3    4   3                   G|-  4      3    3   3
D|-  4      3    3   3                   D|-  5      5    5   4
A|-  x      x    x   x                   A|-  3      3    3   3
E|-  3      3    3   3                   E|-  x      x    x   x

Toque só as 4 cordas com número; abafe as outras com os dedos que sobram.`

const DROP_D = `Afinação drop D: afrouxe a corda 6 de E para D (um tom abaixo).
Confira: a corda 6 na casa 12 tem que soar igual à corda 4 solta.

Power chord de um dedo (cordas 6, 5 e 4 na mesma casa):
D|-0-2-3-5-|
A|-0-2-3-5-|
D|-0-2-3-5-|
   D5 E5 F5 G5

Riff da prova (110 BPM, colcheias, PM = palm mute)
D|-----------------|-----------5-3-|
A|-----------------|-----------5-3-|
D|-0-0-0-0-0-0-3-0-|-0-0-0-0-0-5-3-|
   PM----------      PM--------
Repita 8 vezes (16 compassos). O último par de acordes de cada 2 compassos (G5, F5) soa aberto.`

const ESTRUTURA = `Estrutura de 32 compassos para a prova (80 BPM)
Verso (16 compassos): Am – F – C – G arpejado, limpo, fraco
Refrão (16 compassos): F – C – G – Am em acordes cheios, forte

O contraste vem da mão direita: arpejo leve no verso, palhetada cheia no refrão.`

export const level4: Level = {
  id: 4,
  title: 'Harmonia aplicada e composição de músicas',
  short: 'Composição',
  weeks: '8 a 10 semanas',
  goal: 'Escrever músicas inteiras no estilo que você gosta: tons menores, acordes emprestados, drop D, riffs com identidade e forma de canção.',
  prerequisite: 'Nível 3 aprovado, incluindo a prova de retenção.',
  hasTheory: true,
  theoryBlocks: [
    { id: 'A', title: 'Tétrades', detail: '15 questões' },
    { id: 'B', title: 'Tom menor', detail: '10 questões' },
    { id: 'C', title: 'Empréstimo modal', detail: '10 questões' },
    { id: 'D', title: 'Análise', detail: '2 progressões de 8 acordes: cada acorde mal classificado desconta' },
    { id: 'E', title: 'Percepção', detail: '15 questões de ouvido' },
    { id: 'R', title: 'Revisão dos níveis 1 a 3', detail: '20% da prova' },
  ],
  modules: [
    {
      id: '4.1',
      title: 'Tétrades',
      summary: 'maj7, m7, 7, m7(b5) e dim7; campo harmônico em tétrades; acordes 9 e 13 no blues.',
      sections: [
        { type: 'p', text: 'Tétrade é a tríade mais a sétima. A sétima muda muito a cor do acorde, e ela é o que dá o som "sofisticado" das baladas e o som "sujo" do blues.' },
        { type: 'list', items: [
          'maj7 (1 3M 5J 7M): sonhador, suave. Cmaj7 = C E G B.',
          'm7 (1 3m 5J 7m): menor mais macio. Dm7 = D F A C.',
          '7, dominante (1 3M 5J 7m): tenso, pede resolução. É o acorde do blues. G7 = G B D F.',
          'm7(b5), meio-diminuto (1 3m 5d 7m): o vii do tom maior. Bm7(b5) = B D F A.',
          'dim7 (1 3m 5d 7d): simétrico, muito tenso. Bdim7 = B D F Ab.',
        ] },
        { type: 'tab', title: 'Formas', text: TETRADES },
        { type: 'h', text: 'Campo harmônico em tétrades' },
        { type: 'tab', title: 'Em C', text: '  Imaj7   iim7   iiim7   IVmaj7   V7   vim7   viim7(b5)\n  Cmaj7   Dm7    Em7     Fmaj7    G7   Am7    Bm7(b5)' },
        { type: 'p', text: 'Só o V é dominante (7). É por isso que o V7 puxa tanto para o I: ele é o único acorde do campo com terça maior e sétima menor juntas.' },
        { type: 'p', text: 'No blues, os três acordes viram dominantes (I7, IV7, V7), mesmo "fora" do campo. Os acordes 9 (dominante com 9ª) e 13 deixam o shuffle mais rico.' },
        { type: 'trainer', id: 'tetrades', label: 'Treinar: tétrades' },
      ],
    },
    {
      id: '4.2',
      title: 'Tonalidade menor',
      summary: 'Menor natural e harmônica, por que o V vira maior, e progressões menores típicas.',
      sections: [
        { type: 'p', text: 'A escala menor natural tem a fórmula T S T T S T T. Em Am: A B C D E F G, as mesmas notas de C maior. O campo menor natural fica: i, ii°, bIII, iv, v, bVI, bVII.' },
        { type: 'p', text: 'O problema: o v é menor (Em em Am) e não tem a força de resolução do V7. A solução é a menor harmônica, que sobe o 7º grau meio tom (G vira G#). Com isso o v vira V7 (E7), e a volta para Am fica forte.' },
        { type: 'tip', text: 'Na prática, músicas em tom menor misturam as duas: usam o bVII e o bVI da menor natural e o V7 da harmônica na hora de resolver.' },
        { type: 'h', text: 'Progressões menores de rock' },
        { type: 'list', items: [
          'i – bVI – bIII – bVII: em Am, Am F C G. Muito usada no rock alternativo e no nu metal (Linkin Park e outras bandas da época).',
          'i – iv – v: Am Dm Em. Sombria e direta.',
          'i – bVII – bVI – V7: Am G F E7. A "cadência andaluza", com o V7 da harmônica no fim.',
        ] },
        { type: 'trainer', id: 'menor', label: 'Treinar: tom menor' },
      ],
    },
    {
      id: '4.3',
      title: 'Empréstimo modal',
      summary: 'Acordes do tom menor paralelo usados em tom maior: bVII, bVI, iv e bIII.',
      sections: [
        { type: 'p', text: 'Empréstimo modal é usar, num tom maior, um acorde do tom menor com a mesma tônica. Em G maior, os mais usados vêm de G menor: F (bVII), Eb (bVI), Cm (iv) e Bb (bIII).' },
        { type: 'list', items: [
          'bVII: o som clássico do rock. I – bVII – IV (G F C) aparece em muito hard rock e pós-grunge.',
          'bVI – bVII – I: final épico, de "chegada" (Eb F G).',
          'iv no lugar do IV: melancolia instantânea. I – IV – iv – I (G C Cm G).',
          'bIII: deixa o tom mais pesado e escuro.',
        ] },
        { type: 'p', text: 'Na análise, o grau emprestado leva um b (bemol) antes do número quando a fundamental é abaixada, e minúscula quando o acorde é menor.' },
        { type: 'trainer', id: 'emprestimo', label: 'Treinar: empréstimo modal e análise' },
      ],
    },
    {
      id: '4.4',
      title: 'Afinações alternativas',
      summary: 'Drop D e D standard; o que muda nas formas e nos power chords.',
      sections: [
        { type: 'tab', title: 'Drop D', text: DROP_D },
        { type: 'list', items: [
          'Drop D: só a corda 6 desce para D. Power chords na corda 6 ficam com um dedo só, e a corda solta vira um D grave para riffs pesados.',
          'D standard: todas as cordas descem um tom (D G C F A D). As formas são as mesmas, mas tudo soa um tom abaixo.',
          'Drop D é muito comum no pós-grunge e no rock dos anos 2000 (Creed, Nickelback e outras bandas da época usam com frequência).',
        ] },
        { type: 'tip', text: 'Em drop D, as notas da corda 6 mudam: some 2 casas ao que você sabia. A nota D, antes na casa 10, agora está na casa 0 e na 12.' },
      ],
    },
    {
      id: '4.5',
      title: 'Escrita de riffs',
      summary: 'Motivo, repetição com variação, síncope e ritmo como identidade.',
      sections: [
        { type: 'p', text: 'Um riff marcante quase sempre nasce do ritmo, não da escala. Comece batendo um padrão na corda abafada. Só depois escolha as notas.' },
        { type: 'list', items: [
          'Motivo: uma ideia curta, de 1 a 2 tempos, que se repete.',
          'Repetição com variação: toque o motivo 3 vezes e mude o final na 4ª.',
          'Síncope: acentos no contratempo ("e") dão balanço e peso.',
          'Pausa: o silêncio entre os golpes é parte do riff.',
          'Pergunta e resposta entre riff e voz: o riff ocupa o espaço que a voz deixa.',
        ] },
        { type: 'p', text: 'Exercício da semana: escreva 4 versões do mesmo riff mudando só o ritmo, só a região do braço, só uma nota e só a afinação (padrão vs drop D).' },
      ],
    },
    {
      id: '4.6',
      title: 'Forma da canção',
      summary: 'Intro, verso, pré-refrão, refrão e ponte; contraste de energia.',
      sections: [
        { type: 'list', items: [
          'Intro: apresenta o riff ou o clima. 4 a 8 compassos.',
          'Verso: conta a história. Energia mais baixa, mais espaço.',
          'Pré-refrão: sobe a tensão (muitas vezes no IV ou no vi, ou com o V).',
          'Refrão: o pico. A parte mais lembrada, que repete.',
          'Ponte: algo novo (outro acorde, outra dinâmica) antes do último refrão.',
        ] },
        { type: 'p', text: 'O contraste entre verso e refrão vem de 3 alavancas: dinâmica (fraco e forte), região (grave e agudo) e densidade (arpejo limpo e acordes cheios com distorção). As baladas de rock que você gosta usam muito a passagem de verso limpo para refrão distorcido.' },
        { type: 'tab', title: 'Estrutura da prova prática', text: ESTRUTURA },
        { type: 'p', text: 'Exercício: mapeie a forma de 5 músicas que você gosta e cronometre cada parte. Você vai perceber padrões que se repetem.' },
      ],
    },
    {
      id: '4.7',
      title: 'Melodia e gancho',
      summary: 'Nota do acorde no tempo forte, notas de passagem, contorno e repetição.',
      sections: [
        { type: 'list', items: [
          'Nos tempos fortes (1 e 3), use notas do acorde. Elas soam estáveis.',
          'Nos tempos fracos, use notas de passagem da escala para ligar uma nota do acorde à outra.',
          'Contorno: uma melodia boa tem direção (sobe para o pico e desce para o repouso).',
          'Gancho: uma frase curta que se repete igual. Repetição é o que faz a frase grudar.',
        ] },
        { type: 'p', text: 'Exercício: sobre Am – F – C – G, escreva uma melodia de 4 compassos que comece na nota A, chegue no ponto mais agudo no 3º compasso e termine numa nota do G.' },
      ],
    },
  ],
  practical: [
    {
      id: 'ii-v-i',
      title: 'ii-V-I em tétrades a 80 BPM',
      mode: 'record',
      bpm: 80,
      instructions: ['ii-V-I em C, G e F (Dm7 G7 Cmaj7, Am7 D7 Gmaj7, Gm7 C7 Fmaj7), um acorde por compasso.', 'Cada tom em 2 regiões: tônica na corda 6 e tônica na corda 5.'],
      rubric: ['tempo', 'limpeza', 'andamento'],
      backing: { kind: 'metronome' },
    },
    {
      id: 'drop-d',
      title: 'Riff em drop D a 110 BPM',
      mode: 'record',
      bpm: 110,
      tab: DROP_D,
      instructions: ['Afine em drop D e toque o riff da prova, 16 compassos.', 'Palm mute preciso: abafado onde está marcado, aberto no fim de cada frase.'],
      rubric: ['tempo', 'limpeza', 'andamento'],
      backing: { kind: 'metronome' },
    },
    {
      id: 'dinamica',
      title: 'Verso limpo e refrão forte (32 compassos)',
      mode: 'record',
      bpm: 80,
      tab: ESTRUTURA,
      instructions: ['Toque a estrutura de 32 compassos: verso arpejado e fraco, refrão em acordes cheios e forte.', 'A diferença de volume precisa ser clara na gravação.'],
      rubric: ['tempo', 'limpeza', 'andamento', 'dinamica'],
      backing: { kind: 'metronome' },
    },
    {
      id: 'blues-9',
      title: 'Shuffle com acordes 9 em G a 90 BPM',
      mode: 'record',
      bpm: 90,
      instructions: ['Blues de 12 compassos em G com G9, C9 e D9, duas voltas, levada shuffle.', 'Turnaround correto no fim de cada volta.'],
      rubric: ['tempo', 'limpeza', 'andamento'],
      backing: { kind: 'metronome' },
    },
  ],
  application: {
    title: 'Sua primeira música completa',
    instructions: [
      'Componha uma música de 2 a 4 minutos (instrumental ou com melodia tocada na guitarra) com intro, verso, refrão e ponte.',
      'Grave a música inteira.',
      'Escreva o mapa da forma e a cifra com os graus no campo abaixo.',
    ],
    checklist: [
      'Tem intro, verso, refrão e ponte',
      'Dura entre 2 e 4 minutos',
      'Usa pelo menos um acorde emprestado (marcado na cifra)',
      'Tem um riff com identidade rítmica que volta pelo menos 2 vezes',
      'O refrão tem contraste claro de energia em relação ao verso',
      'A ponte leva de volta ao refrão',
      'Escrevi o mapa da forma e a cifra com graus',
    ],
    needsText: true,
  },
}
