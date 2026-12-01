create table if not exists public.guest_sessions (
  session_hash text primary key check (length(session_hash) = 64),
  question_count integer not null default 0 check (question_count >= 0),
  match_count integer not null default 0 check (match_count >= 0),
  match_day date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists public.visitors (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  name text not null,
  title text,
  first_session_hash text not null,
  verified_at timestamptz not null default now()
);

create table if not exists public.interactions (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('question', 'match')),
  session_hash text not null,
  user_id uuid references auth.users(id) on delete set null,
  question text not null,
  answer text not null,
  source_ids text[] not null default '{}',
  language text not null check (language in ('ja', 'en')),
  remote text check (remote in ('yes', 'no', 'unknown'))
);

create index if not exists interactions_created_idx on public.interactions (created_at desc);
create index if not exists interactions_session_idx on public.interactions (session_hash);

alter table public.guest_sessions enable row level security;
alter table public.visitors enable row level security;
alter table public.interactions enable row level security;

create or replace function public.claim_guest_question(p_session_hash text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  if length(p_session_hash) <> 64 then raise exception 'invalid session'; end if;
  insert into guest_sessions(session_hash, question_count) values(p_session_hash, 1)
  on conflict (session_hash) do update set question_count = guest_sessions.question_count + 1
  where guest_sessions.question_count < 3
  returning question_count into n;
  return jsonb_build_object('allowed', n is not null, 'remaining', greatest(0, 3 - coalesce(n, 3)));
end $$;

create or replace function public.refund_guest_question(p_session_hash text)
returns void language sql security definer set search_path = public as $$
  update guest_sessions set question_count = greatest(0, question_count - 1) where session_hash = p_session_hash;
$$;

create or replace function public.claim_match(p_session_hash text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  if length(p_session_hash) <> 64 then raise exception 'invalid session'; end if;
  insert into guest_sessions(session_hash, match_count, match_day) values(p_session_hash, 1, current_date)
  on conflict (session_hash) do update set
    match_count = case when guest_sessions.match_day = current_date then guest_sessions.match_count + 1 else 1 end,
    match_day = current_date
  where guest_sessions.match_day <> current_date or guest_sessions.match_count < 3
  returning match_count into n;
  return jsonb_build_object('allowed', n is not null);
end $$;

revoke all on function public.claim_guest_question(text) from public, anon, authenticated;
revoke all on function public.refund_guest_question(text) from public, anon, authenticated;
revoke all on function public.claim_match(text) from public, anon, authenticated;
grant execute on function public.claim_guest_question(text) to service_role;
grant execute on function public.refund_guest_question(text) to service_role;
grant execute on function public.claim_match(text) to service_role;
