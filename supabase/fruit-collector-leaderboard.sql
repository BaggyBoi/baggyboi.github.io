create table if not exists public.fruit_collector_leaderboard (
  player_id uuid primary key,
  username text not null check (char_length(btrim(username)) between 1 and 24),
  score integer not null check (score between 1 and 1000000),
  achieved_at timestamptz not null default now()
);

alter table public.fruit_collector_leaderboard enable row level security;

grant usage on schema public to anon;
revoke all on table public.fruit_collector_leaderboard from PUBLIC, anon, authenticated;
grant select (username, score, achieved_at)
  on table public.fruit_collector_leaderboard
  to anon;

drop policy if exists "Anyone can read Fruit Collector scores"
  on public.fruit_collector_leaderboard;

create policy "Anyone can read Fruit Collector scores"
  on public.fruit_collector_leaderboard
  for select
  to anon
  using (true);

create or replace function public.submit_fruit_collector_score(
  p_player_id uuid,
  p_username text,
  p_score integer
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_player_id is null
    or p_username is null
    or char_length(btrim(p_username)) not between 1 and 24
    or p_score is null
    or p_score not between 1 and 1000000 then
    raise exception 'Invalid Fruit Collector score submission';
  end if;

  insert into public.fruit_collector_leaderboard (
    player_id,
    username,
    score,
    achieved_at
  )
  values (
    p_player_id,
    btrim(p_username),
    p_score,
    now()
  )
  on conflict (player_id) do update
  set
    username = excluded.username,
    score = greatest(
      public.fruit_collector_leaderboard.score,
      excluded.score
    ),
    achieved_at = case
      when excluded.score > public.fruit_collector_leaderboard.score then now()
      else public.fruit_collector_leaderboard.achieved_at
    end;
end;
$$;

revoke all on function public.submit_fruit_collector_score(uuid, text, integer)
  from PUBLIC, anon, authenticated;
grant execute on function public.submit_fruit_collector_score(uuid, text, integer)
  to anon;
