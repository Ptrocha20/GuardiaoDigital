-- Guardião Digital — tabela do progresso (XP, estrelas, conquistas).
-- Corre isto uma vez no Supabase: SQL Editor > New query > Run.
-- As contas ficam no Supabase Auth; aqui só se guarda o progresso de cada uma.

create table if not exists public.progress (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Cada pessoa só vê e altera o seu próprio progresso.
alter table public.progress enable row level security;

drop policy if exists "progress: ler o meu" on public.progress;
create policy "progress: ler o meu" on public.progress
  for select using (auth.uid() = user_id);

drop policy if exists "progress: criar o meu" on public.progress;
create policy "progress: criar o meu" on public.progress
  for insert with check (auth.uid() = user_id);

drop policy if exists "progress: atualizar o meu" on public.progress;
create policy "progress: atualizar o meu" on public.progress
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
