# AGENTS.md

Guia rápido para agentes que trabalharem neste repositório.

## Projeto

Página "Em construção" do TabNews: exibe a frase "Estamos reconstruindo o
TabNews", o total de conteúdos publicado (lido da API pública do TabNews), um
link para o site oficial e uma animação de confete ao carregar. Construído com
Next.js (App Router), React, TypeScript e CSS puro.

## Comandos

- `npm install` — instala dependências
- `npm run dev` — servidor de desenvolvimento
- `npm run build` — build de produção (rode antes de finalizar mudanças)
- `npm run start` — serve o build de produção
- `npm run lint` — roda o ESLint
- `npm run format` — formata os arquivos com Prettier
- `npm run format:check` — verifica a formatação sem alterar arquivos
- `npm test` — build de produção + testes E2E com Vitest (exige PostgreSQL local
  rodando, configurado via `.env.development` ou `DATABASE_URL`)

Use sempre `npm` (o projeto tem `package-lock.json`).

## Estrutura

- `app/layout.tsx` — `<html>`/`<body>`, fontes via `next/font`, metadados e viewport
- `app/page.tsx` — página inicial (Server Component) e leitura da API pública do TabNews
- `app/confetti.tsx` — animação de confete (Client Component; `react-confetti` carregado dinamicamente em idle time)
- `app/globals.css` — estilos globais, animações e responsividade
- `app/icon.svg` — favicon
- `app/api/v1/status/route.ts` — rota de status com data atual e métricas do banco
- `tests/` — testes E2E (servidor real via `next start` e banco real)
- `tests/helpers/next-server.ts` — sobe e encerra o servidor Next.js nos testes
- `public/` — arquivos estáticos servidos a partir da raiz (quando houver)
- `old/` — snapshot da página inicial anterior, fora do build, do lint e da formatação
- `eslint.config.mjs` — configuração do ESLint (flat config: `core-web-vitals`, TypeScript e Prettier)
- `.prettierrc.json` / `.prettierignore` — configuração e arquivos ignorados pelo Prettier

## Git (GitHub Flow)

- Siga o GitHub Flow: crie uma branch a partir da branch principal (`main`)
  atualizada (`git fetch origin && git switch main && git pull`), faça as
  mudanças nela e abra uma PR para a `main`.
- Após o merge da PR, apague a branch local e a remota
  (`git branch -d <branch>` e `git push origin --delete <branch>`).

## Convenções

- Siga o App Router: use Server Components por padrão e `"use client"` apenas
  onde houver estado ou interatividade.
- Use `next/image` para imagens e `next/font` para fontes, em vez de `<img>` e
  links externos.
- Mantenha o código mínimo e direto; evite dependências e abstrações
  desnecessárias.
- Textos da interface em pt-BR. Preserve acessibilidade (ARIA, foco por teclado,
  `prefers-reduced-motion`).
- Rode `npm run lint` e `npm run format:check` (ou `npm run format`) antes de
  finalizar mudanças.
- Toda rota de API precisa de um teste E2E em `tests/`, que acessa o servidor
  real (`next start`) e o banco de dados real — sem mocks de servidor ou banco.
- Nunca commite segredos ou configurações locais (`.env*`,
  `.claude/settings.local.json`, `.claude.json`).
