-- Published portfolio websites (gigwise /p/<slug>).
-- One row per published portfolio. `document` is the validated Portfolio JSON
-- (src/lib/portfolio/schema.ts) as it was when the owner pressed Publish; the
-- owner's working draft is separate, so editing never changes the live site.

create table public.portfolio_sites (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users (id) on delete cascade,
  -- The portfolio's own id from the editor (stable across publishes).
  portfolio_key text not null check (char_length(portfolio_key) between 1 and 60),
  slug          text not null unique
                check (slug ~ '^[a-z0-9](?:[a-z0-9-]{1,58}[a-z0-9])?$'),
  document      jsonb not null check (octet_length(document::text) <= 5000000),
  published_at  timestamptz not null default now(),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (user_id, portfolio_key)
);

create index portfolio_sites_user_idx on public.portfolio_sites (user_id);

create trigger portfolio_sites_set_updated_at
  before update on public.portfolio_sites
  for each row execute function public.set_updated_at();

alter table public.portfolio_sites enable row level security;

-- Published sites are public by definition.
create policy "published sites are public" on public.portfolio_sites
  for select to anon, authenticated using (true);

-- Owners publish, republish and unpublish their own sites only.
create policy "owner inserts" on public.portfolio_sites
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "owner updates" on public.portfolio_sites
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "owner deletes" on public.portfolio_sites
  for delete to authenticated using (user_id = (select auth.uid()));
