# SPECS - CLOSR

## STACK TECNOLÓGICA

### Frontend
- **Framework:** Next.js 14+ (App Router)
- **Linguagem:** TypeScript 5+
- **UI Library:** shadcn/ui + Radix UI
- **Styling:** Tailwind CSS 3.4+
- **State Management:** Zustand (client state) + TanStack Query v5 (server state)
- **Forms:** React Hook Form + Zod
- **Audio/Media:** Web Audio API + Screen Capture API (browser nativo)
- **WebSockets:** Native WebSocket + Supabase Realtime

### Backend & Database
- **Database:** Supabase (PostgreSQL)
- **ORM:** Drizzle ORM
- **API:** Next.js Server Actions + Route Handlers (para WebSocket e webhooks)
- **Realtime:** Supabase Realtime (sugestões ao vivo)
- **Storage:** Supabase Storage (materiais de vendas PDF/DOCX)

### Autenticação
- **Provider:** Clerk
- **Features:** Organizations (multi-tenant), OAuth Google, Session Management
- **Sync:** Webhooks Clerk → Supabase

### Inteligência Artificial
- **Transcrição ao vivo:** Deepgram Nova-2 (streaming + diarização nativa)
- **Sugestões de fala:** Google Gemini 2.5 Flash (streaming, system prompt com perfil do closer)
- **Análise de materiais:** Gemini 2.5 Flash com File API (indexação de PDFs do closer)
- **IA de Treinamento:** Gemini 2.5 Flash com persona de cliente configurável

### Email
- **Provider:** Resend
- **Templates:** React Email
- **Tipos:** boas-vindas, convite para organização, resumo pós-call, relatório semanal

### Integrações Externas
- **Google Calendar API:** OAuth2, leitura de eventos com Google Meet links
- **Google OAuth:** via Clerk provider

### Infraestrutura
- **Hosting:** Vercel (Edge Functions)
- **Repository:** GitHub
- **CI/CD:** GitHub Actions + Vercel
- **Monitoring:** Vercel Analytics + Sentry

---

## ARQUITETURA MULTI-TENANT

### Estratégia: Row-Level Security (RLS) via Supabase

**Por quê?**
- Isolamento garantido no nível do banco
- Supabase RLS policies nativas
- Menor custo operacional
- Escala bem até 10k+ organizações

### Tenant Context Flow
```
Request → Clerk Auth → Extract org_id → Set app.current_org_id → Supabase Query com RLS
```

**Implementação:**
```sql
-- Configurar org_id no contexto da sessão Supabase
SET app.current_org_id = 'org_xxxx';

-- RLS usa essa variável para filtrar automaticamente
CREATE POLICY "tenant_isolation"
  ON calls FOR ALL
  USING (organization_id = current_setting('app.current_org_id', true)::uuid);
```

---

## SCHEMA DO BANCO DE DADOS (SUPABASE)

### Convenções
- Todas as tabelas multi-tenant têm `organization_id`
- RLS policies em TODAS as tabelas
- Soft deletes: `deleted_at TIMESTAMPTZ`
- Audit trail: `created_at`, `updated_at`
- UUIDs para IDs (gen_random_uuid())

---

### Tabela: organizations
```sql
CREATE TABLE organizations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clerk_org_id TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  plan TEXT NOT NULL DEFAULT 'free', -- free | pro | business
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE organizations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their organization"
  ON organizations FOR SELECT
  USING (clerk_org_id = current_setting('app.current_org_id', true));
```

---

### Tabela: users
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clerk_user_id TEXT UNIQUE NOT NULL,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'member', -- admin | member
  avatar_url TEXT,
  onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_users_org ON users(organization_id);
CREATE INDEX idx_users_clerk ON users(clerk_user_id);

ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view members of their org"
  ON users FOR SELECT
  USING (organization_id = current_setting('app.current_org_id', true)::uuid);

CREATE POLICY "Users can update their own profile"
  ON users FOR UPDATE
  USING (clerk_user_id = current_setting('app.current_user_id', true));
```

---

### Tabela: seller_profiles
```sql
CREATE TABLE seller_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,

  -- Configurações de voz e estilo
  voice_tone TEXT NOT NULL DEFAULT 'consultivo', -- formal | consultivo | descontraido
  speech_speed TEXT NOT NULL DEFAULT 'moderada', -- lenta | moderada | acelerada
  sales_methodology TEXT NOT NULL DEFAULT 'spin', -- spin | bant | sandler | challenger

  -- Contexto de produto
  product_description TEXT,
  common_objections TEXT[], -- array de objeções mapeadas

  -- Material de vendas
  material_file_url TEXT, -- URL no Supabase Storage
  material_file_name TEXT,
  material_processed BOOLEAN DEFAULT FALSE, -- indica se a IA já indexou

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_seller_profiles_org ON seller_profiles(organization_id);

ALTER TABLE seller_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own seller profile"
  ON seller_profiles FOR ALL
  USING (organization_id = current_setting('app.current_org_id', true)::uuid);
```

---

### Tabela: calendar_connections
```sql
CREATE TABLE calendar_connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  google_access_token TEXT NOT NULL,
  google_refresh_token TEXT NOT NULL,
  google_token_expiry TIMESTAMPTZ NOT NULL,
  google_calendar_id TEXT NOT NULL DEFAULT 'primary',
  last_synced_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE calendar_connections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own calendar connection"
  ON calendar_connections FOR ALL
  USING (organization_id = current_setting('app.current_org_id', true)::uuid
    AND user_id = (SELECT id FROM users WHERE clerk_user_id = current_setting('app.current_user_id', true)));
```

---

### Tabela: meetings
```sql
CREATE TABLE meetings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

  -- Dados do Google Calendar
  google_event_id TEXT,
  title TEXT NOT NULL,
  scheduled_at TIMESTAMPTZ NOT NULL,
  meet_link TEXT,

  -- Dados pré-call preenchidos pelo closer
  prospect_name TEXT,
  prospect_company TEXT,
  product_discussed TEXT,
  pre_call_context TEXT,
  is_sales_call BOOLEAN DEFAULT FALSE,

  -- Status
  status TEXT NOT NULL DEFAULT 'scheduled', -- scheduled | in_progress | completed | cancelled

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_meetings_org ON meetings(organization_id);
CREATE INDEX idx_meetings_user ON meetings(user_id);
CREATE INDEX idx_meetings_scheduled ON meetings(scheduled_at);

ALTER TABLE meetings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage meetings in their org"
  ON meetings FOR ALL
  USING (organization_id = current_setting('app.current_org_id', true)::uuid);
```

---

### Tabela: call_sessions
```sql
CREATE TABLE call_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  meeting_id UUID REFERENCES meetings(id) ON DELETE SET NULL,
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

  -- Timing
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  ended_at TIMESTAMPTZ,
  duration_seconds INTEGER,

  -- Métricas geradas pela IA
  call_score INTEGER CHECK (call_score BETWEEN 0 AND 100),
  client_talk_percentage INTEGER,
  closer_talk_percentage INTEGER,
  objections_detected JSONB DEFAULT '[]', -- [{type, timestamp, handled_well}]
  stages_identified JSONB DEFAULT '[]',   -- [{stage, start_at, duration_seconds}]
  ai_summary TEXT,
  ai_strengths TEXT[],
  ai_improvements TEXT[],

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_call_sessions_org ON call_sessions(organization_id);
CREATE INDEX idx_call_sessions_user ON call_sessions(user_id);

ALTER TABLE call_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view call sessions in their org"
  ON call_sessions FOR ALL
  USING (organization_id = current_setting('app.current_org_id', true)::uuid);
```

---

### Tabela: training_sessions
```sql
CREATE TABLE training_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,

  mode TEXT NOT NULL, -- free | objection | script | pitch
  scenario_description TEXT,

  -- Métricas
  duration_seconds INTEGER,
  score INTEGER CHECK (score BETWEEN 0 AND 100),
  score_rapport INTEGER,
  score_pitch INTEGER,
  score_objections INTEGER,
  score_closing INTEGER,
  ai_feedback TEXT,
  ai_strengths TEXT[],
  ai_improvements TEXT[],

  -- Transcrição resumida (sem áudio)
  transcript_summary TEXT,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_training_org ON training_sessions(organization_id);
CREATE INDEX idx_training_user ON training_sessions(user_id);

ALTER TABLE training_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage training sessions in their org"
  ON training_sessions FOR ALL
  USING (organization_id = current_setting('app.current_org_id', true)::uuid);
```

---

## DRIZZLE ORM SCHEMA
```typescript
// lib/db/schema.ts
import {
  pgTable, text, timestamp, uuid, boolean,
  integer, jsonb, check
} from 'drizzle-orm/pg-core';

export const organizations = pgTable('organizations', {
  id: uuid('id').primaryKey().defaultRandom(),
  clerkOrgId: text('clerk_org_id').unique().notNull(),
  name: text('name').notNull(),
  slug: text('slug').unique().notNull(),
  plan: text('plan').notNull().default('free'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow(),
});

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  clerkUserId: text('clerk_user_id').unique().notNull(),
  organizationId: uuid('organization_id').notNull().references(() => organizations.id),
  email: text('email').notNull(),
  fullName: text('full_name').notNull(),
  role: text('role').notNull().default('member'),
  avatarUrl: text('avatar_url'),
  onboardingCompleted: boolean('onboarding_completed').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow(),
});

export const sellerProfiles = pgTable('seller_profiles', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').unique().notNull().references(() => users.id),
  organizationId: uuid('organization_id').notNull().references(() => organizations.id),
  voiceTone: text('voice_tone').notNull().default('consultivo'),
  speechSpeed: text('speech_speed').notNull().default('moderada'),
  salesMethodology: text('sales_methodology').notNull().default('spin'),
  productDescription: text('product_description'),
  commonObjections: text('common_objections').array(),
  materialFileUrl: text('material_file_url'),
  materialFileName: text('material_file_name'),
  materialProcessed: boolean('material_processed').default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow(),
});

export const meetings = pgTable('meetings', {
  id: uuid('id').primaryKey().defaultRandom(),
  organizationId: uuid('organization_id').notNull().references(() => organizations.id),
  userId: uuid('user_id').notNull().references(() => users.id),
  googleEventId: text('google_event_id'),
  title: text('title').notNull(),
  scheduledAt: timestamp('scheduled_at', { withTimezone: true }).notNull(),
  meetLink: text('meet_link'),
  prospectName: text('prospect_name'),
  prospectCompany: text('prospect_company'),
  productDiscussed: text('product_discussed'),
  preCallContext: text('pre_call_context'),
  isSalesCall: boolean('is_sales_call').default(false),
  status: text('status').notNull().default('scheduled'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow(),
});

export const callSessions = pgTable('call_sessions', {
  id: uuid('id').primaryKey().defaultRandom(),
  meetingId: uuid('meeting_id').references(() => meetings.id),
  organizationId: uuid('organization_id').notNull().references(() => organizations.id),
  userId: uuid('user_id').notNull().references(() => users.id),
  startedAt: timestamp('started_at', { withTimezone: true }).defaultNow(),
  endedAt: timestamp('ended_at', { withTimezone: true }),
  durationSeconds: integer('duration_seconds'),
  callScore: integer('call_score'),
  clientTalkPercentage: integer('client_talk_percentage'),
  closerTalkPercentage: integer('closer_talk_percentage'),
  objectionsDetected: jsonb('objections_detected').default([]),
  stagesIdentified: jsonb('stages_identified').default([]),
  aiSummary: text('ai_summary'),
  aiStrengths: text('ai_strengths').array(),
  aiImprovements: text('ai_improvements').array(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow(),
});

export const trainingSessions = pgTable('training_sessions', {
  id: uuid('id').primaryKey().defaultRandom(),
  organizationId: uuid('organization_id').notNull().references(() => organizations.id),
  userId: uuid('user_id').notNull().references(() => users.id),
  mode: text('mode').notNull(),
  scenarioDescription: text('scenario_description'),
  durationSeconds: integer('duration_seconds'),
  score: integer('score'),
  scoreRapport: integer('score_rapport'),
  scorePitch: integer('score_pitch'),
  scoreObjections: integer('score_objections'),
  scoreClosing: integer('score_closing'),
  aiFeedback: text('ai_feedback'),
  aiStrengths: text('ai_strengths').array(),
  aiImprovements: text('ai_improvements').array(),
  transcriptSummary: text('transcript_summary'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow(),
});
```

---

## CLERK INTEGRATION

### Middleware
```typescript
// middleware.ts
import { authMiddleware } from '@clerk/nextjs';
import { NextResponse } from 'next/server';

export default authMiddleware({
  publicRoutes: ['/', '/sign-in(.*)', '/sign-up(.*)'],

  afterAuth(auth, req) {
    if (!auth.userId && !auth.isPublicRoute) {
      return NextResponse.redirect(new URL('/sign-in', req.url));
    }

    // Redireciona para onboarding se não completou
    if (auth.userId && req.nextUrl.pathname === '/') {
      return NextResponse.redirect(new URL('/dashboard', req.url));
    }
  }
});

export const config = {
  matcher: ['/((?!.*\\..*|_next).*)', '/', '/(api|trpc)(.*)'],
};
```

### Webhook Clerk → Supabase
```typescript
// app/api/webhooks/clerk/route.ts
import { Webhook } from 'svix';
import { headers } from 'next/headers';
import { WebhookEvent } from '@clerk/nextjs/server';
import { db } from '@/lib/db';
import { organizations, users } from '@/lib/db/schema';

export async function POST(req: Request) {
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET!;
  const headerPayload = headers();
  const svix_id = headerPayload.get('svix-id');
  const svix_timestamp = headerPayload.get('svix-timestamp');
  const svix_signature = headerPayload.get('svix-signature');

  const body = await req.text();
  const wh = new Webhook(WEBHOOK_SECRET);
  const evt = wh.verify(body, {
    'svix-id': svix_id!,
    'svix-timestamp': svix_timestamp!,
    'svix-signature': svix_signature!,
  }) as WebhookEvent;

  if (evt.type === 'organization.created') {
    await db.insert(organizations).values({
      clerkOrgId: evt.data.id,
      name: evt.data.name,
      slug: evt.data.slug,
    });
  }

  if (evt.type === 'organizationMembership.created') {
    const orgId = await db.query.organizations.findFirst({
      where: (org, { eq }) => eq(org.clerkOrgId, evt.data.organization.id),
    });

    await db.insert(users).values({
      clerkUserId: evt.data.public_user_data.user_id,
      organizationId: orgId!.id,
      email: evt.data.public_user_data.identifier,
      fullName: `${evt.data.public_user_data.first_name} ${evt.data.public_user_data.last_name}`,
      role: evt.data.role === 'org:admin' ? 'admin' : 'member',
    });
  }

  return new Response('ok', { status: 200 });
}
```

---

## SUPABASE INTEGRATION

### Client Setup
```typescript
// lib/supabase/server.ts
import { createServerComponentClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { auth } from '@clerk/nextjs';

export function createSupabaseServerClient() {
  const { orgId, userId } = auth();
  const cookieStore = cookies();

  const client = createServerComponentClient({ cookies: () => cookieStore });

  // Injeta contexto de tenant em todas as queries
  client.rpc('set_tenant_context', {
    org_id: orgId,
    user_id: userId,
  });

  return client;
}
```
```sql
-- Função para setar contexto de tenant
CREATE OR REPLACE FUNCTION set_tenant_context(org_id TEXT, user_id TEXT)
RETURNS VOID AS $$
BEGIN
  PERFORM set_config('app.current_org_id', org_id, true);
  PERFORM set_config('app.current_user_id', user_id, true);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

---

## ARQUITETURA DO ASSISTENTE AO VIVO

### Fluxo Técnico de Tempo Real
```
Browser
  ├── Screen Capture API (áudio do cliente via compartilhamento de tela)
  └── getUserMedia (microfone do closer)
       ↓
  AudioWorklet (mix dos canais com identificação)
       ↓
  WebSocket → Next.js Route Handler (/api/live/stream)
       ↓
  Deepgram Streaming API (transcrição + diarização)
       ↓
  OpenAI GPT-4o Streaming (sugestões com system prompt do perfil)
       ↓
  Supabase Realtime → Browser (exibe sugestão no painel)
```

### Route Handler — Stream de Áudio
```typescript
// app/api/live/stream/route.ts
import { NextRequest } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export async function POST(req: NextRequest) {
  const { transcript, speakerLabel, sellerProfile } = await req.json();

  const model = genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    generationConfig: {
      maxOutputTokens: 200,
      temperature: 0.7,
    },
    systemInstruction: buildSystemPrompt(sellerProfile),
  });

  const result = await model.generateContentStream(
    `[${speakerLabel.toUpperCase()}]: ${transcript}\n\nSugira a melhor fala para o closer agora:`
  );

  const stream = new ReadableStream({
    async start(controller) {
      for await (const chunk of result.stream) {
        const text = chunk.text();
        controller.enqueue(new TextEncoder().encode(text));
      }
      controller.close();
    },
  });

  return new Response(stream, {
    headers: { 'Content-Type': 'text/event-stream' },
  });
}

function buildSystemPrompt(profile: SellerProfile): string {
  return `Você é um coach de vendas em tempo real para um closer com o seguinte perfil:
- Tom de voz: ${profile.voiceTone}
- Metodologia: ${profile.salesMethodology}
- Produto: ${profile.productDescription}
- Objeções comuns: ${profile.commonObjections?.join(', ')}

Analise a transcrição ao vivo e sugira a próxima fala do closer de forma concisa (máximo 2 frases).
Use técnicas de ${profile.salesMethodology}. Seja direto e prático.
Identifique objeções e sugira como quebrá-las. Indique a etapa atual da call.`;
}
```

---

## SERVER ACTIONS

### Padrão de Implementação
```typescript
// lib/actions/meetings.ts
'use server';

import { auth } from '@clerk/nextjs';
import { db } from '@/lib/db';
import { meetings } from '@/lib/db/schema';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';

const CreateMeetingSchema = z.object({
  title: z.string().min(1),
  scheduledAt: z.string().datetime(),
  meetLink: z.string().url().optional(),
  prospectName: z.string().optional(),
  prospectCompany: z.string().optional(),
  productDiscussed: z.string().optional(),
  preCallContext: z.string().optional(),
  isSalesCall: z.boolean().default(false),
});

export async function createMeeting(data: z.infer<typeof CreateMeetingSchema>) {
  const { userId, orgId } = auth();
  if (!userId || !orgId) throw new Error('Não autorizado');

  const validated = CreateMeetingSchema.parse(data);

  const dbUser = await db.query.users.findFirst({
    where: (u, { eq }) => eq(u.clerkUserId, userId),
  });

  await db.insert(meetings).values({
    ...validated,
    organizationId: dbUser!.organizationId,
    userId: dbUser!.id,
  });

  revalidatePath('/dashboard');
  return { success: true };
}
```
```typescript
// lib/actions/seller-profile.ts
'use server';

import { auth } from '@clerk/nextjs';
import { db } from '@/lib/db';
import { sellerProfiles } from '@/lib/db/schema';
import { revalidatePath } from 'next/cache';

export async function upsertSellerProfile(data: SellerProfileInput) {
  const { userId } = auth();
  if (!userId) throw new Error('Não autorizado');

  const dbUser = await db.query.users.findFirst({
    where: (u, { eq }) => eq(u.clerkUserId, userId),
  });

  await db
    .insert(sellerProfiles)
    .values({ ...data, userId: dbUser!.id, organizationId: dbUser!.organizationId })
    .onConflictDoUpdate({
      target: sellerProfiles.userId,
      set: { ...data, updatedAt: new Date() },
    });

  // Marca onboarding como completo
  await db
    .update(users)
    .set({ onboardingCompleted: true })
    .where(eq(users.id, dbUser!.id));

  revalidatePath('/dashboard');
  return { success: true };
}
```

---

## RESEND INTEGRATION
```typescript
// emails/welcome.tsx
import { Html, Head, Body, Container, Heading, Text, Button } from '@react-email/components';

export function WelcomeEmail({ userName, orgName }: { userName: string; orgName: string }) {
  return (
    <Html>
      <Head />
      <Body style={{ backgroundColor: '#f6f9fc', fontFamily: 'sans-serif' }}>
        <Container style={{ maxWidth: '600px', margin: '0 auto', padding: '40px 20px' }}>
          <Heading>Bem-vindo ao CLOSR, {userName}! 🚀</Heading>
          <Text>Você foi adicionado à organização <strong>{orgName}</strong>.</Text>
          <Text>Conclua seu perfil de vendedor para começar a usar o assistente ao vivo.</Text>
          <Button href={`${process.env.NEXT_PUBLIC_URL}/onboarding`}
            style={{ backgroundColor: '#0066FF', color: '#fff', padding: '12px 24px', borderRadius: '8px' }}>
            Completar Perfil
          </Button>
        </Container>
      </Body>
    </Html>
  );
}
```
```typescript
// emails/call-summary.tsx
export function CallSummaryEmail({
  userName, callScore, aiSummary, strengths, improvements
}: CallSummaryEmailProps) {
  return (
    <Html>
      <Body>
        <Container>
          <Heading>Resumo da sua call — Score: {callScore}/100</Heading>
          <Text>{aiSummary}</Text>
          <Heading as="h3">✅ Pontos Fortes</Heading>
          {strengths.map((s, i) => <Text key={i}>• {s}</Text>)}
          <Heading as="h3">📈 Oportunidades de Melhoria</Heading>
          {improvements.map((imp, i) => <Text key={i}>• {imp}</Text>)}
        </Container>
      </Body>
    </Html>
  );
}
```
```typescript
// lib/actions/email.ts
'use server';

import { Resend } from 'resend';
import { WelcomeEmail } from '@/emails/welcome';
import { CallSummaryEmail } from '@/emails/call-summary';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendWelcomeEmail(email: string, name: string, orgName: string) {
  await resend.emails.send({
    from: 'CLOSR <hello@closr.app>',
    to: email,
    subject: `Bem-vindo ao CLOSR, ${name}!`,
    react: WelcomeEmail({ userName: name, orgName }),
  });
}

export async function sendCallSummaryEmail(email: string, data: CallSummaryData) {
  await resend.emails.send({
    from: 'CLOSR <resumos@closr.app>',
    to: email,
    subject: `Resumo da sua call — Score ${data.callScore}/100`,
    react: CallSummaryEmail(data),
  });
}
```

---

## COMPONENTES PRINCIPAIS

### Estrutura de Pastas
```
/app
  /(auth)
    /sign-in/[[...sign-in]]/page.tsx
    /sign-up/[[...sign-up]]/page.tsx
  /(onboarding)
    /onboarding/page.tsx
  /(app)
    /dashboard/page.tsx
    /live/page.tsx               ← Assistente ao vivo
    /training/page.tsx           ← Módulo de treinamento
    /training/[sessionId]/page.tsx
    /calls/page.tsx              ← Histórico de calls
    /calls/[sessionId]/page.tsx
    /analytics/page.tsx          ← Dashboard de métricas (gestores)
    /settings/page.tsx
  /api
    /webhooks/clerk/route.ts
    /live/stream/route.ts        ← WebSocket/stream do assistente
    /google/auth/route.ts
    /google/callback/route.ts
/components
  /live
    LivePanel.tsx               ← Painel principal do assistente
    TranscriptFeed.tsx          ← Feed de transcrição em tempo real
    SuggestionCard.tsx          ← Card de sugestão da IA
    StageIndicator.tsx          ← Etapa atual da call
    ObjectionAlert.tsx          ← Alerta de objeção detectada
  /training
    TrainingChat.tsx            ← Interface de chat com IA-cliente
    FeedbackReport.tsx          ← Relatório pós-treino
  /dashboard
    MetricsCard.tsx
    ScoreChart.tsx
    TeamRanking.tsx
  /meetings
    MeetingCard.tsx
    MeetingForm.tsx
  /onboarding
    OnboardingStep.tsx
    ProfileForm.tsx
  /ui (shadcn)
/lib
  /db
    index.ts
    schema.ts
  /supabase
    server.ts
    client.ts
  /actions
    meetings.ts
    seller-profile.ts
    call-sessions.ts
    training.ts
    email.ts
  /hooks
    useAudioCapture.ts
    useLiveTranscription.ts
    useGoogleCalendar.ts
/emails
  welcome.tsx
  call-summary.tsx
  weekly-report.tsx
  org-invite.tsx
```

---

## COMPONENTES CRÍTICOS

### LivePanel.tsx — Coração do Assistente ao Vivo
```typescript
// components/live/LivePanel.tsx
'use client';

import { useState, useEffect, useRef } from 'react';
import { useAudioCapture } from '@/lib/hooks/useAudioCapture';
import { TranscriptFeed } from './TranscriptFeed';
import { SuggestionCard } from './SuggestionCard';
import { StageIndicator } from './StageIndicator';

export function LivePanel({ sessionId, sellerProfile }: LivePanelProps) {
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([]);
  const [suggestion, setSuggestion] = useState('');
  const [currentStage, setCurrentStage] = useState('Início');
  const [isActive, setIsActive] = useState(false);

  const { startCapture, stopCapture, audioStream } = useAudioCapture();

  const startSession = async () => {
    await startCapture();
    setIsActive(true);
    // Inicia WebSocket com a Route Handler
  };

  const endSession = async () => {
    stopCapture();
    setIsActive(false);
    // Salva sessão via Server Action
  };

  return (
    <div className="flex flex-col h-full gap-4 p-4">
      <StageIndicator stage={currentStage} />
      <SuggestionCard suggestion={suggestion} isLoading={!suggestion && isActive} />
      <TranscriptFeed entries={transcript} />
      <div className="flex gap-2 mt-auto">
        {!isActive ? (
          <button onClick={startSession} className="btn-primary w-full">
            🎙️ Iniciar Assistente
          </button>
        ) : (
          <button onClick={endSession} className="btn-destructive w-full">
            ⏹ Encerrar e Salvar
          </button>
        )}
      </div>
    </div>
  );
}
```

### useAudioCapture.ts
```typescript
// lib/hooks/useAudioCapture.ts
import { useState, useRef } from 'react';

export function useAudioCapture() {
  const [audioStream, setAudioStream] = useState<MediaStream | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);

  const startCapture = async () => {
    // Captura áudio da tela (cliente)
    const screenStream = await navigator.mediaDevices.getDisplayMedia({
      video: true,
      audio: true,
    });

    // Captura microfone (closer)
    const micStream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true },
    });

    screenStreamRef.current = screenStream;
    micStreamRef.current = micStream;

    // Cria contexto de áudio combinado
    const audioContext = new AudioContext();
    const screenSource = audioContext.createMediaStreamSource(screenStream);
    const micSource = audioContext.createMediaStreamSource(micStream);
    const destination = audioContext.createMediaStreamDestination();

    screenSource.connect(destination);
    micSource.connect(destination);

    setAudioStream(destination.stream);
    return destination.stream;
  };

  const stopCapture = () => {
    screenStreamRef.current?.getTracks().forEach(t => t.stop());
    micStreamRef.current?.getTracks().forEach(t => t.stop());
    setAudioStream(null);
  };

  return { startCapture, stopCapture, audioStream };
}
```

---

## DESIGN SYSTEM

### Cores (Tailwind Config)
```javascript
// tailwind.config.ts
colors: {
  brand: {
    50:  '#eff6ff',
    100: '#dbeafe',
    500: '#0066FF',
    600: '#0052cc',
    700: '#003d99',
    900: '#001a4d',
  },
  surface: {
    DEFAULT: '#0A0A0F',
    card: '#111118',
    border: '#1E1E2E',
  },
  success: '#22c55e',
  warning: '#f59e0b',
  danger:  '#ef4444',
}
```

### Componentes shadcn Necessários
Button, Card, Dialog, Sheet, Badge, Progress, Avatar, DropdownMenu, Tabs, ScrollArea, Skeleton, Toast, Separator, Switch, Select, Textarea, Input, Label, Form

---

## SEGURANÇA

### Checklist
✅ RLS habilitado em todas as tabelas  
✅ Todas as queries filtram por organization_id  
✅ Server Actions validam `auth()` antes de qualquer operação  
✅ Zod validation em todos os formulários  
✅ Variáveis de ambiente nunca expostas no client (sem `NEXT_PUBLIC_` em secrets)  
✅ Dados de áudio processados na memória — não armazenados no servidor  
✅ Tokens do Google Calendar criptografados no banco  
✅ CORS configurado para aceitar apenas domínios autorizados  
✅ Rate limiting via Vercel Edge Config  
✅ Webhook signature validation (Clerk Svix)  

---

## PERFORMANCE

### Otimizações Específicas
- React Server Components para todas as páginas estáticas (dashboard inicial, histórico)
- Streaming SSR para carregamento progressivo de métricas
- `useOptimistic` do React 18 para atualizações imediatas na UI
- Deepgram streaming WebSocket para latência mínima na transcrição (< 300ms)
- GPT-4o com `stream: true` para sugestões progressivas sem bloqueio
- Supabase Realtime para sincronização de sugestões sem polling
- `next/image` com lazy loading para avatars e logos

### Metas de Performance
- First Contentful Paint: < 1.2s
- Time to Interactive: < 2.5s
- Lighthouse Score: > 90
- Latência transcrição → sugestão: < 1.5s

---

## GITHUB WORKFLOW

### Branch Strategy
```
main (produção — auto-deploy Vercel)
  └── develop (staging — preview deploy)
       └── feature/* (desenvolvimento)
       └── fix/* (correções)
```

### CI/CD Pipeline
```yaml
# .github/workflows/ci.yml
name: CI

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main, develop]

jobs:
  quality:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'npm'
      - run: npm ci
      - run: npm run lint
      - run: npm run type-check
      - run: npm run build
```

---

## DEPLOY CHECKLIST

**Variáveis de Ambiente (Vercel):**
```bash
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
CLERK_WEBHOOK_SECRET=

# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Resend
RESEND_API_KEY=

# Gemini
GEMINI_API_KEY=

# Deepgram
DEEPGRAM_API_KEY=

# Google Calendar
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REDIRECT_URI=

# App
NEXT_PUBLIC_URL=https://closr.app
```

**Passos:**
1. Criar projeto no Vercel (conectar GitHub)
2. Criar projeto no Supabase e rodar migrations
3. Configurar Clerk (OAuth Google, adicionar domínio de produção, criar webhook)
4. Configurar Resend (verificar domínio `closr.app`)
5. Criar credenciais OAuth no Google Cloud Console
6. Configurar webhook Clerk → `https://closr.app/api/webhooks/clerk`
7. Deploy via push na `main`

---

## ROADMAP TÉCNICO

**Fase 1 — MVP (Semana 1–2):**
- Setup de infraestrutura (Vercel, Supabase, Clerk)
- Autenticação e multi-tenancy funcionando
- Onboarding e perfil do vendedor
- Integração Google Agenda
- Listagem de reuniões no dashboard

**Fase 2 — Core AI (Semana 3–4):**
- Assistente ao vivo (captura de áudio + Deepgram + GPT-4o)
- Interface do painel ao vivo em tempo real
- Módulo de treinamento com IA-cliente
- Salvamento automático de métricas pós-call

**Fase 3 — Analytics & Polish (Semana 5–6):**
- Dashboard de métricas para gestores
- Emails transacionais (resumo pós-call, boas-vindas, convite de organização)
- Otimizações de performance e latência
- Testes end-to-end e QA

**Fase 4 — Lançamento:**
- Monitoramento com Sentry e Vercel Analytics
- Documentação para onboarding de novos devs
- Feedback loop com usuários beta
- Preparação para planos pagos (Stripe — V2)