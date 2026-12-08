create type public.training_method as enum ('online','offline','hybrid');
create type public.module_group as enum ('basic','core','supporting');
create type public.registration_status as enum ('new','contacted','confirmed','cancelled');
create type public.registration_source as enum ('detail','wizard');
create extension if not exists moddatetime with schema extensions;

create table public.categories (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null unique);

create table public.trainings (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null check (char_length(title) between 3 and 200),
  category_slug text not null references public.categories (slug) on update cascade,
  method public.training_method not null,
  is_certified boolean not null,
  certification_note text,
  description text not null,
  requirements text[] not null default '{}',
  facilities text[] not null default '{}',
  learning_methods text[] not null default '{}',
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, method));
create index on public.trainings (category_slug);

create table public.schedules (
  id uuid primary key default gen_random_uuid(),
  training_id uuid not null,
  method public.training_method not null,
  start_date date not null,
  end_date date not null,
  venue text,
  city text check (city is null or btrim(city) <> ''),
  created_at timestamptz not null default now(),
  foreign key (training_id, method) references public.trainings (id, method)
    on update cascade on delete cascade,
  check (end_date >= start_date),
  check ((method = 'online') = (city is null)),
  unique (id, training_id));
create index on public.schedules (training_id, start_date);

create table public.training_modules (
  id uuid primary key default gen_random_uuid(),
  training_id uuid not null references public.trainings (id) on delete cascade,
  module_group public.module_group not null,
  position smallint not null,
  title text not null,
  hours smallint not null check (hours > 0),
  unique (training_id, module_group, position));

create table public.registrations (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null unique,
  source public.registration_source not null,
  training_id uuid references public.trainings (id),
  schedule_id uuid,
  training_title text not null check (char_length(training_title) between 3 and 200),
  participant_count int check (participant_count between 1 and 1000),
  company_name text not null check (char_length(company_name) between 2 and 200),
  full_name text not null check (char_length(full_name) between 2 and 120),
  job_title text check (char_length(job_title) <= 120),
  email text not null check (char_length(email) <= 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone text not null check (phone ~ '^\+62[1-9][0-9]{7,11}$'),
  message text check (char_length(message) <= 2000),
  status public.registration_status not null default 'new',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  search_text text generated always as
    (lower(full_name || ' ' || company_name || ' ' || email || ' ' || training_title)) stored,
  foreign key (schedule_id, training_id) references public.schedules (id, training_id),
  check (schedule_id is null or training_id is not null));
create index on public.registrations (created_at desc);
create index on public.registrations (training_id);
create index on public.registrations (schedule_id, training_id);

create trigger set_updated_at before update on public.trainings
  for each row execute procedure extensions.moddatetime (updated_at);
create trigger set_updated_at before update on public.registrations
  for each row execute procedure extensions.moddatetime (updated_at);

create view public.available_schedules with (security_invoker = true) as
  select * from public.schedules
  where start_date >= (now() at time zone 'Asia/Jakarta')::date;

create function public.search_trainings(
  p_certified boolean default null, p_q text default null, p_category text default null,
  p_method public.training_method default null, p_city text default null,
  p_sort text default 'upcoming', p_page int default 1, p_page_size int default 12)
returns table (id uuid, slug text, title text, method public.training_method, is_certified boolean,
  category_slug text, category_name text, next_schedule_id uuid, next_start_date date,
  next_end_date date, next_city text, total_count bigint)
language sql stable set search_path = '' as $$
  select t.id, t.slug, t.title, t.method, t.is_certified, c.slug, c.name,
         s.id, s.start_date, s.end_date, s.city, count(*) over ()
  from public.trainings t
  join public.categories c on c.slug = t.category_slug
  left join lateral (
    select a.id, a.start_date, a.end_date, a.city from public.available_schedules a
    where a.training_id = t.id and (p_city is null or a.city = p_city)
    order by a.start_date, a.id limit 1) s on true
  where t.is_published
    and (p_certified is null or t.is_certified = p_certified)
    and (coalesce(btrim(p_q), '') = ''
         or strpos(lower(t.title), lower(btrim(p_q))) > 0
         or strpos(lower(c.name), lower(btrim(p_q))) > 0)
    and (p_category is null or t.category_slug = p_category)
    and (p_method is null or t.method = p_method)
    and (p_city is null or s.id is not null)
  order by case when p_sort = 'upcoming' then s.start_date end nulls last,
           case when p_sort = 'newest' then t.created_at end desc nulls last,
           t.title, t.id
  limit least(greatest(p_page_size, 1), 48)
  offset (greatest(p_page, 1) - 1) * least(greatest(p_page_size, 1), 48)
$$;

alter table public.categories enable row level security;
alter table public.trainings enable row level security;
alter table public.schedules enable row level security;
alter table public.training_modules enable row level security;
alter table public.registrations enable row level security;
create policy "public read" on public.categories for select to anon, authenticated using (true);
create policy "published only" on public.trainings for select to anon, authenticated using (is_published);
create policy "of published training" on public.schedules for select to anon, authenticated
  using (exists (select 1 from public.trainings t where t.id = schedules.training_id and t.is_published));
create policy "of published training" on public.training_modules for select to anon, authenticated
  using (exists (select 1 from public.trainings t where t.id = training_modules.training_id and t.is_published));
create policy "anyone submits" on public.registrations for insert to anon, authenticated with check (true);
create policy "admin reads" on public.registrations for select to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');
create policy "admin updates" on public.registrations for update to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

revoke all on all tables in schema public from anon, authenticated;
grant select on public.categories, public.trainings, public.schedules, public.training_modules,
  public.available_schedules to anon, authenticated;
grant insert (submission_id, source, training_id, schedule_id, training_title, participant_count,
  company_name, full_name, job_title, email, phone, message)
  on public.registrations to anon, authenticated;
grant select, update (status) on public.registrations to authenticated;

alter publication supabase_realtime add table public.registrations;
