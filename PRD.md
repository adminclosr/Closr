# PRD - CLOSR

## 1. VISÃO DO PRODUTO

CLOSR é uma plataforma de assistência comercial com inteligência artificial projetada para times de vendas. Durante as reuniões de fechamento, o closer conta com um assistente ao vivo que escuta a call em tempo real e sugere falas, abordagens e quebras de objeção baseadas em métodos consolidados (SPIN Selling, BANT, Challenger Sale).

Além do assistente ao vivo, a plataforma oferece módulo de treinamento com IA (simulação de cliente), dashboard de métricas para gestores e integração com o Google Agenda — tornando o CLOSR a ferramenta central da rotina de qualquer time comercial.

---

## 2. OBJETIVOS DE NEGÓCIO

- **Adoção de mercado:** Tornar-se a plataforma de referência para times comerciais estruturados, utilizada diariamente em todas as etapas da rotina de vendas.
- **Geração de receita:** Atingir R$10.000 de MRR e escalar para 1.000 usuários ativos.
- **Posicionamento:** Ser reconhecida como a ferramenta que o closer sente necessidade de usar — não apenas querer.

---

## 3. PERSONAS

### João Pedro — Closer de Vendas em Agência de Marketing
- Estudioso, gosta de aprimorar script, pitch e técnicas de vendas
- Tem dificuldades em perceber o tom de voz e construir rapport com o cliente
- Perde clientes por não saber contornar objeções na hora certa
- **Precisa:** Assistente ao vivo que indique o que falar em cada etapa da call + ambiente seguro para treinar

### Luciano — Gestor Comercial (lidera a equipe do João Pedro)
- Bom vendedor, domina quebra de objeções e conhece o produto
- Não possui visibilidade clara sobre o desempenho individual da equipe
- Perde tempo em feedbacks sem dados concretos
- **Precisa:** Dashboard com métricas por closer, insights de IA sobre pontos de melhoria individuais

---

## 4. FUNCIONALIDADES CORE

### 4.1 Autenticação e Multi-Tenancy (Clerk)
- Login com OAuth (Google) e email/senha
- Clerk Organizations para multi-tenancy (gestor cria organização e convida closers)
- Roles: `admin` (gestor) e `member` (closer)
- Middleware de proteção de rotas por role
- Redirecionamento pós-login baseado em role e status de onboarding

### 4.2 Perfil do Vendedor (Onboarding)
**Descrição:** Ao criar a conta, o closer configura seu perfil de vendas em um formulário multi-step obrigatório. Essas informações personalizam as sugestões da IA.

**Campos:**
- Tom de voz: Formal / Consultivo / Descontraído
- Velocidade de fala: Lenta / Moderada / Acelerada
- Produto/serviço vendido (descrição livre)
- Upload de material de vendas (PDF/DOCX — salvo no Supabase Storage, analisado pela IA pré-reunião)
- Metodologia preferida: SPIN / BANT / Sandler / Challenger
- Objeções mais comuns do nicho

### 4.3 Assistente de IA ao Vivo (Feature Principal)
**Descrição:** Durante a call, o assistente captura áudio via compartilhamento de tela (voz do cliente) e microfone (voz do closer), faz transcrição em tempo real com diarização e gera sugestões de fala imediatas.

**Requisitos Críticos:**
- Latência ≤ 1.5s entre áudio e sugestão exibida
- Diarização precisa (cliente vs. vendedor)
- Sugestões baseadas em SPIN, BANT, Challenger, quebras de objeção
- IA considera o perfil do closer e materiais enviados no onboarding
- Interface lateral não invasiva para uso em tela dividida

**Fluxo:**
1. Closer acessa o painel e vê reuniões do dia (Google Agenda)
2. Clica em "Iniciar Assistente"
3. Sistema solicita permissão de microfone e compartilhamento de tela
4. Painel lateral exibe em tempo real:
   - Transcrição ao vivo separada por falante
   - Etapa atual da call identificada pela IA
   - Sugestão de fala destacada
   - Objeção detectada + técnica sugerida
5. Ao encerrar, resumo automático é salvo com métricas da call

**Dados salvos por reunião:** duração, etapas percorridas, objeções detectadas, taxa de fala (% cliente vs. closer), score da call, resumo executivo gerado por IA.

### 4.4 Módulo de Treinamento com IA
**Descrição:** Simulação onde a IA age como um cliente real (apresenta objeções, pede desconto, demonstra hesitação).

**Modos de Treino:**
- **Simulação Livre:** Closer conduz a reunião completa
- **Treino de Objeção:** IA lança objeções específicas (preço, tempo, concorrência)
- **Ensaio de Script:** Closer testa um script e recebe feedback de naturalidade
- **Pitch de Vendas:** Closer apresenta o produto e recebe avaliação da IA

**Feedback:** Pontos fortes, momentos de perda do cliente, sugestões com falas alternativas, score por categoria (rapport, pitch, fechamento, objeções).

### 4.5 Dashboard de Métricas

**Closer (visão individual):**
- Histórico de calls com score e evolução gráfica
- Objeções mais enfrentadas
- Etapa onde mais perde clientes
- Sessões de treino realizadas

**Gestor (visão do time):**
- Ranking de performance da equipe
- Taxa de conversão por closer
- Score comparativo entre membros
- Insights de IA sobre padrões de falha do time
- Objeções mais frequentes consolidadas

### 4.6 Integração com Google Agenda
- Importação automática de reuniões com link Google Meet
- Marcação de reuniões como "Call de Vendas"
- Preenchimento de dados pré-call (prospect, empresa, produto, contexto)
- Botão "Iniciar Assistente" diretamente da reunião listada
- Vinculação automática do resumo da call à reunião após o encerramento

---

## 5. REQUISITOS NÃO-FUNCIONAIS

- **Performance:** Latência de transcrição ≤ 1.5s; sugestões ≤ 2s após transcrição; Lighthouse Score > 90
- **Segurança:** RLS no Supabase em todas as tabelas; dados de áudio não persistidos após processamento; HTTPS/WSS obrigatório
- **Escalabilidade:** Arquitetura para 10.000 usuários com isolamento por organização (multi-tenant)
- **Responsividade:** Apenas desktop — Chrome, Edge, Firefox, Safari (versões recentes). Interface otimizada para tela dividida.
- **Disponibilidade:** Uptime mínimo de 99.5%

---

## 6. FORA DO ESCOPO — V1

❌ Aplicativo mobile  
❌ Gravação/armazenamento de áudio das calls  
❌ Transcrição retroativa de calls gravadas  
❌ Treinamento com voz de pessoas reais (ex: "voz do Joel Jota") — V2  
❌ Integração com CRMs (Pipedrive, HubSpot) — V2  
❌ Relatórios exportáveis em PDF — V2  
❌ Suporte nativo a Zoom e Teams — V2  

---

## 7. ONBOARDING

**Fluxo:**
1. Sign Up via Clerk (Google OAuth ou email/senha)
2. Criação de Organização (gestores) ou aceite de convite (closers)
3. Perfil do Vendedor — multi-step obrigatório:
   - Step 1: Nome, cargo, empresa
   - Step 2: Produto/serviço + metodologia preferida
   - Step 3: Tom de voz e velocidade de fala
   - Step 4: Upload de material de vendas (incentivado)
   - Step 5: Objeções mais comuns do nicho
4. Tela de boas-vindas com checklist interativo
5. Redirecionamento para o Dashboard

**Checklist de Primeiros Passos:**
- [ ] Completar perfil de vendedor
- [ ] Conectar Google Agenda
- [ ] Realizar primeira simulação de treino com IA
- [ ] Ativar o assistente ao vivo em uma call real

---

## 8. MÉTRICAS DE SUCESSO

| Métrica | Meta V1 | Meta V2 |
|---|---|---|
| Usuários ativos | 100 | 1.000 |
| MRR | R$ 3.000 | R$ 10.000 |
| Sessões de treino/mês | 500 | 5.000 |
| Calls com assistente ativo/mês | 300 | 3.000 |
| NPS | > 50 | > 70 |
| Churn mensal | < 10% | < 5% |