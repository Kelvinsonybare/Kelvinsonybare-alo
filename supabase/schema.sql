-- Àlọ́ test build: Supabase schema.
-- Run once in the Supabase dashboard: SQL Editor → New query → paste → Run.
-- The catalogue (books, chapters, texts) lives in packages/catalogue for the test
-- build; the database holds only what belongs to each reader. Every table has
-- row-level security, so a reader can only ever see and change their own rows.

-- Profiles ------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text,
  languages text[] not null default '{en}',
  data_saver boolean not null default true,
  wifi_only boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Library: one row per reader per book, holding the single shared position ---
create table if not exists public.library_items (
  user_id uuid not null references auth.users on delete cascade,
  book_id text not null,
  status text not null default 'reading' check (status in ('saved', 'reading', 'finished')),
  mode text not null default 'read' check (mode in ('read', 'listen', 'readalong')),
  chapter_id text,
  paragraph int not null default 0,
  sentence int not null default 0,
  audio_ms int not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, book_id)
);

-- Bookmarks ------------------------------------------------------------------
create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  book_id text not null,
  chapter_id text not null,
  paragraph int not null default 0,
  sentence int not null default 0,
  note text,
  created_at timestamptz not null default now()
);

-- Purchases: simulated in the test build, no money moves ---------------------
create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  book_id text,
  kind text not null check (kind in ('book', 'pass_month', 'pass_week')),
  amount_naira int not null,
  simulated boolean not null default true,
  created_at timestamptz not null default now()
);

-- Table access for signed-in readers ---------------------------------------------
-- Newer Supabase projects don't expose new tables automatically. Signed-in
-- readers get exactly what the app needs; row-level security below still limits
-- every row to its owner. Visitors who aren't signed in get nothing.
grant usage on schema public to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.library_items to authenticated;
grant select, insert, update, delete on public.bookmarks to authenticated;
grant select, insert on public.purchases to authenticated;

-- Row-level security -----------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.library_items enable row level security;
alter table public.bookmarks enable row level security;
alter table public.purchases enable row level security;

drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "own library" on public.library_items;
create policy "own library" on public.library_items
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "own bookmarks" on public.bookmarks;
create policy "own bookmarks" on public.bookmarks
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Purchases can be read and created by their owner, never edited or deleted.
drop policy if exists "read own purchases" on public.purchases;
create policy "read own purchases" on public.purchases
  for select using (auth.uid() = user_id);
drop policy if exists "add own simulated purchases" on public.purchases;
create policy "add own simulated purchases" on public.purchases
  for insert with check (auth.uid() = user_id and simulated = true);

-- Housekeeping -----------------------------------------------------------------
create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$ begin new.updated_at = now(); return new; end $$;

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles
  for each row execute function public.touch_updated_at();
drop trigger if exists library_touch on public.library_items;
create trigger library_touch before update on public.library_items
  for each row execute function public.touch_updated_at();

-- Create a profile row when someone signs up.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1)))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Narration audio: a public bucket for the test build (read-only to visitors).
insert into storage.buckets (id, name, public)
values ('narration', 'narration', true)
on conflict (id) do nothing;
