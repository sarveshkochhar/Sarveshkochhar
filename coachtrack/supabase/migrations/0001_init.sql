-- CoachTrack MVP schema
-- Single-institute pilot, but every table carries teacher_id / institute-scoped
-- foreign keys so a later multi-tenant migration is additive (add an
-- institutes table + institute_id column) rather than a rewrite.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- batches
-- ---------------------------------------------------------------------------
create table if not exists public.batches (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  subject text not null,
  schedule text, -- free text for MVP, e.g. "Mon/Wed/Fri 5-7pm"
  fee_overdue_grace_days int not null default 3, -- configurable N-day grace period
  created_at timestamptz not null default now()
);

create index if not exists batches_teacher_id_idx on public.batches (teacher_id);

-- ---------------------------------------------------------------------------
-- students
-- ---------------------------------------------------------------------------
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references public.batches (id) on delete cascade,
  name text not null,
  parent_name text not null,
  parent_phone text not null,
  created_at timestamptz not null default now()
);

create index if not exists students_batch_id_idx on public.students (batch_id);

-- ---------------------------------------------------------------------------
-- fees
-- ---------------------------------------------------------------------------
create type public.fee_status as enum ('pending', 'paid', 'overdue');

create table if not exists public.fees (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  amount numeric(10, 2) not null,
  due_date date not null,
  status public.fee_status not null default 'pending',
  paid_date date,
  created_at timestamptz not null default now()
);

create index if not exists fees_student_id_idx on public.fees (student_id);
create index if not exists fees_status_idx on public.fees (status);

-- ---------------------------------------------------------------------------
-- attendance
-- ---------------------------------------------------------------------------
create type public.attendance_status as enum ('present', 'absent');

create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  date date not null,
  status public.attendance_status not null,
  created_at timestamptz not null default now(),
  unique (student_id, date)
);

create index if not exists attendance_student_id_idx on public.attendance (student_id);
create index if not exists attendance_date_idx on public.attendance (date);

-- ---------------------------------------------------------------------------
-- test_scores
-- ---------------------------------------------------------------------------
create table if not exists public.test_scores (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  test_name text not null,
  score numeric(6, 2) not null,
  total_marks numeric(6, 2) not null,
  date date not null default current_date,
  created_at timestamptz not null default now()
);

create index if not exists test_scores_student_id_idx on public.test_scores (student_id);

-- ---------------------------------------------------------------------------
-- parent_links -- unguessable token per student for the no-login parent view
-- ---------------------------------------------------------------------------
create table if not exists public.parent_links (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  token uuid not null default gen_random_uuid() unique,
  created_at timestamptz not null default now()
);

create index if not exists parent_links_student_id_idx on public.parent_links (student_id);
create index if not exists parent_links_token_idx on public.parent_links (token);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- Teacher can only see/manage rows that belong (via batch -> teacher_id) to
-- them. Parent view never touches these RLS-protected tables from the
-- client; it goes through a server route using the service role, keyed by
-- an unguessable token, so no RLS policy for anonymous/parent access exists.
-- ---------------------------------------------------------------------------
alter table public.batches enable row level security;
alter table public.students enable row level security;
alter table public.fees enable row level security;
alter table public.attendance enable row level security;
alter table public.test_scores enable row level security;
alter table public.parent_links enable row level security;

create policy "teacher manages own batches"
  on public.batches
  for all
  using (auth.uid() = teacher_id)
  with check (auth.uid() = teacher_id);

create policy "teacher manages own students"
  on public.students
  for all
  using (
    exists (
      select 1 from public.batches b
      where b.id = students.batch_id and b.teacher_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.batches b
      where b.id = students.batch_id and b.teacher_id = auth.uid()
    )
  );

create policy "teacher manages own fees"
  on public.fees
  for all
  using (
    exists (
      select 1 from public.students s
      join public.batches b on b.id = s.batch_id
      where s.id = fees.student_id and b.teacher_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.students s
      join public.batches b on b.id = s.batch_id
      where s.id = fees.student_id and b.teacher_id = auth.uid()
    )
  );

create policy "teacher manages own attendance"
  on public.attendance
  for all
  using (
    exists (
      select 1 from public.students s
      join public.batches b on b.id = s.batch_id
      where s.id = attendance.student_id and b.teacher_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.students s
      join public.batches b on b.id = s.batch_id
      where s.id = attendance.student_id and b.teacher_id = auth.uid()
    )
  );

create policy "teacher manages own test scores"
  on public.test_scores
  for all
  using (
    exists (
      select 1 from public.students s
      join public.batches b on b.id = s.batch_id
      where s.id = test_scores.student_id and b.teacher_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.students s
      join public.batches b on b.id = s.batch_id
      where s.id = test_scores.student_id and b.teacher_id = auth.uid()
    )
  );

create policy "teacher manages own parent links"
  on public.parent_links
  for all
  using (
    exists (
      select 1 from public.students s
      join public.batches b on b.id = s.batch_id
      where s.id = parent_links.student_id and b.teacher_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.students s
      join public.batches b on b.id = s.batch_id
      where s.id = parent_links.student_id and b.teacher_id = auth.uid()
    )
  );

-- ---------------------------------------------------------------------------
-- Helper: mark fees overdue based on each batch's grace period.
-- Called from the app on read paths; also safe to run as a scheduled job.
-- ---------------------------------------------------------------------------
create or replace function public.refresh_overdue_fees()
returns void
language sql
as $$
  update public.fees f
  set status = 'overdue'
  from public.students s
  join public.batches b on b.id = s.batch_id
  where f.student_id = s.id
    and f.status = 'pending'
    and f.due_date < (current_date - b.fee_overdue_grace_days);
$$;
