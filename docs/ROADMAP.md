# Overlap — Roadmap

> **2026-12-16 — limpeza:** o foco passa a ser só a biblioteca de exercícios e o planeamento de treinos. Saíram o plantel, as observações, os jogos, o jogo ao vivo, as estatísticas e o `/dev/ui` (migração `0005`). As fases F2 e F3 ficam só como registo.

## Plano B: treinador sozinho ou em dupla (2026-12-16)

Feito no ramo `claude/project-thread-eyhbcs`. Precisa da migração `0006` aplicada antes de ir para `main`.

- [x] **B1 Fundamentos:** paleta própria (teal + âmbar, sem cores de clube), alvos de 44 px (`hit-44`), sem maiúsculas espaçadas, página do treino com leituras em paralelo e biblioteca só ao abrir "Adicionar".
- [x] **B2 Treino:** partes (inicial, fundamental, final); tocar num exercício abre a folha do item (minutos, parte, nota, ordem); fecho automático depois do dia com nota opcional; "Mexido por…"; partilhar (texto para WhatsApp + link só de leitura `/p/[token]`); histórico com os exercícios de cada treino. Sem modo "no campo" (decisão do João).
- [x] **B3 Exercício:** formulário numa página própria com organização, como funciona, regras, objetivos, pontos de ensino, critérios, variantes e jogadores mín.–máx.; aviso do que falta para outro treinador perceber; editor do campo em ecrã inteiro; biblioteca em cartões com filtro de jogadores, ordem (A–Z, mais usados, novos), pesquisa sem acentos e "usado N×"; ficha com histórico.
- [ ] **B4 (por decidir):** registo de novas equipas, biblioteca base, primeiro acesso.

Uma "sessão" são cerca de 2 h com o Claude Code. As estimativas são por alto, para planear e não para cumprir.

| Fase | O que dá                                             | Sessões |
| ---- | ---------------------------------------------------- | ------- |
| F0   | Setup: projeto, Supabase, Vercel                     | 1–2     |
| F1   | Login + estrutura da app                             | 2       |
| F2   | ~~Plantel + observações~~ (removido 2026-12-16)      | 3       |
| F3   | ~~Jogos + análise pós-jogo~~ (removido 2026-12-16)   | 2       |
| F4   | Biblioteca de exercícios                             | 2       |
| F5   | Treinos                                              | 3       |
| F6   | Início + app instalável + polimento → **MVP em uso** | 2       |

A ordem prioriza o que se perde se não for registado já: as observações e as jornadas. Os exercícios estão na vossa cabeça e não fogem.

Ficam em stand-by até haver 3–4 semanas de uso real: objetivos coletivos, quadro tático/bolas paradas.

---

## Como trabalhar cada tarefa

1. **Sessão nova no Claude Code.** Usa o pedido-modelo abaixo e começa em plan mode.
2. **Revê o plano:** que ficheiros toca e se a tarefa é só aquela. Aprova.
3. **Deixa implementar.** No fim: `lint`, `typecheck`, `test` e `build` a passar.
4. **Testa no telemóvel:**
   - na mesma rede: `npm run dev -- --hostname 0.0.0.0` e abre `http://<ip-do-portátil>:3000`;
   - ou com o preview da Vercel.
5. **Lê o diff** (`git diff`). Se não percebes uma parte, pede à IA para a explicar antes do commit.
6. **Um commit por tarefa** e marca a caixa ✓ aqui.
7. **Branches:** trabalha em `dev` (a Vercel dá um URL de preview) e faz merge para `main` no fim de cada fase. `main` = a app que o Tiago usa.

**Pedido-modelo:**

```
Tarefa X.Y do docs/ROADMAP.md: <título>.
Lê AGENTS.md. Se precisares, docs/DATABASE.md e docs/DESIGN.md.
Antes de código: ficheiros que vais criar/alterar + plano em 5 linhas. Espera pelo meu ok.
Só esta tarefa. Sem dependências novas. Segue o padrão de src/features/exercises.
No fim: lint + typecheck + test + build a passar e o que devo testar à mão.
```

**Quando algo corre mal:** `git restore .` (ou `git reset --hard` ao último commit) e pede de novo, com um pedido mais pequeno. Não tentes salvar código que não percebes.

---

## F0 — Setup

**Objetivo:** uma app vazia online, com a base de dados pronta e testada.

- [x] **0.1 Criar o projeto** — feito a 2026-11-04 (Next.js 16.4, Vitest, Prettier)
  - `npx create-next-app@latest overlap` com TypeScript, ESLint, Tailwind, App Router, `src/` e alias `@/*`.
  - Repo privado no GitHub.
  - Prettier + `prettier-plugin-tailwindcss`.
  - Scripts `typecheck` e `test`, e Vitest instalado.
  - _Concluído:_ `npm run build` passa.
- [x] **0.2 Documentos** — copiar `AGENTS.md`, `CLAUDE.md`, `docs/` e `supabase/` deste pacote para a raiz do repo.
  - O `.gitignore` inclui `.env*`.
  - Commit.
- [x] **0.3 shadcn + tokens + fonte** — feito; o `/dev/ui` saiu a 2026-12-16 (o registo do shadcn não estava acessível na cloud; os componentes de `src/components/ui` foram escritos à mão, no mesmo padrão)
  - `npx shadcn@latest init`.
  - Aplicar os tokens do `docs/DESIGN.md` no `globals.css`.
  - Archivo via `next/font` com o eixo `wdth`.
  - Adicionar os componentes: button, input, textarea, label, drawer, dialog, dropdown-menu, sonner, skeleton, badge, toggle-group.
  - Página temporária `/dev/ui` com botão, input, uma lista agrupada e chips, para validar o visual no telemóvel.
  - _Concluído:_ o `/dev/ui` no telemóvel parece "Overlap", não shadcn por defeito.
- [x] **0.4 Supabase** — seguir "Arranque" do `docs/DATABASE.md`.
  - _Concluído:_ o `rls_smoke.sql` dá 3 × PASS.
- [x] **0.5 Tipos** — decidido: os tipos são escritos à mão (`features/*/types.ts`), não há `database.ts` gerado. — `supabase login` e o script `db:types`, que gera `src/types/database.ts`. Fazer commit dos tipos.
- [x] **0.6 Vercel** — em produção
  - Importar o repo.
  - Env vars: `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (a chave publishable; em projetos antigos chama-se "anon").
  - _Concluído:_ o URL de produção abre no telemóvel.

## F1 — Login e estrutura

**Objetivo:** entrar no telemóvel uma vez e navegar pelas secções vazias.

- [x] **1.1 Clientes Supabase + proxy** — falta testar com o projeto real
  - `src/lib/supabase/server.ts`, `client.ts` e `proxy.ts`, mais o `proxy.ts` na raiz, segundo o guia oficial do `@supabase/ssr` para Next.js.
  - Sem sessão → `/login`, exceto `/login` e assets.
- [x] **1.2 Login** — falta testar com o projeto real
  - `/login` com email + password e erro claro ("Email ou password errados").
  - Depois de entrar → `/`. A sessão fica guardada.
  - A ação "Terminar sessão" é uma Server Action.
- [x] **1.3 `getCurrentTeam()`** em `src/lib/team.ts`.
  - Utilizador sem equipa → página "Sem acesso a nenhuma equipa".
  - Teste unitário do mapeamento.
- [x] **1.4 AppShell** — falta o menu da conta, que depende do login (1.2)
  - Barra inferior no mobile (Início, Plantel, Jogos, Exercícios, Treinos) e barra lateral `navy-deep` a partir de 1024 px.
  - Safe area do iOS. Menu da conta no Início com "Terminar sessão".
  - As 5 páginas com `PageHeader` + `EmptyState`.
- [x] **1.5 Componentes base:** `ResponsiveSheet`, `GroupedList`/`ListRow`, `EmptyState`, `Chip`/`ChipGroup`, `Segmented`; o tipo `ActionResult` em `src/lib/action-result.ts`; e um helper que mostra o toast a partir do resultado.

**Concluído quando:**

- as 2 contas entram no telemóvel;
- um URL aberto sem sessão vai para `/login`;
- as 5 secções navegam.

**Testes:** manual nas 2 contas + Vitest no 1.3.

## F2 — Plantel + observações (removido)

Feito (2.1 a 2.6) e removido a 2026-12-16. O backup semanal (2.7) fica: `.github/workflows/backup.yml`.

## F3 — Jogos + análise (removido)

Feito (3.1 a 3.12: jogos, análise, jogo ao vivo/registar jogo, estatísticas) e removido a 2026-12-16.

## F4 — Biblioteca de exercícios

**Objetivo:** encontrar qualquer exercício em < 10 s, no campo.

- [x] **4.1 Camada de dados de `exercises`** (schemas, labels e testes já feitos) + `labels.ts` das etiquetas + testes.
- [x] **4.2 `/exercicios`**
  - Pesquisa (nome e descrição, `ilike`) + chips de etiquetas (overlap `&&`), ambos nos search params.
  - Linha com nome, etiquetas, minutos e nº de jogadores.
- [x] **4.3 Criar/editar**
  - Nome + etiquetas no topo.
  - Secção recolhida "Mais detalhes": descrição, objetivos, jogadores, duração, espaço, material, organização, regras, variantes, pontos de correção.
- [x] **4.4 `/exercicios/[id]`:** vista de leitura com a imagem grande primeiro, depois as secções preenchidas (as vazias não aparecem), texto 17 px.
- [x] **4.5 Imagem do exercício:** reutilizar o `src/lib/storage.ts` com 1600 px.
- [x] **4.6 Duplicar** (cria "Nome (variante)" e abre a edição) e **Arquivar**. Nunca há um botão "Apagar".

- [x] **4.7 Biblioteca visual** (migração `0002`)
  - Campo desenhado na app (SVG, sem dependências): campo todo, meio campo ou quadrado, com peças (equipas A/B, neutros, GR, cones, balizas, bola), setas (passe, desmarcação, condução) e zonas.
  - Dados estruturados: duração × séries, descanso, jogadores (só mínimo), espaço, material, critérios de sucesso.
  - Ficha pensada para 5 minutos: campo + legenda, números, "Como se joga", objetivos e critérios; regras e variantes recolhidas.
  - Lista com miniatura do campo e "3 vs 3".
  - Deixam de se usar `max_players`, `organization` e `coaching_points` (as colunas ficam).
- [x] **4.8 Desenho em movimento:** na ficha, "Ver em movimento" anima as setas pela ordem em que foram desenhadas (desmarcação e condução mexem a peça do início da seta, passe e remate mexem a bola), em ciclo, com pausa e reiniciar. Não muda o editor nem a base de dados.

**Concluído quando:** há 15+ exercícios reais carregados e o teste dos 10 s passa.

## F5 — Treinos

**Objetivo:** os 3 treinos da semana planeados na app.

- [x] **5.1 Camada de dados de `training`** (schemas, `sumMinutes`/`timeBarSegments` e testes já feitos)
  - Sessões e itens.
  - Ação `reorderItems` que usa a RPC `reorder_session_items`.
  - Função pura `sumMinutes` com teste.
- [x] **5.2 `/treinos`**
  - Próximos | Histórico.
  - Linha com dia da semana + data, total/alvo e estado. O próximo tem o marcador gold.
- [x] **5.3 Criar treino** (sheet): data, hora, duração alvo (60 por defeito), objetivo.
- [x] **5.4 `/treinos/[id]`**
  - `TimeBar` + lista numerada de itens com `MinutesStepper` (±5).
  - "Adicionar exercício" abre um sheet com pesquisa + chips da biblioteca, ou um item livre.
  - Total vs. alvo sempre visível.
- [x] **5.5 Reordenar**
  - Botões subir/descer no mobile.
  - Arrastar no desktop (`dnd-kit`): **não feito**; os botões subir/descer servem também no desktop.
- [x] **5.6 Material:** lista sem repetidos a partir do `equipment` dos exercícios usados.
- [x] **5.7 Duplicar treino:** escolher a nova data, copiar os itens e os minutos.
- [x] **5.8 Fecho do treino:** "Marcar como realizado" + nota pós-treino. (As observações deste treino saíram a 2026-12-16.)
- [x] **5.9 Vista do campo:** tocar num item da biblioteca abre a vista de leitura do exercício, com voltar para o treino.

**Concluído quando:** uma semana inteira (3 treinos) foi planeada e fechada na app.

## F6 — Início + app instalável → MVP em uso

- [x] **6.1 Início**
  - Próximo treino (com `TimeBar`).
  - 2 atalhos: Treino e Exercícios (desde 2026-12-16; antes tinha jogos e observações).
  - Mais nada.
- [x] **6.2 PWA**
  - `app/manifest.ts` com nome "Overlap", `display: standalone` e cor `#12306B`.
  - Ícones 192/512 + apple-touch-icon (um "O" branco sobre navy serve por agora).
  - Sem service worker.
- [ ] **6.3 Polimento:** estados vazios, skeletons, erros, alvos de 44 px, inputs de 16 px, o teclado não tapa o botão de guardar, textos PT-PT revistos.
- [ ] **6.4 Revisão de segurança**
  - RLS ativa em todas as tabelas: `select relname, relrowsecurity from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r';`
  - O bucket está privado.
  - `grep` por `service_role`/`sb_secret` no repo devolve zero.
  - O `rls_smoke` passa.
  - Nenhum dado real no git (`git log -p | grep` por nomes de jogadores, que podem ter ficado no histórico).
- [x] **6.5 README.md** curto para o portefólio: o que é, screenshots, stack, decisões de segurança (RLS e FKs compostas), como correr.

**MVP em uso.** Depois, 3–4 semanas a usar sem mexer em código. Só então se decide o que vem a seguir.

---

## Depois do MVP (stand-by)

- **Objetivos coletivos:** tabela `team_objectives` + ligações a exercícios e treinos.
- **Quadro tático / bolas paradas:** campo em SVG, estado guardado em JSON (`jsonb`).
- **Conta só de leitura para o Sr. Fernando:** já suportada pela base de dados (papel `staff`). Basta criar a conta e uma linha no `team_members`.
