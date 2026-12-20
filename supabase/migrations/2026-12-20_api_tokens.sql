-- Tokens for the agent API (supabase/functions/agent).
--
-- An agent cannot do a Google sign-in, so it carries a token instead. The
-- token is made in the browser, shown once, and only its SHA-256 is stored:
-- a leaked table gives nobody a usable token. The function looks the hash up
-- with the service role and acts as the token's owner, and nothing else.
--
-- Only adds: safe to run while any version of the app is live.

create table if not exists public.api_tokens (
  id            uuid primary key default gen_random_uuid(),
  owner         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name          text not null default 'Agent',
  hash          text not null unique,          -- hex SHA-256 of the token
  created_at    timestamptz not null default now(),
  last_used_at  timestamptz
);

create index if not exists api_tokens_owner on public.api_tokens (owner, created_at desc);

alter table public.api_tokens enable row level security;

drop policy if exists tokens_read_own   on public.api_tokens;
drop policy if exists tokens_insert_own on public.api_tokens;
drop policy if exists tokens_delete_own on public.api_tokens;

create policy tokens_read_own   on public.api_tokens for select using (owner = auth.uid());
create policy tokens_insert_own on public.api_tokens for insert with check (owner = auth.uid());
create policy tokens_delete_own on public.api_tokens for delete using (owner = auth.uid());

-- no update grant: last_used_at is written by the function alone
grant select, insert, delete on public.api_tokens to authenticated;
