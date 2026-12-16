# Overlap — Design

## Direção

**Uma ficha de treinador, não um dashboard.** Ferramenta de trabalho calma para treinadores de futebol de formação (de qualquer clube): fundo claro, teal profundo na estrutura (navegação, botões, links) e informação densa, como uma folha de treino bem arrumada. Não tem a cor nem o emblema de nenhum clube.

Sóbrio, legível ao sol, rápido de usar com uma mão. Acessível para todos: contraste AA, alvos de 44 px, nada que dependa só da cor.

**Dois elementos memoráveis, e só estes:** a barra de tempo do treino (um segmento por exercício, proporcional aos minutos) e o campo desenhado de cada exercício. Tudo o resto fica quieto.

## Cor

Modo claro por defeito e modo escuro (verde-azulado muito escuro, sem preto puro). A preferência é Automático, Claro ou Escuro (`src/lib/theme.ts`). Os tokens estão em `src/app/globals.css` e são a fonte da verdade; componentes novos usam sempre tokens, nunca cores fixas (exceção: o desenho do campo, que é uma ilustração).

| Token              | Claro     | Escuro    | Uso                                                             |
| ------------------ | --------- | --------- | --------------------------------------------------------------- |
| `foreground`       | `#10201F` | `#E2ECEB` | Texto principal                                                 |
| `primary`          | `#0D5C63` | `#5CC3C6` | Botões primários, item ativo, links                             |
| `primary-strong`   | `#08464C` | `#82D4D6` | Estado pressionado do primário                                  |
| `background`       | `#F4F6F6` | `#0C1516` | Fundo da página                                                 |
| `card`             | `#FFFFFF` | `#132021` | Superfícies: listas, folhas, inputs                             |
| `border`           | `#D8E0DF` | `#243839` | Bordas e divisórias                                             |
| `input`            | `#8C9C9A` | `#5D7472` | Contorno de campos (3:1 com o fundo)                            |
| `muted-foreground` | `#53625F` | `#96AAA8` | Texto secundário (AA)                                           |
| `marker`           | `#E9A529` | `#F0B440` | **Só** o marcador "a seguir" e a seleção no editor. Nunca texto |
| `warning`          | `#8A5300` | `#F0B440` | Texto de aviso suave ("Passa 5 min")                            |
| `success`          | `#157347` | `#4CC38A` | Confirmações ("Adicionado", treino realizado)                   |
| `destructive`      | `#B42318` | `#F07067` | Tirar, apagar, erros                                            |
| `scrim`            | `#071F22` | `#000000` | Fundo atrás dos pop-ups (50%)                                   |

**Tons da barra de tempo:** pela ordem do treino, a ciclar `time-1` → `time-4` (teal escuro → claro; invertido no escuro), com 2 px de intervalo.

**Passar o alvo não é um erro:** usa `warning`, não `destructive`.

## Tipografia

Uma só família: **Archivo** variável (peso e largura), servida pelo próprio site (`src/fonts`, `next/font/local`).

| Uso                    | Tamanho / altura de linha | Peso    | Largura               |
| ---------------------- | ------------------------- | ------- | --------------------- |
| Título de página       | 26 / 30                   | 650     | 88% (semi-condensada) |
| Título de secção       | 20 / 26                   | 600     | 88%                   |
| Texto, linhas de lista | 15–16 / 22                | 400–500 | 100%                  |
| Metadados              | 13 / 18                   | 450     | 100%                  |
| Inputs                 | **16 px no mínimo**       | 400     | 100%                  |

O mínimo de 16 px nos inputs evita que o iOS faça zoom ao focar.

A largura semi-condensada nos títulos dá um ar de desporto sem cair no cartaz. Os números (resultados, minutos, camisolas) usam sempre `tabular-nums`, e o resultado escreve-se `3–1` com travessão.

**Não fazer:** rótulos em maiúsculas espaçadas; destacar uma palavra do título com outra cor ou itálico; eyebrow labels por cima dos títulos.

## Forma e espaço

- **Grelha:** base de 4 px. Margem lateral de 16 px no mobile. 24 px entre secções.
- **Raios:** 12 px em controlos, listas e cartões; 18 px nos pop-ups.
- **Bordas:** 1 px em `line`.
- **Sombras:** só em sheets, menus e toasts. Listas e páginas não têm sombra.
- **Listas agrupadas:** linhas dentro de um único contentor com borda e divisórias (treinos, plano do treino). **Exceção:** a biblioteca de exercícios usa uma grelha de cartões, porque o que distingue um exercício é o desenho do campo e ele tem de se ler.
- **Ícones:** Lucide, 20 px, traço 1.75. Nunca emojis como ícones.
- **Navegação:** Início `House`, Exercícios `TrafficCone`, Treinos `Timer`. O separador ativo leva uma pílula `secondary` atrás do ícone.
- **Símbolo overlap:** `OverlapMark` (dois círculos que se cruzam). Só na barra lateral, no título do Início, nos estados vazios e na página partilhada.
- **Alvos de toque:** pelo menos 44 × 44 px. Um controlo visualmente mais pequeno (chip, botão `sm`, segmento) leva a utilidade `hit-44`, que alarga a área de toque sem mudar o desenho. A ação principal fica ao alcance do polegar (em baixo).
- **Movimento:** só em resposta a ações (abrir um sheet, confirmar). Sem animações de entrada.

## Navegação e páginas

**Mobile (< 1024 px):** barra inferior fixa com 3 separadores: Início, Exercícios, Treinos. O separador ativo fica em `navy`, os outros em `muted`. Respeita a safe area do iOS.

**Desktop (≥ 1024 px):** barra lateral de 240 px em `navy-deep`. O conteúdo tem no máximo 720 px nas listas e 960 px nas vistas de detalhe.

**Formulários curtos** (treino, item do treino, partilhar, nota): num `ResponsiveSheet` (pop-up centrado, por causa do teclado do iPhone). **O exercício é a exceção:** cria-se e edita-se numa página própria (`/exercicios/novo`, `/exercicios/[id]/editar`) com secções e a barra Guardar fixa em baixo, porque tem de ter detalhe suficiente para outro treinador o perceber. O campo desenha-se num editor em ecrã inteiro.

```
/login
/                         Início
/exercicios               pesquisa + jogadores + ordem + etiquetas (cartões)
/exercicios/novo          formulário completo
/exercicios/[id]          ficha: campo, números, textos, histórico
/exercicios/[id]/editar   formulário completo
/treinos                  Próximos | Histórico (com os exercícios de cada treino)
/treinos/[id]             plano por partes + barra de tempo + nota depois do treino
/p/[token]                treino partilhado, só de leitura, sem conta
```

### Início

```
┌───────────────────────────────┐
│ Overlap                   (J) │  ← menu da conta: terminar sessão
│                               │
│ Próximo treino                │
│ ▌Qua 5 nov, 19:15   45/60 min │  ← ▌ = marcador gold
│ ████▌██████▌█████▌███         │  ← barra de tempo
│                               │
│ [   Treino   ][ Exercícios  ] │  ← 2 atalhos
├───────────────────────────────┤
│  Início   Exercícios  Treinos │
└───────────────────────────────┘
```

### Treino

```
┌───────────────────────────────┐
│ ‹ Treinos  Partilhar   Editar │
│ Sexta, 18 dez                 │
│ 19:15 (Planeado)              │
│ Mexido por Tiago, há 2 h      │  ← alinhamento entre treinadores
│ Objetivo: sair a jogar        │
│ ████▌██████▌█████▌███  55/60  │
│                               │
│ Parte inicial          20 min │
│ 1 [campo] Rondo 4x2       10′›│  ← tocar abre a folha do item
│ Parte fundamental      25 min │
│ 2 [campo] Posse 4v4+2     25′›│
│   Só 2 toques…                │  ← nota do item
│ Parte final                   │
│ + Juntar à parte final        │
│                               │
│ Material: 8 cones, coletes    │
└───────────────────────────────┘
```

Não há modo "no campo": o treinador não olha para o telemóvel durante o treino. O valor está antes (planear, partilhar com o outro treinador) e depois (histórico do que já se fez). Depois do dia, o treino conta como feito sozinho; a nota é opcional.

## Componentes da app

Ficam em `src/components` e são feitos por cima do shadcn/ui.

| Componente                | O que faz                                                               |
| ------------------------- | ----------------------------------------------------------------------- |
| `AppShell`                | Barra inferior (mobile) ou lateral (desktop), cabeçalho de página       |
| `PageHeader`              | Título, botão de voltar, ação à direita                                 |
| `GroupedList` / `ListRow` | Linhas agrupadas: título, metadados, chevron, slot à direita            |
| `ResponsiveSheet`         | Pop-up centrado para formulários curtos                                 |
| `Chip` / `ChipGroup`      | Etiquetas (seleção múltipla)                                            |
| `Segmented`               | Escolha curta: Próximos/Histórico, parte do treino, ordem da biblioteca |
| `MinutesStepper`          | Minutos com −5 / +5                                                     |
| `TimeBar`                 | Barra de tempo do treino (o elemento memorável)                         |
| `EmptyState`              | Uma frase sobre o que fazer + um botão                                  |

## Texto da interface

- PT-PT, frases curtas, maiúscula só no início.
- Botões dizem o que acontece: "Guardar", "Adicionar exercício", "Copiar texto". O toast repete o verbo: "Exercício guardado".
- Os estados vazios dizem o que fazer, por exemplo: "Ainda não há treinos planeados. Planeia o próximo em Treinos."
- Os erros dizem o que correu mal e como resolver, sem pedir desculpa.

## Proibido (os sinais de "feito por IA")

Gradientes, brilhos, glassmorphism, sombras em tudo, grelhas de cartões sem conteúdo próprio (a biblioteca é a exceção: cada cartão é um desenho diferente), cartões de estatísticas com números gigantes, emojis como ícones, ilustrações, animações de entrada, maiúsculas espaçadas, `→` no fim dos botões, fundo creme, e o emblema do clube repetido.
