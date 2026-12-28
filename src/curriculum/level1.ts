import type { Level } from './types'
import { raw } from '../theory/notation'

const RIFF_PROVA = `Riff da prova (100 BPM, PM = palm mute, cada traço é uma colcheia)

   | 1 e 2 e 3 e 4 e | 1 e 2 e 3 e 4 e |
G|-----------------|-----------------|
D|-----------------|-----------------|
A|-------------5-5-|---------3---3---|
E|-0-0-0-0-0-0-3-3-|-0-0-0-0-1---1---|
   PM----------      PM------

Repita os 2 compassos 4 vezes (8 compassos). Os acordes no fim de cada
compasso são power chords (G5 no 1º compasso, F5 no 2º), sem palm mute.`

const RIFFS_MODULO = `Riff 1 (90 BPM)
A|-------------5---|-------------3---|
E|-0-0-0-0-0-0-3---|-0-0-0-0-0-0-1---|
   PM----------      PM----------

Riff 2 (90 BPM, com pausa no tempo 4)
D|-----7-------|-----5-------|
A|-5---5-------|-3---3-------|
E|-------0-0---|-------0-0---|
               (pausa)

Riff 3 (90 BPM, acentos >)
     >       >       >
A|-2-2-2-2-5-5-5-5-|
E|-0-0-0-0-3-3-3-3-|`

export const level1: Level = {
  id: 1,
  title: 'Fundamentos do braço, ritmo e técnica',
  short: 'Fundamentos',
  weeks: '4 a 6 semanas',
  goal: 'Sair do acorde decorado: saber onde está cada nota, tocar no tempo e com palhetada limpa.',
  prerequisite: 'Diagnóstico de entrada aprovado.',
  hasTheory: true,
  theoryBlocks: [
    { id: 'A', title: 'Notas no braço', detail: '20 questões, 15 s cada (marcar posições: 25 s)' },
    { id: 'B', title: 'Tom, semitom e enarmonia', detail: '15 questões, 20 s cada' },
    { id: 'C', title: 'Ritmo', detail: '10 questões, incluindo 2 ditados rítmicos' },
  ],
  modules: [
    {
      id: '1.1',
      title: 'As 12 notas e o braço',
      summary: 'Notas naturais, sustenidos e bemóis, tom e semitom, e como achar qualquer nota nas cordas 6 e 5.',
      sections: [
        { type: 'p', text: `A música ocidental usa só 12 sons diferentes, que se repetem em oitavas. Sete deles têm nome próprio, as notas naturais. Há duas formas de escrever esses nomes: a notação silábica (dó, ré, mi, fá, sol, lá, si) e a notação alfabética, também chamada de cifra (${raw('C, D, E, F, G, A, B')}, na mesma ordem). Cifras de acordes usam sempre letras, e é o que você vai ver na maioria das tablaturas e revistas. No menu do app você escolhe qual das duas aparece.` },
        { type: 'p', text: 'Entre as notas naturais existem notas "do meio", com sustenido (#, meio tom acima) ou bemol (b, meio tom abaixo). O som entre C e D pode ser chamado de C# ou Db: mesmo som, dois nomes. Isso se chama enarmonia.' },
        { type: 'h', text: 'Tom e semitom' },
        { type: 'p', text: 'Na guitarra, cada casa equivale a um semitom (meio tom). Duas casas são um tom. A sequência completa das 12 notas, de semitom em semitom, é:' },
        { type: 'tab', title: 'Escala cromática', text: 'C  C#/Db  D  D#/Eb  E  F  F#/Gb  G  G#/Ab  A  A#/Bb  B  C' },
        { type: 'tip', text: 'Regra de ouro: entre E e F, e entre B e C, só existe meio tom. Por isso não existe nota entre eles, e E# soa como F, B# como C, Fb como E e Cb como B.' },
        { type: 'h', text: 'As cordas 6 e 5' },
        { type: 'p', text: 'Quase todo power chord, acorde com pestana e escala que você vai tocar começa numa nota da corda 6 ou da corda 5. Saber essas duas cordas de cor é o mapa do braço.' },
        { type: 'fretboard', title: 'Notas naturais nas cordas 6 e 5', spec: { fromFret: 0, toFret: 12, strings: [6, 5], marks: [
          { string: 6, fret: 0, label: 'E' }, { string: 6, fret: 1, label: 'F' }, { string: 6, fret: 3, label: 'G' }, { string: 6, fret: 5, label: 'A' }, { string: 6, fret: 7, label: 'B' }, { string: 6, fret: 8, label: 'C' }, { string: 6, fret: 10, label: 'D' }, { string: 6, fret: 12, label: 'E' },
          { string: 5, fret: 0, label: 'A' }, { string: 5, fret: 2, label: 'B' }, { string: 5, fret: 3, label: 'C' }, { string: 5, fret: 5, label: 'D' }, { string: 5, fret: 7, label: 'E' }, { string: 5, fret: 8, label: 'F' }, { string: 5, fret: 10, label: 'G' }, { string: 5, fret: 12, label: 'A' },
        ] } },
        { type: 'p', text: 'Na casa 12 tudo se repete uma oitava acima: a casa 12 tem a mesma nota da corda solta, a 13 a mesma da casa 1, e assim por diante.' },
        { type: 'h', text: 'Formas de oitava' },
        { type: 'list', items: [
          'Da corda 6 para a 4: mesma nota duas casas à frente e duas cordas abaixo (ex.: A na casa 5 da corda 6 e na casa 7 da corda 4).',
          'Da corda 5 para a 3: mesma ideia, duas casas à frente (ex.: D na casa 5 da corda 5 e na casa 7 da corda 3).',
          'Da corda 4 para a 2 e da 3 para a 1: três casas à frente, porque a corda 2 é afinada meio tom "fora do padrão".',
        ] },
        { type: 'trainer', id: 'nota-no-braco', label: 'Treinar: nota no braço' },
        { type: 'trainer', id: 'tom-semitom', label: 'Treinar: tom, semitom e enarmonia' },
      ],
    },
    {
      id: '1.2',
      title: 'Ritmo e leitura',
      summary: 'Compasso 4/4, figuras de semibreve a semicolcheia, pausas, contagem e leitura de tablatura.',
      sections: [
        { type: 'p', text: 'Quase todo rock e blues que você escuta está em compasso 4/4: quatro tempos por compasso, com o tempo 1 mais forte. O metrônomo marca esses tempos.' },
        { type: 'h', text: 'Figuras e duração' },
        { type: 'list', items: [
          'Semibreve: 4 tempos (o compasso inteiro).',
          'Mínima: 2 tempos.',
          'Semínima: 1 tempo (um clique do metrônomo).',
          'Colcheia: meio tempo (duas por clique). Conte "1 e 2 e 3 e 4 e".',
          'Semicolcheia: um quarto de tempo (quatro por clique). Conte "1 e e a 2 e e a…" ou "1-ti-ca-ta".',
        ] },
        { type: 'p', text: 'Cada figura tem uma pausa equivalente, com a mesma duração e sem som. A pausa é tão importante quanto a nota: é ela que dá "pegada" a um riff.' },
        { type: 'tip', text: 'Conte sempre em voz alta no começo. Se você não consegue falar a contagem enquanto toca, ainda não está dominando o ritmo.' },
        { type: 'h', text: 'Tablatura e cifra' },
        { type: 'p', text: 'Na tablatura, cada linha é uma corda (a de cima é a corda 1, mi agudo) e cada número é a casa. A tablatura não mostra duração com precisão, por isso sempre ouça a música ou conte as colcheias indicadas.' },
        { type: 'tab', title: 'Exemplo: quatro colcheias na corda 6, casa 0, e um power chord', text: 'D|-----------2-|\nA|-----------2-|\nE|-0-0-0-0---0-|\n   1 e 2 e   3' },
        { type: 'trainer', id: 'ritmo', label: 'Treinar: ditado rítmico' },
      ],
    },
    {
      id: '1.3',
      title: 'Palhetada e mão direita',
      summary: 'Palhetada alternada estrita, economia de movimento e palm mute.',
      sections: [
        { type: 'p', text: 'Palhetada alternada: para baixo, para cima, para baixo, para cima, sem exceção. A regra é simples e é o que deixa você tocar rápido e no tempo depois.' },
        { type: 'list', items: [
          'Movimento pequeno, vindo do punho, não do cotovelo.',
          'A palheta passa só um pouco além da corda.',
          'Nas colcheias, tempo = palhetada para baixo, "e" = para cima.',
        ] },
        { type: 'h', text: 'Exercício cromático 1-2-3-4' },
        { type: 'tab', title: 'Um dedo por casa, ida e volta', text: 'e|-------------------------1-2-3-4-|\nB|---------------------1-2-3-4-----|\nG|-----------------1-2-3-4---------|\nD|-------------1-2-3-4-------------|\nA|---------1-2-3-4-----------------|\nE|-1-2-3-4-------------------------|\n(depois volte: 4-3-2-1 da corda 1 até a 6)' },
        { type: 'p', text: 'Comece a 60 BPM em colcheias. Só suba 5 BPM quando fizer 3 vezes seguidas sem nenhum erro. Meta da prova: 100 BPM.' },
        { type: 'h', text: 'Palm mute' },
        { type: 'p', text: 'Apoie a lateral da mão direita sobre as cordas, bem junto da ponte. O som fica abafado e percussivo, aquele "tchug" das guitarras base do rock pesado. Muito perto do braço some a nota; muito em cima da ponte não abafa.' },
        { type: 'trainer', id: 'metronomo', label: 'Abrir metrônomo' },
      ],
    },
    {
      id: '1.4',
      title: 'Power chords e riffs',
      summary: 'Power chord como tônica + quinta, com tônica na corda 6 e na 5, e riffs com palm mute.',
      sections: [
        { type: 'p', text: 'O power chord tem só duas notas diferentes: a tônica e a quinta (7 semitons acima). Por não ter terça, não é maior nem menor, e por isso soa bem com distorção. É a base do rock dos anos 80 a 2000.' },
        { type: 'tab', title: 'Formas do power chord', text: 'Tônica na corda 6 (G5)   Tônica na corda 5 (C5)\nD|-5-|                   G|-5-|\nA|-5-|                   D|-5-|\nE|-3-|                   A|-3-|' },
        { type: 'p', text: 'O nome do power chord é o nome da nota da tônica: é aqui que o módulo 1.1 vira prática. Casa 5 da corda 6 = A5. Casa 3 da corda 5 = C5.' },
        { type: 'tip', text: 'Abafe as cordas que não devem soar com a ponta do dedo indicador encostando de leve nas cordas de baixo e com a palma da mão direita.' },
        { type: 'tab', title: 'Riffs do módulo', text: RIFFS_MODULO },
        { type: 'p', text: 'Ouça como guitarras base de bandas como Nickelback e Creed alternam corda solta com palm mute e acordes cheios no fim da frase. O contraste entre abafado e aberto é o que dá energia.' },
      ],
    },
  ],
  practical: [
    {
      id: 'naturais-6',
      title: 'Notas naturais da corda 6',
      mode: 'notes',
      instructions: ['Toque as notas naturais da corda 6 da casa 0 à 12, em ordem, falando o nome de cada uma.', 'O microfone confere cada nota. Você tem 40 segundos e nenhum erro é permitido.'],
      sequence: { pcs: [4, 5, 7, 9, 11, 0, 2, 4], labels: ['E', 'F', 'G', 'A', 'B', 'C', 'D', 'E'], limitSec: 40 },
      rubric: [],
    },
    {
      id: 'naturais-5',
      title: 'Notas naturais da corda 5',
      mode: 'notes',
      instructions: ['Toque as notas naturais da corda 5 da casa 0 à 12, em ordem, falando o nome de cada uma.', 'O microfone confere cada nota. Você tem 40 segundos e nenhum erro é permitido.'],
      sequence: { pcs: [9, 11, 0, 2, 4, 5, 7, 9], labels: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'A'], limitSec: 40 },
      rubric: [],
    },
    {
      id: 'cromatico',
      title: 'Cromático 1-2-3-4 a 100 BPM',
      mode: 'record',
      bpm: 100,
      instructions: ['Exercício 1-2-3-4 da corda 6 à 1 e de volta, em colcheias.', 'Palhetada alternada estrita. O clique precisa estar audível na gravação.'],
      rubric: ['tempo', 'limpeza', 'andamento'],
      backing: { kind: 'metronome' },
    },
    {
      id: 'riff-pm',
      title: 'Riff com palm mute a 100 BPM',
      mode: 'record',
      bpm: 100,
      tab: RIFF_PROVA,
      instructions: ['Toque o riff abaixo 4 vezes seguidas (8 compassos).', 'Palm mute só onde está marcado, power chords abertos e sem cordas sobrando.'],
      rubric: ['tempo', 'limpeza', 'andamento'],
      backing: { kind: 'metronome' },
    },
    {
      id: 'levada',
      title: 'Levada em semicolcheias a 80 BPM',
      mode: 'record',
      bpm: 80,
      instructions: [
        'Acordes G, D, Em, C, um por compasso, troca sempre no tempo 1.',
        'Padrão por tempo: baixo, baixo-cima, cima-baixo-cima (semicolcheias "1 . e a"). Mão direita sempre em movimento.',
        'Toque 4 voltas (16 compassos).',
      ],
      rubric: ['tempo', 'limpeza', 'andamento'],
      backing: { kind: 'metronome' },
    },
  ],
  application: {
    title: 'Seu primeiro riff',
    instructions: [
      'Componha um riff de 4 compassos usando só power chords (e corda solta, se quiser).',
      'Grave o riff 4 vezes seguidas a 90 BPM sem erro.',
      'Escreva o riff em tablatura no campo abaixo.',
    ],
    checklist: [
      'Usa só power chords e cordas soltas',
      'Tem pelo menos um trecho com palm mute',
      'Tem pelo menos uma pausa',
      'Gravei 4 vezes seguidas a 90 BPM sem erro, conferido ouvindo a gravação',
      'A tablatura escrita confere com o que gravei',
    ],
    needsText: true,
  },
}
