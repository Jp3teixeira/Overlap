# Overlap — PRD

> Versão MVP · atualizado a 2026-12-16 · dono: João Teixeira
>
> **2026-12-16:** o foco passa a ser só a **biblioteca de exercícios** e o **planeamento de treinos**, para virar produto para treinadores de futebol de formação. Saíram o plantel, as observações, os jogos, o jogo ao vivo e as estatísticas (migração 0005). Plano B (fases 1–3) implementado: ver ROADMAP.
>
> **Onde está o valor (decisão do João):** não no treino ao vivo (ninguém olha para o telemóvel no campo), mas **antes e depois**: (1) dois treinadores alinhados sobre o mesmo plano (partilha, "mexido por…"); (2) quem trabalha sozinho ganha um mapa mental do treino (partes, tempos) e o histórico do que já repetiu. Os exercícios têm de ter detalhe suficiente para outro treinador os dar. Prático e útil, não uma corrida contra o relógio.

## O que é

App web para treinadores de futebol de formação (começou na equipa técnica do Candal Sub-11). Junta num só sítio os exercícios da equipa técnica e o planeamento dos treinos.

**Proposta de valor:** um treino bem pensado (por partes, com tempos e exercícios que qualquer treinador percebe), partilhado com quem treina contigo, e um histórico do que já fizeste.

**Concorrente real:** WhatsApp entre treinadores + notas do telemóvel. Se uma ação demorar mais do que isso, perde.

## Utilizadores

| Quem           | Papel na app         | Notas                               |
| -------------- | -------------------- | ----------------------------------- |
| João Teixeira  | `owner`              | Treinador-adjunto, desenvolve a app |
| Tiago Bandeira | `coach`              | Treinador principal                 |
| Sr. Fernando   | `staff` (só leitura) | Futuro, fora do MVP                 |

Sem contas de pais nem jogadores, e sem dados de jogadores. As contas são criadas à mão no Supabase (não há registo na app).

## Princípios (valem para cada ecrã)

1. **Telemóvel primeiro.** Tudo pensado para uma mão, no campo. O computador é secundário.
2. **Prático e útil antes de rápido.** Um exercício tem de se perceber sem o autor; um treino tem de se ler como um mapa.
3. **Quase tudo opcional.** Obrigatório só o mínimo para o registo fazer sentido.
4. **Dados mínimos.** Ver "Dados e privacidade".
5. **A segurança vive na base de dados (RLS),** nunca só na interface.

## MVP

### Must have

**Login**

- Email + password, sessão persistente (entrar uma vez no telemóvel e ficar).
- Sem registo, sem recuperação de password na app (resolve-se no dashboard do Supabase).

**Biblioteca de exercícios**

- Obrigatório: nome + pelo menos 1 etiqueta. Tudo o resto em "Mais detalhes".
- Etiquetas (várias por exercício, lista fixa): aquecimento, guarda-redes, passe e receção, condução, finalização, 1x1, superioridade/inferioridade, posse, transições, organização defensiva, organização ofensiva, bolas paradas, jogos reduzidos.
- Pesquisa por texto + filtro por etiquetas.
- 1 imagem (foto de um esquema desenhado à mão).
- Vista de leitura para o campo. Duplicar (para variantes). Arquivar.
- _Aceitação:_ encontrar um exercício em < 10 s no telemóvel.

**Treinos**

- Criar sessão: data, hora, duração alvo, objetivo.
- Itens ordenados: da biblioteca ou item livre ("Jogo final"), cada um com duração.
- Reordenar, total automático vs. alvo, barra de tempo.
- Material do treino juntado a partir dos exercícios.
- Duplicar treino.
- Fecho: marcar como realizado + nota pós-treino.
- _Aceitação:_ planear um treino de 5 exercícios em < 3 min.

**Início**

- Próximo treino e 2 atalhos (Treino, Exercícios). Nada mais.

### Should have

- App instalável no ecrã principal (PWA básica, sem offline).

### Could have

- Exportar dados (CSV).
- Modo escuro (os tokens já estão preparados).

### Won't have (por agora)

- Objetivos coletivos e individuais → stand-by, primeiro candidato depois do MVP.
- Quadro tático / bolas paradas visuais → stand-by.
- Contas de pais/jogadores, notificações, IA, modo offline, várias equipas na interface.

## Fluxos principais

1. **Preparar treino:** Treinos → Novo (ou Duplicar o último) → Adicionar exercícios → acertar minutos → Guardar.
2. **No campo:** Treinos → treino de hoje → tocar num exercício → vista de leitura.
3. **Depois do treino:** treino de hoje → Marcar como realizado → nota pós-treino.

## Dados e privacidade

A app não guarda dados de jogadores (saíram a 2026-12-16). Guarda exercícios, imagens de exercícios e treinos de cada equipa.

Regras:

- Imagens num bucket **privado**, servidas por URLs assinados de curta duração. Nunca URLs públicos.
- Cada equipa só vê os seus dados (RLS, testado). Se a app for usada por outras equipas, o isolamento já existe.
- Nunca dados reais de pessoas em código, seeds, testes ou commits.
- Backup semanal cifrado (o plano grátis do Supabase não tem backups).

## Critérios de sucesso (4 semanas depois do MVP em uso)

- Pelo menos 2 dos 3 treinos semanais planeados na app.
- O Tiago abre a app sem ninguém lhe pedir.
- Encontrar um exercício em < 10 s, medido no campo.

## Registo de decisões

| Data       | Decisão                                                                          | Porquê                                                                                                  |
| ---------- | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| 2026-11-04 | Nome: **Overlap**                                                                | Movimento do jogo, curto, não grita "Candal"                                                            |
| 2026-11-04 | Stack: Next.js + Supabase + Vercel                                               | Já conhecida, a melhor para AI coding, grátis                                                           |
| 2026-11-04 | Etiquetas múltiplas de lista fixa (enum) em vez de categoria única               | Um exercício cruza categorias                                                                           |
| 2026-11-04 | Fotos de jogadores: sim, bucket privado + URL assinado                           | Pedido do João; autorização do clube a confirmar                                                        |
| 2026-11-04 | Marcadores/assistências fora                                                     | O ZeroZero já guarda                                                                                    |
| 2026-11-06 | Marcadores, assistências e estatísticas dentro                                   | Pedido do João: registar ao vivo (não se lembra depois) e somar na época; ZeroZero fica como referência |
| 2026-11-04 | Objetivos e quadro tático em stand-by                                            | Não atrasar o MVP                                                                                       |
| 2026-11-04 | Bolas paradas = só a etiqueta na biblioteca                                      | Custo zero                                                                                              |
| 2026-11-04 | Só online (sem modo offline)                                                     | Ambos têm dados móveis                                                                                  |
| 2026-11-04 | Visual claro, azul-escuro + branco, marca discreta                               | Pedido do João                                                                                          |
| 2026-11-04 | Ordem: plantel → jogos → exercícios → treinos                                    | Dados que se perdem primeiro (jornadas, observações)                                                    |
| 2026-11-04 | Contas criadas à mão, sem registo/recuperação na app                             | 2 utilizadores, menos ecrãs                                                                             |
| 2026-12-16 | Foco só em exercícios + treinos; saem plantel, observações, jogos e estatísticas | Virar produto para outros treinadores; dados de menores são um passivo                                  |
