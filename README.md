# Trilha da guitarra

App de estudo de teoria musical e guitarra, do básico ao avançado, com treinos interativos e provas que de fato cobram o conteúdo. Segue o documento da trilha de estudo (6 níveis). Cobre o diagnóstico de entrada e os níveis 1 a 3; os níveis 4 a 6 entram depois.

## O que tem

- **Trilha com bloqueio de nível:** cada nível só abre depois de passar nas provas do anterior.
- **Módulos** 1.1 a 2.6 com teoria, braço interativo, formas da pentatônica, tablaturas e licks.
- **Provas teóricas geradas na hora:** cada tentativa é uma prova nova (notas, tons, intervalos e acordes sorteados).
- **Provas práticas:** o microfone confere notas e bends; o resto é gravado e avaliado por rubrica depois de ouvir a gravação inteira.
- **Aplicação:** tarefa criativa por nível com checklist.
- **Treinos** sem tempo e com correção na hora, **metrônomo**, **backing track de blues** em qualquer tom e BPM, e **afinador**.
- Progresso salvo no navegador (IndexedDB), com exportação e importação em JSON.

## Regras de aprovação

| Regra | Valor |
| --- | --- |
| Prova teórica | 85% em **cada** bloco (a média não compensa) |
| Tempo | Limite por questão; tempo esgotado conta como erro |
| Reprovação na teórica | Nova tentativa só depois de 72 horas, com questões novas |
| Abandonar prova | Conta como reprovação (a tentativa é registrada ao começar) |
| Prática | No máximo 3 tomadas por dia por item; a tomada conta ao começar |
| Revisão acumulativa | 20% da prova do nível 2 cobre o nível 1 |
| Retenção | 14 dias depois de passar: 10 questões, 80% no total. Reprovar exige refazer a teórica antes das provas do próximo nível |

As regras ficam em `src/exam/rules.ts` e têm testes em `src/exam/rules.test.ts`.

## Rodar localmente

```bash
npm install
npm run dev     # abre em http://localhost:5173
npm test        # testes de teoria, geradores de prova e regras
npm run build
```

O microfone só funciona em `localhost` ou em HTTPS. Use fone de ouvido nas gravações com metrônomo, ou deixe o clique baixo, para o microfone pegar mais a guitarra.

## Stack

Vite, React, TypeScript, Tone.js (áudio), pitchy (detecção de altura), Dexie (IndexedDB), Vitest.

## Estrutura

```
src/theory      notas, braço, escalas, formas da pentatônica, blues
src/exam        regras de aprovação, geradores de questões, montagem das provas
src/curriculum  conteúdo dos níveis, itens práticos e aplicações
src/audio       metrônomo, ditado, backing track, microfone
src/pages       telas
```

## Publicação

O workflow `.github/workflows/ci.yml` roda testes e build em cada PR, e publica no GitHub Pages a cada push na `main`. Para isso, ative em **Settings > Pages > Source: GitHub Actions**. Em repositório privado, o GitHub Pages exige plano pago; no plano gratuito, o repositório precisa ser público.
