begin;

-- Evidence is append-only for the application. Score is NULL for self-assessment.
create table public.attempts (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users on delete cascade,
    question_id uuid not null,
    question_version_id uuid not null references public.questions,
    response jsonb not null,
    is_correct boolean,
    self_rating text check (self_rating in ('mastered', 'review')),
    attempted_at timestamptz not null default now(),
    foreign key (question_version_id, question_id) references public.content_versions (id, item_id),
    check (self_rating is null or is_correct is null),
    unique (id, user_id, question_id)
);
create index attempts_by_user_time on public.attempts (user_id, attempted_at desc);
create index attempts_by_user_question on public.attempts (user_id, question_id, attempted_at desc);
create index attempts_by_version on public.attempts (question_version_id);

create table public.mistakes (
    user_id uuid not null references auth.users on delete cascade,
    question_id uuid not null,
    kind public.content_kind generated always as ('question'::public.content_kind) stored,
    last_attempt_id uuid,
    added_at timestamptz not null default now(),
    mastered_at timestamptz,
    foreign key (question_id, kind) references public.content_items (id, kind),
    foreign key (last_attempt_id, user_id, question_id) references public.attempts (id, user_id, question_id),
    primary key (user_id, question_id)
);
create index mistakes_due on public.mistakes (user_id, added_at desc) where mastered_at is null;
create index mistakes_by_attempt on public.mistakes (last_attempt_id);

create table public.favorites (
    user_id uuid not null references auth.users on delete cascade,
    question_id uuid not null,
    kind public.content_kind generated always as ('question'::public.content_kind) stored,
    added_at timestamptz not null default now(),
    foreign key (question_id, kind) references public.content_items (id, kind),
    primary key (user_id, question_id)
);

create table public.learning_progress (
    user_id uuid not null references auth.users on delete cascade,
    knowledge_id uuid not null,
    kind public.content_kind generated always as ('knowledge'::public.content_kind) stored,
    last_seen_at timestamptz not null default now(),
    completed_at timestamptz,
    foreign key (knowledge_id, kind) references public.content_items (id, kind),
    primary key (user_id, knowledge_id)
);

do $$
declare
    rel text;
begin
    foreach rel in array array['attempts','mistakes','favorites','learning_progress'] loop
        execute format('alter table public.%I enable row level security', rel);
        execute format('revoke all on public.%I from public, anon, authenticated, service_role', rel);
        execute format('grant select, insert on public.%I to service_role', rel);
        execute format('grant select on public.%I to authenticated', rel);
        execute format('create policy own_rows on public.%I for select to authenticated
                        using (user_id = (select auth.uid()))', rel);
    end loop;
end $$;

-- Trusted server grades answers and updates mistakes atomically.
grant update (self_rating) on public.attempts to service_role;
grant update, delete on public.mistakes, public.learning_progress, public.favorites to service_role;

grant insert (user_id, question_id), delete on public.favorites to authenticated;
create policy save_favorite on public.favorites for insert to authenticated with check (
    user_id = (select auth.uid()) and exists (select from public.content_items i where i.id = question_id)
);
create policy remove_favorite on public.favorites for delete to authenticated using (user_id = (select auth.uid()));

grant insert (user_id, knowledge_id, completed_at), update (completed_at, last_seen_at)
    on public.learning_progress to authenticated;
create policy record_progress on public.learning_progress for insert to authenticated with check (
    user_id = (select auth.uid()) and exists (select from public.content_items i where i.id = knowledge_id)
);
create policy change_progress on public.learning_progress for update to authenticated
    using (user_id = (select auth.uid())) with check (
        user_id = (select auth.uid()) and exists (select from public.content_items i where i.id = knowledge_id)
    );

commit;
