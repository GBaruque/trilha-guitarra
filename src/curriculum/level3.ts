import type { Level } from './types'

const CAGED = `As 5 formas do acorde de C (CAGED), da casa 0 até a 13

Forma de C (aberta)  Forma de A (casa 3)  Forma de G (casa 5)  Forma de E (casa 8)  Forma de D (casa 10)
e|-0-|               e|-3-|               e|-8-|               e|-8--|              e|-12-|
B|-1-|               B|-5-|               B|-5-|               B|-8--|              B|-13-|
G|-0-|               G|-5-|               G|-5-|               G|-9--|              G|-12-|
D|-2-|               D|-5-|               D|-5-|               D|-10-|              D|-10-|
A|-3-|               A|-3-|               A|-7-|               A|-10-|              A|-x--|
E|-x-|               E|-x-|               E|-8-|               E|-8--|              E|-x--|

A ordem se repete: C, A, G, E, D, C… Cada forma se encaixa na seguinte.
A forma de G é difícil de pegar inteira: use só as cordas 1 a 4 dela.`

const TRIADES = `Tríade de C nas cordas 1-2-3, nas 3 posições

Fundamental (C E G)   1ª inversão (E G C)   2ª inversão (G C E)
e|-3-|                e|-8-|                e|-12-|
B|-5-|                B|-8-|                B|-13-|
G|-5-|                G|-9-|                G|-12-|

Mesmo acorde, três lugares. A nota mais grave muda: C, depois E, depois G.`

const DEDILHADO = `Padrões de dedilhado (p = polegar, i = indicador, m = médio, a = anelar)

Padrão 1, arpejo simples (colcheias), sobre C:
e|-------0-------|
B|-----1---1-----|
G|---0-------0---|
A|-3-------------|
   p i m a m i

Padrão 2, polegar alternado (base do "Travis"), sobre G:
e|---3-------3---|
B|-------0-------|
G|---------------|
D|-----0-------0-|
E|-3-------3-----|
   p i p m p i p m

Regras: o polegar toca as cordas 6, 5 e 4; i, m e a ficam nas cordas 3, 2 e 1.
A mão fica parada: quem se move são os dedos.`

export const level3: Level = {
  id: 3,
  title: 'Intervalos, escala maior, acordes e campo harmônico',
  short: 'Teoria para compor',
  weeks: '8 a 10 semanas',
  goal: 'Entender de onde vêm os acordes, por que as progressões funcionam e como tirar música de ouvido.',
  prerequisite: 'Nível 2 aprovado, incluindo a prova de retenção.',
  hasTheory: true,
  theoryBlocks: [
    { id: 'A', title: 'Intervalos', detail: '20 questões, 20 s cada, grafia exata' },
    { id: 'B', title: 'Escalas e tonalidades', detail: '15 questões' },
    { id: 'C', title: 'Acordes', detail: '15 questões, incluindo inversões' },
    { id: 'D', title: 'Campo harmônico', detail: '15 questões' },
    { id: 'E', title: 'Percepção', detail: '15 questões de ouvido' },
    { id: 'R', title: 'Revisão dos níveis 1 e 2', detail: '20% da prova' },
  ],
  modules: [
    {
      id: '3.1',
      title: 'Intervalos',
      summary: 'De segunda menor a oitava justa: nome, distância em semitons e som de cada um.',
      sections: [
        { type: 'p', text: 'Intervalo é a distância entre duas notas. Ele tem um número (quantas letras do alfabeto musical ele abrange, contando as duas pontas) e uma qualidade (menor, maior, justa, aumentada ou diminuta).' },
        { type: 'p', text: 'De C para E: C, D, E são 3 letras, então é uma terça. São 4 semitons, então é uma terça maior (3M). De C para Eb também é terça (3 letras), mas com 3 semitons: terça menor (3m).' },
        { type: 'list', items: [
          '2m = 1 semitom · 2M = 2',
          '3m = 3 · 3M = 4',
          '4J = 5 · 4A (ou 5d) = 6, o "trítono"',
          '5J = 7 · 6m = 8 · 6M = 9',
          '7m = 10 · 7M = 11 · 8J = 12',
        ] },
        { type: 'tip', text: 'O número vem das letras, nunca dos semitons. C para D# e C para Eb soam igual (3 semitons), mas C–D# é segunda aumentada (2 letras) e C–Eb é terça menor (3 letras). A prova cobra essa diferença.' },
        { type: 'h', text: 'Intervalos no braço' },
        { type: 'list', items: [
          'Mesma corda: cada casa é um semitom.',
          'Corda de baixo para a de cima (exceto 3 para 2): mesma casa = 4J; duas casas à frente = 5J; uma casa atrás = 3M; duas casas atrás = 3m.',
          'Da corda 3 para a 2, tudo se desloca uma casa para a frente, porque a corda 2 está a uma 3M da 3.',
        ] },
        { type: 'h', text: 'Reconhecer de ouvido' },
        { type: 'p', text: 'Associe cada intervalo a um som que você já conhece: a 4J soa "resolvida e aberta", a 5J é o som do power chord, a 3M é alegre e a 3m é triste. Treine todo dia até reconhecer sem pensar.' },
        { type: 'trainer', id: 'intervalos', label: 'Treinar: intervalos no papel' },
        { type: 'trainer', id: 'ouvido', label: 'Treinar: intervalos e acordes de ouvido' },
      ],
    },
    {
      id: '3.2',
      title: 'Escala maior e tonalidades',
      summary: 'Fórmula T T S T T T S, armaduras, ciclo das quintas e relativa menor.',
      sections: [
        { type: 'p', text: 'A escala maior segue sempre a fórmula tom, tom, semitom, tom, tom, tom, semitom. Começando em C, sai sem nenhum acidente: C D E F G A B. Em qualquer outro tom, a fórmula obriga a usar sustenidos ou bemóis.' },
        { type: 'p', text: 'Em G: G A B C D E F#. O F vira F# para manter o último semitom antes da tônica. Cada letra aparece exatamente uma vez: por isso a escala de F tem Bb e não A#.' },
        { type: 'h', text: 'Armaduras e ciclo das quintas' },
        { type: 'list', items: [
          'Sustenidos (subindo quintas): G 1, D 2, A 3, E 4, B 5, F# 6.',
          'Bemóis (descendo quintas): F 1, Bb 2, Eb 3, Ab 4, Db 5.',
          'Ordem dos sustenidos: F C G D A E B. Ordem dos bemóis: B E A D G C F.',
        ] },
        { type: 'p', text: 'Toda escala maior tem uma relativa menor, que começa no 6º grau e usa as mesmas notas. A relativa de C é Am; a de G é Em. Os acordes de músicas em tom menor saem do mesmo campo da relativa maior.' },
        { type: 'h', text: 'Escala maior no braço, em G' },
        { type: 'scale', title: 'Região 1: casas 2 a 5 (tônica na corda 6, casa 3)', key: 'G', fromFret: 2, toFret: 5 },
        { type: 'scale', title: 'Região 2: casas 7 a 10 (tônica na corda 5, casa 10)', key: 'G', fromFret: 7, toFret: 10 },
        { type: 'scale', title: 'Região 3: casas 12 a 15 (tônica na corda 6, casa 15)', key: 'G', fromFret: 12, toFret: 15 },
        { type: 'tip', text: 'A pentatônica maior é a escala maior sem o 4º e o 7º graus (1 2 3 5 6). E ela tem as mesmas notas da pentatônica menor da relativa: G maior pentatônica = E menor pentatônica.' },
        { type: 'trainer', id: 'tonalidades', label: 'Treinar: escalas e armaduras' },
      ],
    },
    {
      id: '3.3',
      title: 'Formação de acordes',
      summary: 'Tríades maior, menor, diminuta e aumentada; sus2, sus4 e add9; inversões.',
      sections: [
        { type: 'p', text: 'Um acorde é um empilhamento de intervalos sobre uma fundamental. A tríade básica usa 1, 3 e 5. Mudando a terça e a quinta, muda a qualidade:' },
        { type: 'list', items: [
          'Maior: 1, 3M, 5J. C = C E G.',
          'Menor: 1, 3m, 5J. Cm = C Eb G.',
          'Diminuta: 1, 3m, 5d. Cdim = C Eb Gb.',
          'Aumentada: 1, 3M, 5A. Caug = C E G#.',
        ] },
        { type: 'h', text: 'Sus e add9: o som do rock dos anos 90 e 2000' },
        { type: 'list', items: [
          'sus2: troca a terça pela 2M. Dsus2 = D E A.',
          'sus4: troca a terça pela 4J. Dsus4 = D G A.',
          'add9: mantém a tríade maior e acrescenta a 9ª (a 2M uma oitava acima). Cadd9 = C E G D.',
        ] },
        { type: 'p', text: 'Sem terça, sus2 e sus4 não são maiores nem menores: soam "abertos" e em suspenso. Muitas bandas de rock alternativo e pós-grunge (Creed, Third Day e outras) usam esses acordes com cordas soltas soando juntas para criar o som cheio das baladas.' },
        { type: 'h', text: 'Inversões' },
        { type: 'p', text: 'Inverter é mudar qual nota fica no grave. C com E no baixo é a 1ª inversão (C/E); com G no baixo, a 2ª (C/G). O acorde continua sendo C.' },
        { type: 'tab', title: 'Tríades nas cordas 1-2-3', text: TRIADES },
        { type: 'trainer', id: 'acordes', label: 'Treinar: montar e nomear acordes' },
      ],
    },
    {
      id: '3.4',
      title: 'Campo harmônico maior',
      summary: 'Os 7 acordes do tom, graus romanos e a função de cada grau.',
      sections: [
        { type: 'p', text: 'Se você montar uma tríade sobre cada nota da escala maior, usando só notas da escala, sai o campo harmônico: I, ii, iii, IV, V, vi, vii°. Maiúsculas são acordes maiores, minúsculas são menores, e ° é diminuto.' },
        { type: 'tab', title: 'Campo harmônico de G', text: '  I    ii   iii   IV   V    vi   vii°\n  G    Am   Bm    C    D    Em   F#dim' },
        { type: 'h', text: 'Funções' },
        { type: 'list', items: [
          'Tônica (I, e também vi e iii): repouso, sensação de casa.',
          'Subdominante (IV, e também ii): afastamento, movimento.',
          'Dominante (V, e também vii°): tensão que pede para voltar ao I.',
        ] },
        { type: 'h', text: 'Progressões que você ouve o tempo todo' },
        { type: 'list', items: [
          'I-V-vi-IV: em G, G D Em C. Uma das progressões mais usadas no pop e no rock.',
          'vi-IV-I-V: a mesma, começando no vi. Soa mais "menor" e melancólica.',
          'I-IV-V: a base do rock clássico e do blues.',
          'ii-V-I: a cadência mais forte para chegar no I.',
        ] },
        { type: 'p', text: 'Pensar em graus é o que libera para compor: você escreve I-vi-IV-V e depois escolhe o tom que fica bom para a voz ou para a afinação da guitarra.' },
        { type: 'trainer', id: 'campo', label: 'Treinar: campo harmônico e transposição' },
      ],
    },
    {
      id: '3.5',
      title: 'Sistema CAGED',
      summary: 'As 5 formas de um mesmo acorde no braço e a escala em volta de cada uma.',
      sections: [
        { type: 'p', text: 'Os acordes abertos C, A, G, E e D têm formas que podem ser movidas pelo braço com pestana. Encadeadas nessa ordem, elas cobrem o braço inteiro com o mesmo acorde.' },
        { type: 'tab', title: 'C nas 5 formas', text: CAGED },
        { type: 'p', text: 'Cada forma tem uma região da escala maior e da pentatônica em volta. Ao solar, mire nas notas do acorde que está tocando, que você agora sabe onde estão em qualquer região. É o primeiro passo para solos que "seguem a harmonia".' },
        { type: 'tip', text: 'Exercício: escolha um acorde e toque-o nas 5 formas, subindo e descendo o braço. Depois faça o mesmo com a tríade de cordas 1-2-3 que está dentro de cada forma.' },
      ],
    },
    {
      id: '3.6',
      title: 'Dedilhado com os dedos',
      summary: 'Função de cada dedo (p-i-m-a) e polegar alternado.',
      sections: [
        { type: 'p', text: 'No dedilhado, cada dedo da mão direita cuida de cordas fixas. Isso deixa você tocar baixo e melodia ao mesmo tempo, algo que a palheta não faz bem.' },
        { type: 'tab', title: 'Padrões', text: DEDILHADO },
        { type: 'list', items: [
          'Comece a 50 BPM e só suba quando o padrão sair sem olhar para a mão direita.',
          'Unhas curtas e regulares, ou toque com a polpa do dedo.',
          'Os 6 padrões do módulo: arpejo p-i-m-a, p-i-m-a-m-i, polegar alternado, p + pinça (p e a juntos), p-i-m-i, e arpejo em tercinas.',
        ] },
      ],
    },
    {
      id: '3.7',
      title: 'Tirar música de ouvido',
      summary: 'Achar o tom pelo acorde de repouso e reconhecer graus pelo som.',
      sections: [
        { type: 'list', items: [
          '1. Ache a nota do baixo do acorde onde a música "repousa", geralmente o fim do refrão. Ela é a candidata a tônica.',
          '2. Teste se o acorde dessa nota é maior ou menor.',
          '3. Com o tom, você já sabe os 6 acordes prováveis (o campo harmônico). Teste um por um.',
          '4. Siga o baixo: na maioria das músicas de rock, o baixo toca a fundamental do acorde.',
          '5. Escreva em graus, além da cifra. Com o tempo você reconhece "isso é um vi-IV" só de ouvir.',
        ] },
        { type: 'p', text: 'Comece com músicas de 3 ou 4 acordes. Uma por semana, sem olhar a cifra, e só confira no final.' },
        { type: 'trainer', id: 'ouvido', label: 'Treinar: progressões de ouvido' },
      ],
    },
  ],
  practical: [
    {
      id: 'escala-g',
      title: 'Escala de G maior em 3 regiões a 100 BPM',
      mode: 'record',
      bpm: 100,
      instructions: ['Escala de G maior nas 3 regiões do módulo 3.2, subindo e descendo cada uma, em colcheias.', 'Comece e termine cada região na tônica.'],
      rubric: ['tempo', 'limpeza', 'andamento'],
      backing: { kind: 'metronome' },
    },
    {
      id: 'triades',
      title: 'Tríades em 3 inversões a 70 BPM',
      mode: 'record',
      bpm: 70,
      instructions: ['Tríades de C, Am, F e G nas cordas 1-2-3, cada uma nas 3 posições (fundamental, 1ª e 2ª inversão).', 'Uma posição por compasso, tocada em semínimas. Troca no tempo 1.'],
      rubric: ['tempo', 'limpeza', 'andamento'],
      backing: { kind: 'metronome' },
    },
    {
      id: 'caged',
      title: 'Um acorde nas 5 formas CAGED',
      mode: 'record',
      bpm: 70,
      instructions: ['Toque G maior nas 5 formas CAGED em sequência, subindo o braço, 1 compasso por forma (semínimas).', 'Sem parar entre as formas.'],
      rubric: ['tempo', 'limpeza'],
      backing: { kind: 'metronome' },
    },
    {
      id: 'dedilhado',
      title: 'Dedilhado p-i-m-a a 70 BPM',
      mode: 'record',
      bpm: 70,
      instructions: ['Padrão 1 do módulo 3.6 (p-i-m-a-m-i) sobre C, Am, F, G, um acorde por compasso, 4 voltas.', 'Sem palheta.'],
      rubric: ['tempo', 'limpeza', 'andamento'],
      backing: { kind: 'metronome' },
    },
    {
      id: 'ouvido',
      title: 'Tirar uma progressão de ouvido em 10 minutos',
      mode: 'ear',
      earMinutes: 10,
      instructions: ['O app toca, em loop, uma progressão de 4 acordes de um tom sorteado. Você pode ouvir quantas vezes quiser.', 'Em até 10 minutos, escreva os 4 acordes com a grafia certa. Errar um acorde reprova.'],
      rubric: [],
    },
  ],
  application: {
    title: 'Verso e refrão no campo harmônico',
    instructions: [
      'Componha um verso e um refrão de 8 compassos cada, usando só acordes do campo harmônico de um tom.',
      'Grave a base e um riff ou melodia de guitarra por cima.',
      'Escreva a cifra com os graus no campo abaixo.',
    ],
    checklist: [
      'Verso e refrão têm 8 compassos cada',
      'Só uso acordes do campo harmônico do tom escolhido',
      'Uso pelo menos um acorde sus ou add9',
      'Há uma mudança clara de função entre as partes (ex.: verso começa no vi, refrão no I)',
      'A gravação tem a base e uma linha de guitarra por cima',
      'Escrevi a cifra com os graus de cada acorde',
    ],
    needsText: true,
  },
}
