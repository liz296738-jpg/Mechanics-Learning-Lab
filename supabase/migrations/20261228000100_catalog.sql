-- Apply migrations in order in a Supabase project. Do not seed real teaching material.
begin;

create type public.content_kind as enum ('knowledge', 'question', 'paper');
create type public.review_state as enum ('draft', 'in_review', 'rejected', 'published', 'withdrawn');
create type public.question_kind as enum ('single', 'multiple', 'boolean', 'blank', 'short', 'drawing', 'calculation');

create table public.profiles (
    user_id uuid primary key references auth.users(id) on delete cascade,
    display_name text not null check (char_length(display_name) between 1 and 80),
    role text not null default 'student' check (role in ('student', 'editor', 'reviewer', 'admin'))
);

-- Catalog data is public metadata. Draft lessons and manuscript files never belong here.
create table public.schools (
    id uuid primary key default gen_random_uuid(),
    code text not null unique,
    name text not null
);
create table public.study_projects (
    id uuid primary key default gen_random_uuid(),
    school_id uuid not null references public.schools,
    slug text not null,
    name text not null,
    unique (school_id, slug)
);
create table public.exam_subjects (
    id uuid primary key default gen_random_uuid(),
    project_id uuid not null references public.study_projects,
    code text not null,
    name text not null,
    unique (project_id, code)
);
create table public.courses (
    id uuid primary key default gen_random_uuid(),
    slug text not null unique,
    name text not null
);
create table public.subject_courses (
    subject_id uuid not null references public.exam_subjects,
    course_id uuid not null references public.courses,
    primary key (subject_id, course_id)
);
create index subject_courses_by_course on public.subject_courses (course_id);
create table public.textbooks (
    id uuid primary key default gen_random_uuid(),
    title text not null,
    edition text not null,
    authors text not null,
    isbn text unique
);
create table public.course_textbooks (
    course_id uuid not null references public.courses,
    textbook_id uuid not null references public.textbooks,
    primary key (course_id, textbook_id)
);
create index course_textbooks_by_book on public.course_textbooks (textbook_id);
create table public.chapters (
    id uuid primary key default gen_random_uuid(),
    course_id uuid not null references public.courses,
    slug text not null,
    summary text,
    title text not null,
    position integer not null check (position > 0),
    unique (course_id, slug),
    unique (course_id, position)
);
create table public.content_sources (
    id uuid primary key default gen_random_uuid(),
    citation text not null check (btrim(citation) <> ''),
    source_type text not null check (source_type in ('original', 'textbook', 'handout', 'exam', 'other')),
    textbook_id uuid references public.textbooks,
    rights text not null default 'unverified' check (rights in ('unverified', 'original', 'authorized', 'revoked')),
    check (rights <> 'original' or source_type = 'original')
);
create index sources_by_book on public.content_sources (textbook_id);

-- A stable item survives revisions, while a version is the unit of review and publication.
create table public.content_items (
    id uuid primary key default gen_random_uuid(),
    external_key text not null unique check (btrim(external_key) <> ''),
    kind public.content_kind not null,
    unique (id, kind)
);
create table public.content_versions (
    id uuid primary key default gen_random_uuid(),
    item_id uuid not null,
    kind public.content_kind not null,
    version_no integer not null check (version_no > 0),
    title text not null check (btrim(title) <> ''),
    body_md text not null,
    figure_key text,
    source_id uuid not null references public.content_sources,
    source_locator text,
    ai_assisted boolean not null default false,
    author_id uuid not null references public.profiles,
    status public.review_state not null default 'draft',
    created_at timestamptz not null default now(),
    published_at timestamptz,
    foreign key (item_id, kind) references public.content_items (id, kind),
    unique (item_id, version_no),
    unique (id, kind),
    unique (id, item_id)
);
create unique index one_live_version on public.content_versions (item_id) where status = 'published';
create index versions_by_source on public.content_versions (source_id);
create index versions_by_author on public.content_versions (author_id);
create index versions_by_state on public.content_versions (status, kind, created_at desc);

create table public.knowledge_points (
    version_id uuid primary key,
    kind public.content_kind generated always as ('knowledge'::public.content_kind) stored,
    chapter_id uuid not null references public.chapters,
    position integer not null check (position > 0),
    summary text not null,
    formula_latex text,
    applicability text,
    example_md text,
    solution_steps text[],
    common_error_md text,
    check (formula_latex is null or nullif(btrim(applicability), '') is not null),
    foreign key (version_id, kind) references public.content_versions (id, kind)
);
create index knowledge_in_chapter on public.knowledge_points (chapter_id, position);
create table public.questions (
    version_id uuid primary key,
    kind public.content_kind generated always as ('question'::public.content_kind) stored,
    question_type public.question_kind not null,
    difficulty text not null check (difficulty in ('easy', 'medium', 'hard')),
    options jsonb not null default '[]',
    default_points numeric(6,2) not null check (default_points > 0),
    foreign key (version_id, kind) references public.content_versions (id, kind),
    check (jsonb_typeof(options) = 'array'),
    check (case when question_type in ('single','multiple') then jsonb_array_length(options) between 2 and 8
                when question_type = 'boolean' then options = '["正确","错误"]'::jsonb
                else jsonb_array_length(options) = 0 end)
);
create index questions_by_type on public.questions (question_type, difficulty);
create table public.question_knowledge_points (
    version_id uuid not null references public.questions,
    knowledge_id uuid not null,
    kind public.content_kind generated always as ('knowledge'::public.content_kind) stored,
    foreign key (knowledge_id, kind) references public.content_items (id, kind),
    primary key (version_id, knowledge_id)
);
create index questions_by_knowledge on public.question_knowledge_points (knowledge_id);
create table public.answers (
    version_id uuid primary key references public.questions,
    answer jsonb not null check (jsonb_typeof(answer) = 'array' and jsonb_array_length(answer) between 1 and 8),
    explanation_md text not null check (btrim(explanation_md) <> '')
);
create table public.exam_papers (
    version_id uuid primary key,
    kind public.content_kind generated always as ('paper'::public.content_kind) stored,
    subject_id uuid not null references public.exam_subjects,
    exam_year smallint not null check (exam_year between 1000 and 9999),
    section text,
    foreign key (version_id, kind) references public.content_versions (id, kind)
);
create index papers_by_subject_year on public.exam_papers (subject_id, exam_year desc);
create table public.paper_questions (
    version_id uuid not null references public.exam_papers,
    question_version_id uuid not null references public.questions,
    position integer not null check (position > 0),
    points numeric(6,2) not null check (points >= 0),
    primary key (version_id, question_version_id),
    unique (version_id, position)
);
create index papers_by_question on public.paper_questions (question_version_id);
create table public.content_reviews (
    version_id uuid primary key references public.content_versions,
    reviewer_id uuid not null references public.profiles,
    decision text not null check (decision in ('approved', 'rejected')),
    notes text not null check (btrim(notes) <> ''),
    reviewed_at timestamptz not null default now()
);
create index reviews_by_reviewer on public.content_reviews (reviewer_id);

-- Close access before committing even if the next migration is delayed.
do $$
declare
    rel text;
begin
    foreach rel in array array[
        'profiles', 'schools', 'study_projects', 'exam_subjects', 'courses',
        'subject_courses', 'textbooks', 'course_textbooks', 'chapters', 'content_sources',
        'content_items', 'content_versions', 'knowledge_points', 'questions',
        'question_knowledge_points', 'answers', 'exam_papers', 'paper_questions', 'content_reviews'
    ] loop
        execute format('alter table public.%I enable row level security', rel);
        execute format('revoke all on table public.%I from public, anon, authenticated, service_role', rel);
    end loop;
end $$;
commit;
