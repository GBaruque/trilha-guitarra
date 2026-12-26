// Fixação de cada módulo: questionário curto (geradores dos treinos) e
// tarefas de prática que o aluno marca como feitas.

export interface PracticeTask {
  text: string
  minutes?: number
  bpm?: number
}

export interface ModulePractice {
  /** ids de treinos (TRAINERS) usados no questionário de fixação */
  quiz?: string[]
  tasks: PracticeTask[]
}

export const QUIZ_SIZE = 8
export const QUIZ_PASS = 7

export const PRACTICE: Record<string, ModulePractice> = {
  '0.1': {
    quiz: ['acordes-abertos'],
    tasks: [
      { text: 'Forme cada um dos 7 acordes e toque corda por corda até todas soarem limpas.', minutes: 10 },
      { text: 'Para cada acorde: forme, tire a mão, forme de novo, 10 vezes seguidas.', minutes: 10 },
    ],
  },
  '0.2': {
    tasks: [
      { text: 'Exercício de 1 minuto com os pares C–Am, Am–E, Em–G, D–A e G–C. Anote quantas trocas fez em cada.', minutes: 10 },
      { text: 'No treino de troca no tempo: G, C, D e Em, 4 tempos cada, a 60 BPM, 2 minutos sem parar.', minutes: 5, bpm: 60 },
      { text: 'Os 7 acordes na ordem da prova (G C D Em Am E A), 4 tempos cada, a 70 BPM, 2 minutos sem parar.', minutes: 5, bpm: 70 },
    ],
  },
  '1.1': {
    quiz: ['nota-no-braco', 'tom-semitom'],
    tasks: [
      { text: 'Fale em voz alta as notas naturais da corda 6, da casa 0 à 12, subindo e descendo.', minutes: 5 },
      { text: 'Repita na corda 5. Depois escolha 10 notas ao acaso e ache cada uma nas duas cordas em menos de 3 segundos.', minutes: 5 },
    ],
  },
  '1.2': {
    quiz: ['ritmo'],
    tasks: [
      { text: 'Com o metrônomo, bata palmas contando "1 e 2 e 3 e 4 e": semínimas, depois colcheias, depois semicolcheias.', minutes: 5, bpm: 70 },
      { text: 'Toque uma corda solta abafada lendo as figuras dos exemplos do módulo, sem errar o tempo 1.', minutes: 5, bpm: 70 },
    ],
  },
  '1.3': {
    tasks: [
      { text: 'Palhetada alternada estrita numa corda só: 4 notas por tempo, sem nenhuma palhetada repetida na mesma direção.', minutes: 5, bpm: 60 },
      { text: 'O mesmo exercício trocando de corda a cada tempo (6 até 1 e volta).', minutes: 5, bpm: 60 },
      { text: 'Palm mute na corda 6 em colcheias, mantendo o som abafado igual do começo ao fim.', minutes: 3, bpm: 80 },
    ],
  },
  '1.4': {
    tasks: [
      { text: 'Power chords com tônica na corda 6: E5, G5, A5 e C5, um por compasso, sem parar nas trocas.', minutes: 5, bpm: 70 },
      { text: 'O mesmo com tônica na corda 5: A5, C5, D5 e E5.', minutes: 5, bpm: 70 },
      { text: 'Toque os riffs do módulo com palm mute até sair 4 vezes seguidas sem erro.', minutes: 10, bpm: 80 },
    ],
  },
  '2.1': {
    quiz: ['pentatonica'],
    tasks: [
      { text: 'Forma 1 de Am (casa 5) subindo e descendo em colcheias, palhetada alternada.', minutes: 5, bpm: 60 },
      { text: 'Toque a forma falando o grau de cada nota (1, b3, 4, 5, b7).', minutes: 5 },
      { text: 'Mude o tom só deslocando a forma: Gm (casa 3) e Cm (casa 8).', minutes: 3 },
    ],
  },
  '2.2': {
    quiz: ['percepcao'],
    tasks: [
      { text: 'Hammer-on e pull-off na forma 1, casa 5 para 7 e 7 para 5, em todas as cordas, com o mesmo volume da nota palhetada.', minutes: 5 },
      { text: 'Bend de um tom na corda 3, casa 7, comparando com a nota da casa 9. Confira no treino de bend com microfone.', minutes: 5 },
      { text: 'Vibrato em notas longas na corda 2 e 3: lento e regular, sempre voltando à nota original.', minutes: 3 },
    ],
  },
  '2.3': {
    quiz: ['blues'],
    tasks: [
      { text: 'Toque a base de blues em A (shuffle) acompanhando o backing track, 3 voltas sem se perder na forma.', minutes: 10, bpm: 80 },
      { text: 'Repita com quick change e com o turnaround no final.', minutes: 5, bpm: 80 },
    ],
  },
  '2.4': {
    quiz: ['pentatonica', 'blues'],
    tasks: [
      { text: 'Toque cada lick do módulo 5 vezes, depois encaixe um deles em cada volta do backing track.', minutes: 10, bpm: 75 },
      { text: 'Pergunta e resposta: uma frase de 2 compassos, 2 compassos de silêncio, outra frase respondendo.', minutes: 5, bpm: 75 },
    ],
  },
  '2.5': {
    quiz: ['tonica-formas'],
    tasks: [
      { text: 'Toque as 5 formas de Am em sequência, da casa 5 até a 17, marcando a tônica de cada uma.', minutes: 10, bpm: 60 },
      { text: 'Improvise no backing track usando só a forma 2, depois só a forma 4.', minutes: 5 },
    ],
  },
  '2.6': {
    tasks: [
      { text: 'Arpeje C, Am, F e G com palheta, uma nota por colcheia, deixando todas as notas soarem juntas.', minutes: 10, bpm: 70 },
      { text: 'Varie a ordem das cordas e tente manter o mesmo padrão nos 4 acordes.', minutes: 5, bpm: 70 },
    ],
  },
  '3.1': {
    quiz: ['intervalos', 'ouvido'],
    tasks: [
      { text: 'No braço, toque cada intervalo a partir de A (corda 5, casa 0) e cante junto: 2m, 2M, 3m, 3M, 4J, 5J, 8J.', minutes: 5 },
      { text: 'Associe cada intervalo a uma música que você conhece (por exemplo, o começo de um refrão).', minutes: 5 },
    ],
  },
  '3.2': {
    quiz: ['tonalidades'],
    tasks: [
      { text: 'Escreva no papel as escalas de C, G, D, A, E, F, Bb e Eb maior, com a grafia certa.', minutes: 10 },
      { text: 'Toque a escala de G maior numa corda só e depois numa posição, falando os graus.', minutes: 5, bpm: 60 },
    ],
  },
  '3.3': {
    quiz: ['acordes'],
    tasks: [
      { text: 'Monte no papel C, Cm, Cdim, Caug, Csus2, Csus4 e Cadd9. Toque cada um e ouça a diferença.', minutes: 10 },
      { text: 'Toque C maior nas 3 inversões nas cordas 1 a 3.', minutes: 5 },
    ],
  },
  '3.4': {
    quiz: ['campo'],
    tasks: [
      { text: 'Toque o campo harmônico de G em ordem (G Am Bm C D Em F#°), falando o grau de cada acorde.', minutes: 5 },
      { text: 'Pegue uma música que você toca e escreva o grau de cada acorde.', minutes: 10 },
    ],
  },
  '3.5': {
    quiz: ['acordes'],
    tasks: [
      { text: 'Toque C nas 5 formas do CAGED, subindo o braço, sem parar entre elas.', minutes: 10, bpm: 60 },
      { text: 'Repita com G e com A.', minutes: 5 },
    ],
  },
  '3.6': {
    tasks: [
      { text: 'Polegar alternado (p) nas cordas 6 e 4 sobre E, depois 5 e 4 sobre A, sem os dedos.', minutes: 5, bpm: 60 },
      { text: 'Padrão p-i-m-a-m-i sobre C, Am, F e G, um acorde por compasso.', minutes: 10, bpm: 60 },
    ],
  },
  '3.7': {
    quiz: ['ouvido'],
    tasks: [
      { text: 'Escolha uma música simples, ache a nota de repouso e o tom, e tire os acordes do refrão.', minutes: 15 },
    ],
  },
  '4.1': {
    quiz: ['tetrades', 'ouvido-4'],
    tasks: [
      { text: 'Toque Gmaj7, Gm7, G7 e Gm7(b5) e depois o mesmo com tônica na corda 5 (C). Ouça a diferença.', minutes: 10 },
      { text: 'Toque ii-V-I em C com tétrades: Dm7, G7, Cmaj7.', minutes: 5, bpm: 70 },
    ],
  },
  '4.2': {
    quiz: ['menor'],
    tasks: [
      { text: 'Toque Am, Dm, Em e Am, depois troque Em por E7 e compare.', minutes: 5 },
      { text: 'Escreva o campo de A menor natural e o V7 da harmônica.', minutes: 5 },
    ],
  },
  '4.3': {
    quiz: ['emprestimo', 'ouvido-4'],
    tasks: [
      { text: 'Em C, toque C – F – Fm – C. Depois C – Bb – F – C. Ouça o efeito de cada empréstimo.', minutes: 5 },
      { text: 'Ache um acorde emprestado numa música de rock que você gosta e escreva o grau dele.', minutes: 10 },
    ],
  },
  '4.4': {
    tasks: [
      { text: 'Afine em Drop D e toque power chords com um dedo só na corda 6, 5 e 4.', minutes: 10, bpm: 90 },
      { text: 'Crie um riff curto em Drop D com a corda 6 solta como pedal.', minutes: 5 },
    ],
  },
  '4.5': {
    tasks: [
      { text: 'Escreva 3 riffs de 2 compassos com o mesmo motivo e só o final diferente.', minutes: 15 },
      { text: 'Pegue um dos riffs e mude só o ritmo (síncope, pausas).', minutes: 5 },
    ],
  },
  '4.6': {
    tasks: [
      { text: 'Escolha uma música que você gosta e escreva a forma (intro, verso, refrão, ponte), com o número de compassos.', minutes: 15 },
    ],
  },
  '4.7': {
    tasks: [
      { text: 'Sobre C – Am – F – G, cante ou toque uma melodia com nota do acorde no tempo 1 de cada compasso.', minutes: 10 },
      { text: 'Crie um gancho de 4 notas e repita no refrão com uma pequena variação.', minutes: 5 },
    ],
  },
  '5.1': {
    quiz: ['arpejos'],
    tasks: [
      { text: 'Arpejos de Gmaj7 e Cm7 do módulo, subindo e descendo, falando os graus.', minutes: 10, bpm: 70 },
      { text: 'Sobre Am7 – D7, mire a 3ª de cada acorde no tempo 1.', minutes: 5 },
    ],
  },
  '5.2': {
    quiz: ['modos', 'ouvido-5'],
    tasks: [
      { text: 'Toque D dórico sobre Dm7 e destaque o B (6ª maior).', minutes: 5 },
      { text: 'Toque G mixolídio sobre G7 e destaque o F (b7).', minutes: 5 },
    ],
  },
  '5.3': {
    quiz: ['modos'],
    tasks: [
      { text: 'No blues em A, mude a nota-alvo em cada acorde: C# no A7, F# no D7, G# no E7.', minutes: 10, bpm: 80 },
      { text: 'Misture pentatônica menor e maior de A na mesma volta.', minutes: 5, bpm: 80 },
    ],
  },
  '5.4': {
    tasks: [
      { text: 'Frase de legato do módulo, começando a 60 BPM e subindo de 5 em 5 até 90.', minutes: 10, bpm: 60 },
      { text: 'Double stops com bend nas cordas 3 e 2.', minutes: 5 },
    ],
  },
  '5.5': {
    tasks: [
      { text: 'Improvise 8 compassos com começo, desenvolvimento, clímax e resolução. Grave e ouça.', minutes: 15 },
    ],
  },
  '6.1': {
    quiz: ['secundarios'],
    tasks: [
      { text: 'Toque C – E7 – Am – A7 – Dm – G7 – C, ouvindo a "puxada" de cada dominante.', minutes: 5, bpm: 70 },
      { text: 'Coloque um dominante secundário numa música que você já toca.', minutes: 10 },
    ],
  },
  '6.2': {
    quiz: ['modulacao'],
    tasks: [
      { text: 'Toque um refrão em G e repita um tom acima (em A), como na subida de tom do refrão final.', minutes: 10 },
    ],
  },
  '6.3': {
    quiz: ['modulacao'],
    tasks: [
      { text: 'Pegue a melodia de uma música simples e troque 2 acordes por outros da mesma função ou com a nota da melodia.', minutes: 15 },
    ],
  },
  '6.4': {
    tasks: [
      { text: 'Toque a base do blues menor em A e depois improvise 2 voltas mirando o G# no E7.', minutes: 15, bpm: 75 },
    ],
  },
  '6.5': {
    tasks: [
      { text: 'Grave uma base e por cima uma segunda guitarra em outra região do braço (inversões ou arpejo).', minutes: 20 },
    ],
  },
}
