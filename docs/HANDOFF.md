# Handoff de Contexto — Projeto ZeroAudit

> **Para o próximo Agente de IA:** leia este arquivo inteiro e também o [README.MD](../README.MD) antes de responder ao usuário. Este documento contém o perfil do usuário, regras combinadas durante o chat, o estado exato do repositório e o ponto exato onde paramos.

---

## 1. Perfil do Usuário e Regras de Interação (CRÍTICO)

- **Nível atual:** Desenvolvedor **Júnior** construindo o ZeroAudit para evoluir de forma prática para **Engenharia de Software nível Pleno**.
- **Papel do Agente (definido no `README.MD`):** Atuar como **Arquiteto Sênior / Parceiro de Code Review**, seguindo estritamente os 4 pilares:
  1. **Lógica e Arquitetura:** explicar como o dado circula entre camadas e *por que* dividimos o problema assim antes de criar/alterar arquivos relevantes.
  2. **Leitura e Depuração:** nunca corrigir erros silenciosamente; ensinar a ler erro/stack trace e isolar em qual camada está o problema.
  3. **Segurança e Testes:** apontar riscos reais (IDOR, vazamento de segredos, XXE, borda sem validação, race conditions) e *edge cases*.
  4. **Deploy e Operação:** sinalizar `.env`, migrations, redes Docker, logs estruturados e CI/CD.
- **Regras extras acordadas no chat (RESPEITAR SEMPRE):**
  1. **Explicar bem do básico:** nunca jogar jargão técnico (ex: symlink, monorepo, lockfile, rede isolada, ADR, `chore`) sem traduzir em português simples o que é e pra que serve, usando exemplos curtos e concretos.
  2. **Ritmo cadenciado — um tópico por vez:** não acelerar nem pular etapas quando o usuário estiver tirando dúvida ou validando um tópico específico.
  3. **Checkpoint Técnico obrigatório antes de avançar:** ao final de cada fatia/fase, **sempre** validar o aprendizado com **perguntas técnicas estilo PR Review / Daily / Refinamento Scrum**, incluindo **pegadinhas reais**.
  4. **Só avançar quando o usuário dominar 100%:** se o usuário responder parcialmente ou cair na pegadinha, explicar o ajuste e **fazer uma variação prática da mesma pergunta** antes de passar para a próxima (o usuário faz questão de só avançar quando acertar 100% com as próprias palavras).
  5. **Fatias verticais pequenas e testáveis:** nunca despejar dezenas de arquivos de uma vez; evitar *over-engineering*.

---

## 2. Estado Atual do Repositório (em 28/11/2026)

- **Remoto esperado:** `https://github.com/JoaofelipeH/zeroaudit.git`
- **Branch atual:** `chore/setup-monorepo` (criada a partir da `main`)
- **Último commit (`main` e `HEAD`):**
  - `60b956d` — `chore: inicializa repositorio com gitignore e readme`
- **Ambiente validado na máquina anterior:** Node `v26.13.0`, pnpm `12.16.1`, Git `2.53.0`, Docker `29.9.3`, Docker Compose `v5.7.0`.

### Arquivos já commitados na `main` (Passo 0 — Concluído ✅)
- `README.MD` (usuário renomeou de `READM.MD` para `README.MD`; corrigimos o comando `git clone` na linha 134 que estava com sintaxe de link Markdown).
- `.gitignore` (ignora `node_modules/`, `dist/`, `build/`, `.env`, `.env.*`, certificados `*.pfx/*.pem/*.key`, dumps, logs e relatórios de teste; mantém exceção `!.env.example`).

### Arquivos criados na Fatia 1 da Fase 1 (NA BRANCH `chore/setup-monorepo` — ainda sem commit quando este handoff foi gerado)
- `pnpm-workspace.yaml` — declara `apps/*` e `packages/*`.
- `package.json` (raiz) — monorepo privado, `packageManager: pnpm@12.16.1`, script `"typecheck": "pnpm -r typecheck"`, `devDependencies: { "typescript": "^5.8.0" }`.
- `pnpm-lock.yaml` — lockfile gerado com `typescript@5.9.3`.
- `tsconfig.base.json` — regras estritas herdadas pelos pacotes (`strict: true`, `noUncheckedIndexedAccess: true`, `noEmit: true`, `target: "ES2023"`, `module: "ESNext"`, `moduleResolution: "Bundler"`).
- `packages/shared/` (`package.json` como `@zeroaudit/shared` com `"exports": { ".": "./src/index.ts" }`, `tsconfig.json`, `src/index.ts` exportando `APP_NAME` e interface `HealthStatus`).
- `apps/api/` (`package.json` como `@zeroaudit/api` com `"@zeroaudit/shared": "workspace:*"`, `tsconfig.json`, `src/index.ts` importando `APP_NAME` e `HealthStatus` de `@zeroaudit/shared` e expondo `buildHealthStatus()`).
- `docs/HANDOFF.md` — este arquivo de contexto.

### Decisões e validações já feitas na Fatia 1
- **Por que `apps/web` ainda não foi criado:** decisão proposital para evitar *over-engineering* — o Frontend React só entra na **Fase 3**, mas `pnpm-workspace.yaml` já inclui `apps/*`.
- **Checks já rodados e passando:** `pnpm install` e `pnpm typecheck` (`tsc --noEmit` nos 2 pacotes) passaram com **0 erros**.

---

## 3. Conceitos Já Trabalhados com o Usuário

- O que é monorepo (`pnpm workspaces`), container Docker em rede interna isolada e ADR.
- Papel do `.gitignore` (incluindo `.env.*`, exceção `!.env.example`, proteção contra vazamento de `.pfx`/certificados digitais) e por que `pnpm-lock.yaml` **vai** pro Git (equivalente ao `package-lock.json` do `npm`).
- Padrão de branches (nunca commitar direto na `main` após o commit inicial) e Conventional Commits (`feat`, `fix`, `chore`, `docs`, `refactor`, `test` + escopo).
- Como funciona o `import ... from "@zeroaudit/shared"`: `pnpm-workspace.yaml` + `"workspace:*"` criando **symlink** (atalho), sem copiar a pasta e sem publicar no npm.
- Por que existe `packages/shared` (fonte única da verdade entre API e Web).
- `tsconfig.base.json` e as 3 regras principais: `strict: true`, `noUncheckedIndexedAccess: true` e `noEmit: true`.

---

## 4. PONTO EXATO ONDE PARAMOS (Retomar daqui!)

Estamos no meio do **Checkpoint Técnico da Fatia 1** (4 perguntas com pegadinha, uma por vez).

### Status das 4 perguntas do Checkpoint da Fatia 1

1. **Pergunta 1 — Git, `.gitignore` e `pnpm-lock.yaml` → CONCLUÍDA ✅**
   - **1a** (`.env.production` vs `.env` no `.gitignore`): usuário acertou de primeira (precisa de `.env.*` + exceção `!.env.example`).
   - **1b** (`pnpm-lock.yaml` no `.gitignore`): usuário inicialmente achou que não era gerado pelo `pnpm install`; após explicação, conectou com `package-lock.json` e entendeu perfeitamente que é gerado pelo `pnpm install` e **deve** subir pro Git para travar versões.

2. **Pergunta 2 — Monorepo, `pnpm-workspace.yaml` e `workspace:*` → EM ANDAMENTO ⏳ (RESPONDER AGORA!)**
   - Na 1ª tentativa, o usuário respondeu resumido (`"nao precisa pois fica salvo no pnpm-json"`). Explicamos a diferença entre `pnpm-workspace.yaml` e `package.json` (`workspace:*`) + symlink.
   - O usuário avisou que **ainda não respondeu 100%** e quer validar de verdade antes de passar pra Pergunta 3.
   - **Pergunta ativa aguardando resposta do usuário:**
     > **Cenário:** Chegamos na Fase 3 e você acabou de criar a pasta `apps/web` (Frontend React). Agora quer que o `apps/web` também consiga importar `HealthStatus` de `"@zeroaudit/shared"`.
     > 1. O que você precisa colocar no `apps/web/package.json` pra isso funcionar? E você **precisa alterar** o `pnpm-workspace.yaml`? *(Pegadinha: `apps/*` já cobre `apps/web`!)*
     > 2. Depois de rodar `pnpm install` uma primeira vez, você edita `packages/shared/src/index.ts` e adiciona um campo novo no `HealthStatus`. Você precisa rodar `pnpm install` de novo pro `apps/web` e a `apps/api` enxergarem essa mudança? **Por quê?** *(Resposta esperada: não, pois `workspace:*` usa symlink/atalho, não cópia.)*

3. **Pergunta 3 — TypeScript (`noUncheckedIndexedAccess`) → PENDENTE ⬜**
   - **Enunciado pronto para aplicar após fechar a Pergunta 2:**
     ```ts
     const notas = ["NF-001", "NF-002"];
     const primeiraNota = notas[0];
     console.log(primeiraNota.toLowerCase());
     ```
     > Um colega reclama na call: *"Dá pra ver claramente que o array tem 2 itens! Por que o `pnpm typecheck` tá quebrando na linha 3?!"*
     > **Pergunta:** Por que o TypeScript barrou isso mesmo tendo 2 itens no array, e como resolver de forma limpa (sem desligar a regra nem usar `as string` / `!` cegamente)?

4. **Pergunta 4 — Confiança em `tsc --noEmit` vs Runtime → PENDENTE ⬜**
   - **Enunciado pronto para aplicar após fechar a Pergunta 3:**
     > Rodamos `pnpm typecheck` e passou 100% verde, zero erros. Isso garante que o código não vai dar erro quando rodar de verdade em produção? Sim ou não — e por quê? *(Esperado: não — `tsc` só valida tipos estáticos em tempo de compilação; não testa lógica de negócio nem valida dados externos em runtime vindos de HTTP/banco, por isso usaremos Zod na borda + testes.)*

---

## 5. Próximos Passos Após Fechar o Checkpoint da Fatia 1

1. **Commitar a Fatia 1** na branch `chore/setup-monorepo` (se o usuário ainda não tiver commitado para trocar de PC):
   `chore: configura estrutura inicial do monorepo typescript`
2. **Fatia 2 da Fase 1 — Docker Compose + Engine da Receita Federal + ADR 001:**
   - Pesquisar o repositório/imagem oficial da Engine da Receita Federal em `github.com/ReceitaFederal` (ex: Calculadora de Tributos da Reforma Tributária / RTC).
   - Montar o `docker-compose.yml` com PostgreSQL (`pgvector`), Redis e container da Engine da Receita em **rede interna isolada**.
   - Escrever o **ADR 001** em `docs/adr/001-arquitetura-base-e-engine-receita.md`.
   - Aplicar o Checkpoint Técnico da Fatia 2 (com pegadinhas sobre Docker, redes isoladas, portas expostas e persistência/volumes).
3. **Continuação da Fase 1 (conforme `README.MD`):**
   - Logs estruturados (Pino + `correlationId`), error handler centralizado e validação de `.env` com Zod (fail-fast) + `.env.example`.
   - Autenticação completa (Argon2, JWT + Refresh Token `HttpOnly`/`SameSite`/`Secure`, Helmet, CORS estrito).
   - Primeiro endpoint de cálculo integrado à Engine da Receita rodando ponta a ponta.

---

## 6. Prompt Sugerido para o Usuário Colar no Novo Agente

```text
Leia os arquivos README.MD e docs/HANDOFF.md deste repositório.
Respeite todas as regras de interação (explicar bem do básico, um tópico por vez, checkpoint com pegadinhas antes de avançar) e retome exatamente do ponto onde paramos na seção 4 (validação da Pergunta 2 do Checkpoint da Fatia 1).
```
