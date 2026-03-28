-- Match Day schema

-- Checklists (one per match day session)
create table public.checklists (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  fixture_id text,
  fixture_label text not null default 'Match Day',
  match_date timestamptz,
  created_at timestamptz default now() not null
);

alter table public.checklists enable row level security;

create policy "Users can manage their own checklists"
  on public.checklists for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Tasks (belong to a checklist)
create table public.tasks (
  id uuid default gen_random_uuid() primary key,
  checklist_id uuid references public.checklists(id) on delete cascade not null,
  category text not null,
  name text not null,
  time_note text,
  is_completed boolean default false not null,
  sort_order integer default 0 not null,
  created_at timestamptz default now() not null
);

alter table public.tasks enable row level security;

create policy "Users can manage tasks on their checklists"
  on public.tasks for all
  using (
    checklist_id in (select id from public.checklists where user_id = auth.uid())
  )
  with check (
    checklist_id in (select id from public.checklists where user_id = auth.uid())
  );

-- Templates
create table public.templates (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  created_at timestamptz default now() not null
);

alter table public.templates enable row level security;

create policy "Users can manage their own templates"
  on public.templates for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Template tasks
create table public.template_tasks (
  id uuid default gen_random_uuid() primary key,
  template_id uuid references public.templates(id) on delete cascade not null,
  category text not null,
  name text not null,
  time_note text,
  sort_order integer default 0 not null
);

alter table public.template_tasks enable row level security;

create policy "Users can manage tasks on their templates"
  on public.template_tasks for all
  using (
    template_id in (select id from public.templates where user_id = auth.uid())
  )
  with check (
    template_id in (select id from public.templates where user_id = auth.uid())
  );

-- Indexes for performance
create index idx_checklists_user_id on public.checklists(user_id);
create index idx_checklists_created_at on public.checklists(created_at);
create index idx_tasks_checklist_id on public.tasks(checklist_id);
create index idx_tasks_sort_order on public.tasks(sort_order);
create index idx_templates_user_id on public.templates(user_id);
create index idx_template_tasks_template_id on public.template_tasks(template_id);
