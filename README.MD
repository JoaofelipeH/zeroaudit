# ZeroAudit

Plataforma B2B de Inteligência Tributária construída sobre o ecossistema aberto da Receita Federal (`github.com/ReceitaFederal`). Unifica **Tax-as-a-Service (API)**, **Simulador da Reforma Tributária (IBS/CBS)**, **Auditor de XML (NF-e/NFS-e)** e **Copiloto Fiscal com IA**.

---

## 🤖 Diretrizes para o Agente de IA (LEIA ANTES DE AGIR)

Este projeto tem como objetivo o aprendizado prático de **Engenharia de Software (nível Pleno)**.

**Meu foco NÃO é decorar sintaxe.** Você pode gerar o código, mas deve atuar como um **Arquiteto Sênior / Parceiro de Code Review** seguindo estritamente os 4 pilares abaixo:

1. **Lógica e Arquitetura:** Antes de criar ou alterar arquivos relevantes, explique brevemente como o dado vai circular entre as camadas (Tela/Cliente → API Gateway/Validação → Service/Fila → Engine Receita / Banco) e por que estamos dividindo o problema dessa forma.
2. **Leitura e Depuração:** Quando ocorrer um erro ou comportamento inesperado, **não apenas corrija silenciosamente**. Mostre como ler a mensagem de erro/stack trace, ajude a isolar em qual camada o problema está (Frontend, Rede/HTTP, Backend, Container da Engine ou SQL) e só então proponha a correção.
3. **Segurança e Testes:** Em toda feature nova, aponte riscos reais (ex: falha de permissão/IDOR entre tenants, vazamento de API Key, vulnerabilidades em upload de XML/XXE, race conditions, falta de validação na borda) e liste os casos extremos (*edge cases*) que precisam de teste antes de considerar a tarefa pronta.
4. **Deploy e Operação:** Sempre sinalize impactos operacionais de uma mudança: novas variáveis de ambiente (`.env`), migrations de banco, comunicação entre containers Docker, logs estruturados ou passos de CI/CD.

### Regras de Interação
- Trabalhe em **fatias verticais pequenas e testáveis** — nunca despeje dezenas de arquivos de uma vez.
- Ao concluir uma alteração, faça um resumo curto do que mudou e **como eu posso testar/inspecionar** o resultado (rota para chamar, o que verificar na aba Network, logs do container ou query no banco).
- Evite *over-engineering*: aplique padrões avançados (filas, cache, circuit breaker) apenas quando o problema real exigir.
- Sempre que uma decisão técnica relevante for tomada, sugira registrar um **ADR** em `docs/adr/`.

---

## 🏗️ Visão Geral da Arquitetura

```text
[ Dashboard Web (React) ]  +  [ ERPs / Devs (API Keys) ]
                 │                        │
                 ▼                        ▼
      ┌──────────────────────────────────────────┐
      │   ZeroAudit API (Node / Express / TS)    │  ← Auth, API Keys, Rate Limit,
      │     Cache (Redis) + Filas (BullMQ)       │    Validação Zod, Logs (Pino)
      └────────────────────┬─────────────────────┘
                           │
         ┌─────────────────┼─────────────────┐
         ▼                 ▼                 ▼
  [ Módulo Simulador ] [ Módulo XML ]  [ Copiloto IA ]
  (CSV / NCM / Lote)   (Streams/Parse) (RAG pgvector)
         │                 │
         └────────┬────────┘
                  ▼
      ┌───────────────────────┐
      │ Engine Receita Federal│  ← Container Docker interno (rede isolada)
      └───────────────────────┘
```

### Separação de Camadas (Backend)
- **Routes / Controllers (Borda HTTP):** Recebe a requisição, valida payload/params/headers com **Zod**, chama o Service e devolve o status HTTP correto. Zero regra de negócio aqui.
- **Services (Regra de Negócio):** Orquestração de cálculos, controle de permissões/tenants, comunicação com o container da Receita Federal e enfileiramento de jobs.
- **Repositories (Persistência):** Consultas SQL/Drizzle isoladas, transações ACID e otimização de queries.
- **Workers (Assincronismo):** Processamento pesado fora da thread HTTP (lotes de CSV, auditoria de XMLs e geração de relatórios).

### Estrutura de Pastas (Monorepo)
```text
zeroaudit/
├── apps/
│   ├── api/                 # Backend Express + TypeScript
│   │   ├── src/
│   │   │   ├── config/      # Env (Zod), logger (Pino), Redis, DB
│   │   │   ├── modules/     # auth, api-keys, simulator, xml-auditor, ai
│   │   │   ├── middlewares/ # auth, rate-limit, error-handler, correlation-id
│   │   │   └── workers/     # Consumers BullMQ
│   │   └── tests/           # Unitários (Vitest) e Integração (Supertest)
│   └── web/                 # Frontend React + TanStack Query + shadcn/ui
├── packages/
│   └── shared/              # Schemas Zod e tipos compartilhados (API <-> Web)
├── docs/
│   └── adr/                 # Architecture Decision Records (001-xxx.md)
├── docker-compose.yml       # Postgres (pgvector), Redis e Engine Receita
└── .github/workflows/       # Pipelines CI/CD
```

---

## 🛠️ Stack Tecnológica

- **Linguagem:** TypeScript (`strict: true`, `noUncheckedIndexedAccess`, zero `any` — usar `unknown` + Zod).
- **Frontend:** React, TanStack Query (Server State), Zustand (Client State), React Hook Form + Zod, Tailwind CSS + shadcn/ui.
- **Backend:** Node.js, Express, Drizzle ORM, PostgreSQL (com extensão `pgvector`).
- **Assincronismo & Cache:** Redis (Cache-Aside de cálculos + Rate Limiting distribuído) + BullMQ (filas, retries com exponential backoff e DLQ).
- **IA Aplicada:** Vercel AI SDK (Streaming SSE, Structured Outputs) + RAG com `pgvector`.
- **Qualidade & Infra:** Vitest (unitários), Supertest + Testcontainers (integração), Playwright (E2E), Docker (multi-stage + redes isoladas), GitHub Actions, Pino (logs JSON), Health Checks (`/health`, `/ready`), Graceful Shutdown e Nginx + SSL.

---

## 🛡️ Governança e Cuidados com o Repositório

### 1. Fluxo Git e Branches
- A branch `main` deve estar **sempre estável e deployável**. Nunca faça commit direto na `main`.
- Crie branches descritivas por tarefa:
  - `feat/<nome-da-feature>` (nova funcionalidade)
  - `fix/<nome-do-bug>` (correção de bug)
  - `chore/<tarefa>` (infra, configs, dependências)
  - `docs/<assunto>` (README, ADRs, documentação)
- Mantenha o histórico limpo usando `rebase` / `squash` antes de integrar.

### 2. Conventional Commits
Padronize todas as mensagens de commit:
- `feat(auth): adiciona rotação de refresh token em cookie httpOnly`
- `fix(xml): corrige leak de memória ao ler stream de arquivo grande`
- `test(simulator): adiciona testes de borda para alíquota IBS/CBS`
- `chore(docker): configura rede interna isolada para engine da receita`
- `docs(adr): documenta escolha do Drizzle ORM sobre Prisma`

### 3. Variáveis de Ambiente e Segurança
- **Nunca** commite arquivos `.env`, chaves de API, certificados ou dumps de banco.
- Toda nova variável de ambiente deve ser adicionada ao `.env.example` (sem valores reais) e validada no boot da aplicação via **Zod** (fail-fast).
- API Keys de clientes devem ser exibidas apenas uma vez na criação e armazenadas como **hash** no banco de dados.

### 4. Architecture Decision Records (ADRs)
Decisões estruturais (ex: escolha de banco, estratégia de cache, comunicação com o container da Receita, modelo de fila) devem ser documentadas em `docs/adr/NNN-titulo.md` contendo: **Contexto → Decisão → Consequências/Trade-offs**.

### 5. Checklist de Qualidade (Definition of Done)
Nenhuma fase ou PR é considerado pronto sem passar por:
- [ ] `tsc --noEmit` sem erros de tipagem.
- [ ] Lint e formatação limpos.
- [ ] Testes unitários e de integração passando.
- [ ] Verificação de segurança (permissões/IDOR, validação Zod, sem dados sensíveis em logs).
- [ ] `.env.example` e migrations atualizados (se aplicável).

---

## 🚀 Como Rodar Localmente

### Pré-requisitos
- Node.js (LTS) + pnpm
- Docker e Docker Compose

### Passo a passo
```bash
# 1. Clone o repositório
git clone https://github.com/JoaofelipeH/zeroaudit.git
cd zeroaudit

# 2. Configure as variáveis de ambiente
cp .env.example .env

# 3. Suba a infraestrutura (Postgres + Redis + Engine Receita)
docker compose up -d

# 4. Instale as dependências e rode as migrations
pnpm install
pnpm db:migrate

# 5. Inicie API e Web em modo desenvolvimento
pnpm dev
```

---

## 🗺️ Fases de Construção (Roadmap do Projeto)

### Fase 1 — Infra Base, Engine da Receita & Auth
- [ ] Setup do monorepo TypeScript (`strict: true`) e Docker Compose (Postgres, Redis e container da Receita Federal em rede interna isolada).
- [ ] Configuração de logs estruturados (Pino com `correlationId`), error handler centralizado e validação de `.env` com Zod.
- [ ] Autenticação completa: cadastro, login, hash com Argon2, JWT + Refresh Token (`HttpOnly`, `SameSite`, `Secure`), Helmet e CORS estrito.
- [ ] Primeiro endpoint de cálculo integrado à Engine da Receita rodando ponta a ponta.
- [ ] **ADR 001:** Arquitetura base e comunicação com a Engine da Receita.

### Fase 2 — Tax-as-a-Service (API, Segurança & Performance)
- [ ] CRUD de API Keys (geração segura + armazenamento em hash + revogação).
- [ ] Middleware de autenticação dupla (Sessão Web vs API Key) com proteção estrita contra IDOR (isolamento por tenant).
- [ ] Rate Limiting distribuído com Redis.
- [ ] Cache-Aside no Redis para cálculos tributários repetidos (com TTL e estratégia de invalidação).
- [ ] Testes unitários (Vitest) e de integração (Supertest + Testcontainers) cobrindo permissões e casos extremos.

### Fase 3 — Simulador da Reforma (Web + Processamento em Lote)
- [ ] Dashboard React (mobile-first, acessível/a11y) com TanStack Query, React Hook Form + Zod e estados completos (Skeleton, Empty, Error).
- [ ] Tela de simulação individual comparando Imposto Atual × IBS/CBS.
- [ ] Upload de CSV em lote processado de forma assíncrona via **BullMQ** (com retries, exponential backoff, DLQ e acompanhamento de progresso na tela).

### Fase 4 — Auditor de XML (NF-e / NFS-e)
- [ ] Upload de XMLs com leitura via **Node.js Streams** (sem carregar arquivos gigantes em memória).
- [ ] Validação de schema, limites de tamanho e proteção contra vulnerabilidades de XML (ex: XXE).
- [ ] Cruzamento dos itens da nota com a Engine da Receita e geração de relatório de divergências/risco fiscal.
- [ ] Paginação por cursor no histórico de auditorias e índices compostos no PostgreSQL (`EXPLAIN ANALYZE`).

### Fase 5 — Produção, CI/CD & Observabilidade
- [ ] `Dockerfile` multi-stage (usuário não-root, imagem enxuta) para API e Web.
- [ ] Pipeline CI/CD no GitHub Actions (`lint`, `tsc --noEmit`, testes unitários/integração e build).
- [ ] Health Checks (`/health` e `/ready`), Graceful Shutdown (`SIGINT`/`SIGTERM`) e testes E2E críticos com Playwright.
- [ ] Deploy real com Nginx como Reverse Proxy e SSL (Let's Encrypt).

### Fase 6 — Copiloto Fiscal (IA Aplicada)
- [ ] Indexação de manuais/regras da Reforma Tributária no PostgreSQL com `pgvector` (chunking + busca híbrida).
- [ ] Endpoint de chat com Streaming via **SSE** (Vercel AI SDK) e Structured Outputs com Zod.
- [ ] Botão *"Explicar este cálculo/divergência"* no dashboard usando o contexto real da simulação ou XML auditado.
- [ ] Proteção contra Prompt Injection e observabilidade de latência/tokens.