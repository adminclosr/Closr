-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- USERS (Supabase Auth usually handles the users table in auth.users, but we create a public.users copy or profile)
create table public.users (
  id uuid references auth.users not null primary key,
  email text not null,
  name text,
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- PROFILES
create table public.profiles (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  nome text,
  cargo text,
  empresa text,
  segmento text,
  formalidade text default 'Neutro',
  ritmo integer default 3 check (ritmo >= 1 and ritmo <= 5),
  abordagem text default 'Apresentativa',
  energia text default 'Tranquilo',
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- CALL CONTEXTS
create table public.call_contexts (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  empresa text,
  contato text,
  estagio text,
  objetivo text,
  produto text,
  descricao text,
  preco text,
  diferenciais jsonb default '[]'::jsonb,
  objecoes jsonb default '[]'::jsonb,
  perfil_lead jsonb default '{}'::jsonb,
  tom text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- CALLS
create table public.calls (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.users(id) on delete cascade not null,
  context_id uuid references public.call_contexts(id) on delete set null,
  started_at timestamp with time zone default timezone('utc'::text, now()) not null,
  ended_at timestamp with time zone,
  duration_seconds integer default 0,
  status text check (status in ('Fechado', 'Follow-up', 'Não avançou', 'Em andamento')),
  score integer,
  sentimento text,
  taxa_vendedor integer,
  taxa_cliente integer,
  conversao_estimada integer,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- TRANSCRIPTIONS
create table public.transcriptions (
  id uuid default uuid_generate_v4() primary key,
  call_id uuid references public.calls(id) on delete cascade not null,
  speaker text check (speaker in ('Vendedor', 'Cliente')),
  text text not null,
  timestamp_seconds integer not null,
  tags jsonb default '[]'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- CALL ANALYSES
create table public.call_analyses (
  id uuid default uuid_generate_v4() primary key,
  call_id uuid references public.calls(id) on delete cascade not null unique,
  pontos_fortes jsonb default '[]'::jsonb,
  oportunidades jsonb default '[]'::jsonb,
  proximos_passos jsonb default '[]'::jsonb,
  moment_tags jsonb default '[]'::jsonb,
  generated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- SET RLS (Row Level Security)
alter table public.users enable row level security;
alter table public.profiles enable row level security;
alter table public.call_contexts enable row level security;
alter table public.calls enable row level security;
alter table public.transcriptions enable row level security;
alter table public.call_analyses enable row level security;

-- Create Policies (User can only access their own data)
create policy "Users can view own user record" on public.users for select using (auth.uid() = id);
create policy "Users can modify own user record" on public.users for all using (auth.uid() = id);

create policy "Users can view own profile" on public.profiles for select using (auth.uid() = user_id);
create policy "Users can modify own profile" on public.profiles for all using (auth.uid() = user_id);

create policy "Users can view own contexts" on public.call_contexts for select using (auth.uid() = user_id);
create policy "Users can modify own contexts" on public.call_contexts for all using (auth.uid() = user_id);

create policy "Users can view own calls" on public.calls for select using (auth.uid() = user_id);
create policy "Users can modify own calls" on public.calls for all using (auth.uid() = user_id);

create policy "Users can view transcriptions for their calls" on public.transcriptions for select using (
  exists (select 1 from public.calls c where c.id = public.transcriptions.call_id and c.user_id = auth.uid())
);
create policy "Users can insert transcriptions for their calls" on public.transcriptions for insert with check (
  exists (select 1 from public.calls c where c.id = public.transcriptions.call_id and c.user_id = auth.uid())
);

create policy "Users can view analysis for their calls" on public.call_analyses for select using (
  exists (select 1 from public.calls c where c.id = public.call_analyses.call_id and c.user_id = auth.uid())
);
create policy "Users can insert analysis for their calls" on public.call_analyses for insert with check (
  exists (select 1 from public.calls c where c.id = public.call_analyses.call_id and c.user_id = auth.uid())
);

-- ═══════════════════════════════════════════════════
-- ADDITIONS FOR REPORTS & WORKSPACES
-- ═══════════════════════════════════════════════════

-- Add role and workspace columns to users
alter table public.users add column if not exists role text default 'individual' check (role in ('individual', 'member', 'admin'));
alter table public.users add column if not exists workspace_id uuid;
alter table public.users add column if not exists plan text default 'trial' check (plan in ('trial', 'individual', 'workspace'));
alter table public.users add column if not exists trial_ends_at timestamp with time zone;
alter table public.users add column if not exists plan_started_at timestamp with time zone;

-- WORKSPACES
create table public.workspaces (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  admin_id uuid references public.users(id) on delete cascade not null,
  plan text default 'workspace',
  max_members integer default 5,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- WORKSPACE MEMBERS
create table public.workspace_members (
  id uuid default uuid_generate_v4() primary key,
  workspace_id uuid references public.workspaces(id) on delete cascade not null,
  user_id uuid references public.users(id) on delete cascade not null,
  invited_by uuid references public.users(id),
  status text default 'pending' check (status in ('pending', 'active', 'inactive')),
  joined_at timestamp with time zone
);

-- GOALS (admin sets team targets)
create table public.goals (
  id uuid default uuid_generate_v4() primary key,
  workspace_id uuid references public.workspaces(id) on delete cascade not null,
  user_id uuid references public.users(id) on delete cascade,
  metric text not null check (metric in ('calls_per_day', 'close_rate', 'avg_score', 'avg_duration')),
  target_value numeric not null,
  period text default 'monthly' check (period in ('daily', 'weekly', 'monthly')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- FEEDBACKS (admin → member)
create table public.feedbacks (
  id uuid default uuid_generate_v4() primary key,
  workspace_id uuid references public.workspaces(id) on delete cascade,
  from_user_id uuid references public.users(id) on delete cascade not null,
  to_user_id uuid references public.users(id) on delete cascade not null,
  type text check (type in ('reconhecimento', 'sugestao', 'alerta')),
  message text not null,
  include_ai_data boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- FK for users.workspace_id
alter table public.users add constraint fk_users_workspace foreign key (workspace_id) references public.workspaces(id) on delete set null;

-- RLS for new tables
alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.goals enable row level security;
alter table public.feedbacks enable row level security;

create policy "Users can view own workspace" on public.workspaces for select using (admin_id = auth.uid());
create policy "Workspace members can view workspace" on public.workspace_members for select using (user_id = auth.uid());
create policy "Admin can manage goals" on public.goals for all using (
  exists (select 1 from public.workspaces w where w.id = goals.workspace_id and w.admin_id = auth.uid())
);
create policy "Users can view own feedbacks" on public.feedbacks for select using (to_user_id = auth.uid());
create policy "Admin can insert feedbacks" on public.feedbacks for insert with check (from_user_id = auth.uid());
