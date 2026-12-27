# AGENTS.md

Guia rápido para agentes que trabalharem neste repositório.

## Projeto

Landing page de página única ("site em breve") com um mini jogo de caça-palavras
que desbloqueia a página principal. Construído com Next.js (App Router), React,
TypeScript e CSS puro.

## Comandos

- `npm install` — instala dependências
- `npm run dev` — servidor de desenvolvimento
- `npm run build` — build de produção (rode antes de finalizar mudanças)
- `npm run start` — serve o build de produção

Use sempre `npm` (o projeto tem `package-lock.json`).

## Estrutura

- `app/layout.tsx` — `<html>`/`<body>`, fontes via `next/font`, metadados e viewport
- `app/page.tsx` — página e interações (Client Component)
- `app/globals.css` — estilos globais, animações e responsividade
- `public/assets/` — imagens e arquivos estáticos servidos a partir de `/assets/...`

## Convenções

- Siga o App Router: use Server Components por padrão e `"use client"` apenas
  onde houver estado ou interatividade.
- Use `next/image` para imagens e `next/font` para fontes, em vez de `<img>` e
  links externos.
- Mantenha o código mínimo e direto; evite dependências e abstrações
  desnecessárias.
- Textos da interface em pt-BR. Preserve acessibilidade (ARIA, foco por teclado,
  `prefers-reduced-motion`).
- Nunca commite segredos ou configurações locais (`.env*`,
  `.claude/settings.local.json`).
