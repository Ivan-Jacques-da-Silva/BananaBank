# BananaBank

Projeto desenvolvido para o desafio front-end da Onda Finance.

A proposta era construir uma aplicação web simulando um app bancário simples, com foco em organização, experiência de uso e boas práticas no front-end. Para isso, o projeto usa dados mockados e navegação entre telas típicas de um app bancário.

## Tecnologias usadas

- React + TypeScript
- Vite
- Tailwind CSS + CVA
- shadcn/ui + Radix UI
- React Router
- React Query
- Zustand
- React Hook Form + Zod
- Axios
- Vitest

## Funcionalidades implementadas

- Login mock com validação de formulário
- Persistência de sessão com Zustand
- Dashboard com saldo e transações mockadas
- Transferência com validação e atualização do saldo
- Área de Pix com envio por chave
- Histórico/extrato das movimentações
- Feedback visual com toast nas ações principais

## Como rodar o projeto

### Pré-requisitos

- Node.js 18 ou superior
- npm ou pnpm

### Instalação e execução

```bash
npm install
npm run dev
```

Depois disso, acesse `http://localhost:5173`.

### Acesso

O login desta demo é validado apenas no front-end.

- Usuário: `Bananabank`
- Senha: `banana@87%`

### Outros comandos

```bash
npm run build
npm run lint
npm run test
```

## Testes

O projeto tem testes com Vitest para o fluxo de autenticação e para a tela de login.

## Decisões técnicas

### Zustand

Usei Zustand para cuidar do estado de autenticação e das transações mockadas. Para esse desafio, ele resolveu bem a necessidade de persistência sem adicionar muita complexidade.

### React Query

Mesmo sendo uma aplicação front-end com dados simulados, usei React Query para organizar melhor as consultas e invalidações depois de ações como transferência e envio de Pix.

### React Hook Form + Zod

Essa combinação ajudou a deixar os formulários mais simples de manter, com validação centralizada e mensagens de erro mais previsíveis.

### Axios com adapter mockado

Em vez de chamar uma API real, o projeto usa um adapter mockado no Axios. Assim foi possível manter uma estrutura próxima de uma aplicação real, mas sem depender de backend.

## Segurança

### Engenharia reversa

Como esta é uma aplicação front-end, o código enviado para o navegador sempre pode ser inspecionado. Então a principal medida não seria "esconder" lógica sensível no cliente, e sim evitar que regras críticas ou segredos fiquem no front. Em um cenário real, a parte importante da validação ficaria no backend, e o front entregaria apenas a interface e o consumo da API.

Além disso, o build de produção já reduz a legibilidade do código por causa da minificação, mas isso sozinho não deve ser tratado como proteção suficiente.

### Vazamento de dados

Neste projeto, os dados são mockados e usados apenas para simular o comportamento da aplicação. Em produção, a proteção contra vazamento passaria por HTTPS, autenticação segura, validação no servidor e cuidado com o que é salvo no navegador.

Também evitaria armazenar informações sensíveis em `localStorage`. Para um sistema real, o ideal seria trabalhar com sessão segura e dados controlados pelo backend.

## Melhorias futuras

- Melhorar a responsividade em telas menores
- Adicionar estados de carregamento nas telas principais
- Criar filtros simples no histórico de transações
- Refinar mensagens de erro e feedback visual
- Adicionar tema escuro
- Melhorar a experiência da área de Pix
