# IDENTIDADE VISUAL — Closr

## Stack Técnica
- Tailwind CSS para toda estilização (NUNCA criar arquivos .css separados)
- shadcn/ui como base de componentes, customizados via className
- Todos os valores visuais definidos como TOKENS SEMÂNTICOS no tailwind.config
- NUNCA usar valores hardcoded no código — sempre tokens semânticos
- NUNCA usar cores/radius/sombras padrão do Tailwind — apenas tokens deste documento
- A IA que implementa é RESPONSÁVEL por criar SVGs originais e composições visuais únicas baseadas nas descrições abaixo — NÃO use decoração genérica (blobs, dot grids, partículas) como substituto
- A paleta usa UMA cor accent forte + neutros. NÃO crie arco-íris de categorias. A identidade é uma cor só.

## Setup Necessário

### Libs adicionais
| Lib | Pra quê | Instalação |
|---|---|---|
| `framer-motion` | Animações de estado ao vivo (pulso do microfone, entrada de dicas de IA) | `npm i framer-motion` |

### Assets externos
Nenhum obrigatório. Todos os conceitos visuais são implementáveis em SVG/CSS puro.

---

## A Alma do App

Closr é o copiloto de guerra que vive na sua tela durante a batalha — discreto, rápido, cirúrgico. Não é um CRM, não é um dashboard. É aquele cara que sussurra a resposta certa no momento certo. A interface deve sentir como uma cockpit: informação densa porém legível, tudo no lugar, pronto pra ação. Energia de arena — calma antes do pitch, foco durante, clareza depois.

---

## Referências e Princípios

- **SalesEcho (hero page):** Tipografia oversize em bold extremo dominando o espaço. Gradiente sutil azul-lavanda como "atmosfera de preparação". Emojis como pontuação de personalidade — não decoração, mas parte do tom. CTAs em preto sólido com raio pill. → **Princípio:** Texto ousado + fundo limpo = confiança. A comunicação pode ter atitude sem virar design gráfico. → **Aplicação:** Títulos de tela com peso heavy, uso pontual de emoji como marcador de estado emocional.

- **SalesEcho (interface ao vivo — 3 painéis):** Layout cockpit em 3 colunas — transcrição à esquerda, assistente no centro, planner à direita. Bottom bar com ações contextuais (Answer / Probe / Handle / Close) como modo de jogo. → **Princípio:** Durante a call, o app vira HUD. Sidebar desaparece. A navegação some — o contexto assume. → **Aplicação:** Modo "Live Call" tem layout exclusivo, sem sidebar, com bottom bar de ações situacionais.

- **SalesEcho (formulário de contexto):** Fundo cinza-claro levíssimo com cards brancos flutuando. Placeholders extremamente descritivos e contextuais. Emojis nos títulos de seção sem parecer infantil. → **Princípio:** Formulários podem ter personalidade através do copy, não de cores. O branco é suficiente quando a hierarquia tipográfica está certa. → **Aplicação:** Telas de setup usam base branca arejada + copy com voz, sem ornamentação.

- **SalesEcho (dashboard):** Sidebar estreita com navegação plana. Saudação pessoal ("Hey friend 👋"). Banner de challenge em azul escuro como elemento focal único. Cards com badge em preto puro. → **Princípio:** Uma peça em alto contraste tem mais impacto que múltiplos elementos destacados. O resto respira. → **Aplicação:** Dashboard com "card hero" em fundo escuro contrastando com o resto limpo.

---

## Decisões de Identidade

### ESTRUTURA

#### Navegação
**O que:** Sidebar estreita (56px colapsada, 220px expandida) com ícones monocromáticos e labels curtas. No modo "Live Call", a sidebar desaparece completamente e o layout vira tela cheia em 3 colunas. Em mobile, bottom navigation com 4 itens.
**Por que:** O colapso total durante a call é intencional — quando você está em batalha, não precisa de menu.
**Como:** `w-sidebar-collapsed` (56px) / `w-sidebar-expanded` (220px) com transição suave. Modo Live usa `layout-cockpit` (3 colunas full-width, sem sidebar). Ícones em `text-icon-default` em repouso, `text-accent-primary` quando ativos.
**Nunca:** Sidebar larga com submenus aninhados. Ícones filled coloridos. Badges numéricos coloridos na nav.

#### Layout Principal (Dashboard)
**O que:** Layout de 1 coluna centralizada com max-width de 900px — não um grid de 3 cards lado a lado. Hierarquia vertical: hero card → feature cards em 2 colunas → feed de atividade.
**Por que:** Centralizar cria foco. Não é um painel corporativo, é uma tela de preparo pessoal.
**Como:** `max-w-dashboard` (900px) centralizado, `gap-section` entre blocos verticais.
**Nunca:** Grid de 4 colunas de stats no topo. Cards de métricas vazias logo de cara.

#### Modo Live Call — Cockpit
**O que:** Layout exclusivo de 3 painéis: Transcrição (left, 30%), Assistente IA (center, 40%), Contexto/Planner (right, 30%). Bottom bar com 4-5 ações situacionais em pill. Header reduzido a barra de status com timer e controles.
**Por que:** Quando a call começa, o app vira um instrumento. Tudo que não ajuda some.
**Como:** `layout-cockpit` com `grid-cols-[30%_40%_30%]`, altura `h-screen`. Bottom bar com `h-bottombar` (64px). Header com `h-header-live` (44px).
**Nunca:** Sidebar aberta durante call. Pop-ups de navegação durante sessão ativa.

#### Apresentação de Dados — Pós-Call
**O que:** Análise pós-call em página longa scrollável com seções narrativas — não dashboard de gráficos em grid. Métrica grande no topo (score da call), depois linha do tempo da conversa, depois insights.
**Por que:** A análise é uma narrativa, não um relatório. Você lê de cima pra baixo como uma história.
**Como:** Seções separadas por `pt-section`. Número grande em `text-metric-hero` + label abaixo. Timeline como linha vertical com nós.
**Nunca:** Dashboard de 6 gráficos em grid 3x2. Tabelas longas sem contexto.

---

### LINGUAGEM

#### Tipografia
**O que:** Uma fonte: **Inter** — usada com intenção radical de contraste de peso. Títulos em `font-black` (900). Subtítulos em `font-semibold` (600). Corpo em `font-regular` (400). Dados e métricas em `JetBrains Mono` para distinguir "interface" de "dado real".
**Por que:** SalesEcho usa esse contraste de peso — headings quase pesados demais — para criar atitude sem fontes exóticas. Mono nos números diz "isso é dado real".
**Como:** `font-display` = Inter Black para H1/H2. `font-body` = Inter Regular. `font-data` = JetBrains Mono para métricas, scores, timers, percentuais.
**Nunca:** Fonte serifada. Italic decorativo. Títulos em peso regular.

#### Cor Accent — UMA cor
**O que:** **Índigo saturado** — `#4F46E5`. Não violeta, não azul royal, não roxo. Índigo. Aparece no logo, botões primários, ícones ativos, badges, arcos de métrica, cursor do assistente, borda ativa de inputs.
**Por que:** Índigo tem seriedade de negócio sem ser o azul corporativo genérico. É a cor de "inteligência em ação". Contrasta bem em light e dark mode.
**Como:** `accent-primary` (#4F46E5) para tudo que precisa de destaque. Nada mais.
**Nunca:** Gradiente roxo-azul como accent. Verde pra sucesso como identidade. Laranja pra alertas como identidade. Qualquer segunda cor vibrante.

#### Geometria
**O que:** Dois raios convivem intencionalmente: `radius-card` (16px) para cards — arredondado mas não pill. `radius-button` (9999px) para botões de ação — pill completo. A mistura entre pill (ação precisa) e arredondado-moderado (container amigável) cria personalidade sem ser infantil.
**Por que:** SalesEcho faz isso — botão pill, cards arredondados. Diz "o app é amigável, mas as ações são precisas".
**Como:** 6 tokens de radius, usados consistentemente. Nunca misturar dentro do mesmo componente.
**Nunca:** Bordas retas em cards. Pill em cards de conteúdo.

#### Profundidade
**O que:** Sombras quase invisíveis. Cards usam `shadow-card` discreto. Em hover, `shadow-hover` usa a cor accent com opacidade baixíssima — glow sutil e temático em índigo.
**Por que:** Apps sérios usam sombras discretas. O glow de hover em índigo dá personalidade sem barulho.
**Como:** `shadow-card`, `shadow-hover` (com rgba do accent), `shadow-float` para bottom bar e modais.
**Nunca:** Sombras coloridas intensas. Drop shadows exagerados. Glassmorphism em elementos funcionais.

#### Iconografia
**O que:** Ícones Lucide em `stroke-width="1.5"` (padrão do Lucide é 2 — o 1.5 fica mais elegante). Tamanho 18px inline, 20px na navegação. Ícones de "modo" (ao vivo, simulação, análise) recebem background squircle em `accent-subtle`.
**Por que:** Stroke fino eleva o visual. Squircle em ícones de estado cria distinção sem poluir.
**Como:** Todos os ícones via Lucide com stroke ajustado. Ícones de modo com `p-2 bg-accent-subtle rounded-icon`.
**Nunca:** Ícones filled coloridos. Emojis como ícones de navegação (só como pontuação de copy).

#### Copy como Identidade
**O que:** O app fala como coach, não como sistema. "Pronto pra batalha?" em vez de "Iniciar sessão". "Sua call de hoje" em vez de "Reunião agendada". Estados vazios com atitude.
**Por que:** SalesEcho faz isso — "Hey friend 👋", "Let's crush your goals" — cria proximidade com o profissional de vendas.
**Como:** Guia de voz definido. Revisão de strings antes de ship.
**Nunca:** "Nenhum dado encontrado". "Erro ao carregar". Linguagem de sistema.

---

### RIQUEZA VISUAL

#### Textura Ambiente
**O que:** Um padrão sutil de forma de onda de áudio — linhas horizontais paralelas com espessuras variadas (1px, 2px, 1px, 1.5px em ciclo), como uma waveform de áudio congelada cobrindo o fundo de toda a interface.
**Temática:** Closr vive no universo de chamadas e voz. A waveform é a metáfora mais honesta do produto — "aqui a conversa acontece". Mais conceitual que um grid ou dots genéricos.
**Tratamento:** Monocromático em `text-primary` com `opacity-[0.03]`. Posição fixa no fundo da viewport. Não se move. Implementável com SVG `<pattern>` repetido.

---

#### Conceitos Visuais por Componente

##### Card Hero — Desafio da Semana
**Representa:** A motivação de hoje. A arena. O contexto que dá sentido ao treino e à call.
**Metáfora visual:** Um "palco" de alto contraste — fundo quase-preto com elementos que sugerem presença e cena, não métricas.
**Cena detalhada:** Card de fundo `surface-hero` (#0F0F14) ocupando largura total até max-w-dashboard. No canto superior direito, dois círculos sobrepostos de 44px e 36px (avatares placeholder — os dois lados da call). À esquerda, badge pill minúsculo em `accent-primary` com texto "DESAFIO" em caps mono. Abaixo, título em Inter Black branco, 2 linhas, tamanho grande. Botão CTA pill branco com texto preto no canto inferior direito. O card hero é o único elemento dark em interface light — contraste máximo intencional.
**Viabilidade:** CÓDIGO PURO

---

##### Painel de Transcrição ao Vivo
**Representa:** A conversa acontecendo — você ouvindo e sendo ouvido ao mesmo tempo.
**Metáfora visual:** Duas colunas de bolhas de fala se alternando — prospect à esquerda (cinza), usuário à direita (índigo translúcido). No estado idle, microfone com arcos pulsantes de escuta ativa.
**Cena detalhada:** Área scrollável com bolhas de `radius-bubble` (18px). Bolhas do prospect: `bg-surface-elevated`, texto `text-secondary`. Bolhas do usuário: `bg-accent-subtle`, borda direita de 2px em `accent-primary`. Timestamps em mono microminúsculos entre bolhas. No estado inicial/vazio: SVG centralizado de microfone (retângulo arredondado 10x16px + base semicircular) com 3 arcos concêntricos ao redor (semicírculos com raios 20px, 28px, 36px, abertura para cima). Os arcos pulsam em loop defasado: arco 1 em 0s, arco 2 em 0.3s, arco 3 em 0.6s. Scale 1.0→1.15→1.0 em 1.2s cada. Cor `accent-primary` com opacidades 40%, 25%, 15% respectivamente.
**Viabilidade:** CÓDIGO PURO

---

##### Card de Dica ao Vivo (Assistente IA)
**Representa:** O copiloto sussurrando a jogada certa — insight cirúrgico no momento exato.
**Metáfora visual:** Uma "ficha de jogada" que aparece de baixo — borda lateral colorida indica o tipo de dica, entrada animada com slide-up.
**Cena detalhada:** Card com borda esquerda de 3px sólida: `accent-primary` para quebra de objeção, `status-warning` para alerta de timing, `status-success` para momento de fechamento. Fundo `surface-card`. No topo interno do card, label pill microminúscula em caps mono com texto contextual ("OBJEÇÃO DETECTADA" / "FECHE AGORA" / "APROFUNDE"). Abaixo, texto da dica em `font-body` normal. Animação de entrada: `translateY(16px) opacity(0)` → `translateY(0) opacity(1)` em 220ms ease-out. Estado idle do painel central: ícone de estrelas/faíscas em `accent-primary` com opacidade 30%, centralizado, texto "Ouvindo a conversa..." em `text-muted`.
**Viabilidade:** CÓDIGO PURO

---

##### Card de Métrica de Performance (Pós-Call)
**Representa:** O resultado da batalha — onde foi bem, onde perdeu território, o que evoluiu.
**Metáfora visual:** Um marcador de jogo — não gráfico de pizza. Número grande central com arco SVG ao redor (velocímetro parcial) mostrando quanto do potencial foi atingido.
**Cena detalhada:** SVG de 120x120px centralizado no card. Dois arcos via `<circle strokeDasharray>`: o de fundo em `border-subtle` (240° de abertura), o de progresso em `accent-primary` com `strokeLinecap="round"`, preenchendo proporcionalmente ao score. Ambos com `strokeWidth` de 8px. No centro do SVG, o número em `font-data` tamanho 32px, peso bold. Abaixo do número, label "Score da Call" em `text-muted` 11px. Abaixo do SVG inteiro, três mini-métricas em linha horizontal: Duração / Objeções Superadas / Rapport — valores em mono, labels em muted, separados por `border-subtle` vertical de 1px.
**Viabilidade:** CÓDIGO PURO

---

##### Card de Simulação (Tela de Treinamento)
**Representa:** Entrar num cenário controlado — treino, não batalha. A segurança de poder errar.
**Metáfora visual:** Dois lados de uma mesa de negociação representados geometricamente. Mesa tracejada, prospect à esquerda, você à direita esperando.
**Cena detalhada:** SVG embutido no canto superior direito do card, opacidade 12%, cor `text-muted`. Dois retângulos arredondados (28x40px, radius 6px) frente a frente, separados por 24px de espaço. Entre eles, linha tracejada vertical de 40px com `stroke-dasharray="4 3"`. No espaço entre os retângulos, pequeno círculo de 8px com dois arcos indicando troca (como setas circulares simplificadas, dois semicírculos opostos). No retângulo esquerdo (prospect IA): três linhas horizontais simulando fala (14px, 10px, 12px). No retângulo direito (você): vazio — esperando. Badge "SIMULAÇÃO" em pill com `bg-surface-elevated` e texto `text-secondary` no canto superior esquerdo do card.
**Viabilidade:** CÓDIGO PURO

---

##### Empty State — Nenhuma Call Registrada
**Representa:** O potencial ainda não ativado — ponto de partida, não erro.
**Metáfora visual:** Campo de batalha vazio mas preparado — horizonte com um ponto de luz nascendo. Atitude, não tristeza.
**Cena detalhada:** SVG de largura total, altura 100px. Linha horizontal suave em `border-subtle` posicionada a 70% da altura do SVG. Exatamente sobre a linha, um círculo de 18px em `accent-primary` com opacidade 25%, centrado horizontalmente (metade acima, metade abaixo da linha — sol nascendo). Deste círculo irradiam 6 linhas finas de 10px de comprimento, distribuídas em semicírculo para cima (0°, 30°, 60°, 120°, 150°, 180°), em `accent-primary` opacidade 35%. Abaixo do SVG, headline "Sua primeira call está esperando." em `font-display` weight semibold. Abaixo, CTA primário pill em `accent-primary`.
**Viabilidade:** CÓDIGO PURO

---

## Tokens de Design

### Cores — Fundos (Light Mode)
| Token | Valor | Uso |
|---|---|---|
| `surface-page` | `#F7F7F9` | Fundo principal do app |
| `surface-card` | `#FFFFFF` | Cards, painéis, modais |
| `surface-elevated` | `#F0F0F5` | Inputs, hover states, badges neutros |
| `surface-hero` | `#0F0F14` | Card hero do dashboard, header cockpit |

### Cores — Fundos (Dark Mode)
| Token | Valor | Uso |
|---|---|---|
| `surface-page` | `#0D0D12` | Fundo principal |
| `surface-card` | `#17171F` | Cards |
| `surface-elevated` | `#1E1E28` | Inputs, elementos elevados |
| `surface-hero` | `#08080D` | Card hero ainda mais contrastado |

### Cores — Texto
| Token | Valor | Uso |
|---|---|---|
| `text-primary` | `#0D0D12` (light) / `#F0F0F5` (dark) | Títulos, labels |
| `text-secondary` | `#4A4A5A` (light) / `#9090A8` (dark) | Texto de apoio |
| `text-muted` | `#9090A8` (light) / `#5A5A70` (dark) | Hints, placeholders, timestamps |

### Cores — Accent (UMA COR)
| Token | Valor | Uso |
|---|---|---|
| `accent-primary` | `#4F46E5` | A COR da marca — botões, links, ícones ativos, badges, arcos, bordas de dica |
| `accent-hover` | `#4338CA` | Hover sobre accent-primary |
| `accent-subtle` | `rgba(79,70,229,0.07)` | Fundos translúcidos — bolhas de fala, badge hover, tints |

### Cores — Status (APENAS feedback funcional)
| Token | Valor | Uso |
|---|---|---|
| `status-success` | `#10B981` | Conversão confirmada, meta batida — APENAS feedback positivo |
| `status-error` | `#EF4444` | Call perdida, erro — APENAS feedback negativo |
| `status-warning` | `#F59E0B` | Atenção em objeção — APENAS alerta funcional |

### Bordas
| Token | Valor | Uso |
|---|---|---|
| `border-default` | `1px solid #E4E4EC` (light) / `1px solid #22222E` (dark) | Contornos de card, inputs |
| `border-subtle` | `1px solid #EDEDF5` (light) / `1px solid #1A1A24` (dark) | Separadores internos |

### Geometria
| Token | Valor | Uso |
|---|---|---|
| `radius-card` | `16px` | Cards, painéis, modais |
| `radius-button` | `9999px` | Botões de ação (pill) |
| `radius-input` | `10px` | Inputs, selects, textareas |
| `radius-badge` | `6px` | Badges de categoria e status |
| `radius-bubble` | `18px` | Bolhas de transcrição ao vivo |
| `radius-icon` | `10px` | Background squircle de ícones de modo |

### Sombras
| Token | Valor | Uso |
|---|---|---|
| `shadow-card` | `0 2px 12px rgba(0,0,0,0.06)` | Cards em repouso |
| `shadow-hover` | `0 4px 20px rgba(79,70,229,0.12)` | Hover em cards interativos |
| `shadow-float` | `0 -4px 24px rgba(0,0,0,0.08)` | Bottom bar do cockpit, modais flutuantes |

### Tipografia
| Token | Valor | Uso |
|---|---|---|
| `font-display` | `Inter, weight 900` | Títulos de tela, headline do hero |
| `font-heading` | `Inter, weight 600` | Subtítulos de seção |
| `font-body` | `Inter, weight 400` | Texto corrido, labels de formulário |
| `font-data` | `JetBrains Mono, weight 500` | Métricas, scores, timer, percentuais |

---

## Componentes Shadcn — Overrides

| Componente | Override (usando tokens) |
|---|---|
| `<Card>` | `bg-surface-card border-border-default shadow-card rounded-card` |
| `<Button variant="default">` | `bg-accent-primary hover:bg-accent-hover text-white rounded-button font-body font-semibold` |
| `<Button variant="outline">` | `border-border-default text-text-primary hover:bg-surface-elevated rounded-button` |
| `<Badge>` | `bg-surface-elevated text-text-secondary rounded-badge font-body text-[11px] uppercase tracking-wide` |
| `<Badge variant="accent">` | `bg-accent-subtle text-accent-primary rounded-badge` |
| `<Input>` | `bg-surface-card border-border-default rounded-input text-text-primary placeholder:text-text-muted focus:border-accent-primary` |
| `<Avatar>` | `rounded-full bg-surface-elevated text-text-secondary font-heading` |

---

## Regra de Ouro

Ao criar qualquer tela ou componente:
1. Siga TODAS as decisões de identidade (estrutura + linguagem + riqueza visual)
2. Use shadcn/ui como base, customizado via className
3. APENAS tokens semânticos — nunca valores crus
4. UMA cor accent para tudo — índigo `#4F46E5`. Nenhuma outra cor vibrante
5. Componentes importantes DEVEM ter CONCEITO VISUAL — composição SVG original que conta a história do componente
6. NÃO substitua conceito por decoração genérica — blobs e dot grids não existem no Closr
7. O copy faz parte da identidade — o app fala como coach, nunca como sistema
8. **Closr é o copiloto que sussurra a jogada certa no momento exato — a interface é silenciosa, focada, e impossível de ignorar quando importa.**

## Teste Final
Coloque a interface ao lado de um dashboard shadcn padrão. A diferença deve ser óbvia em TRÊS níveis:
- **ESTRUTURA:** Sidebar estreita colapsável, layout cockpit sem sidebar durante call, hero card em dark sobre fundo light, conteúdo centralizado em max-width
- **LINGUAGEM:** Inter black nos títulos, JetBrains Mono nas métricas, botões pill em índigo puro, mistura de radius intencionais, copy com voz de coach
- **RIQUEZA:** Microfone com arcos pulsantes na transcrição, velocímetro SVG nas métricas, mesa tracejada nos cards de simulação, sol no horizonte nos empty states, card hero invertido — cada um conta uma história única

Se os cards tiverem blobs mas NÃO tiverem esses conceitos: **INCOMPLETO.**
Se a interface usar verde, laranja e roxo junto ao índigo: **ERRADO.**
