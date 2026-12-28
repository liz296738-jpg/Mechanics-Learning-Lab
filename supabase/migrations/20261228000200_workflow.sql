begin;

-- Only triggers use this schema. No elevated security-definer function is exposed.
create schema mechanics_internal;
revoke all on schema mechanics_internal from public, anon, authenticated;

create function mechanics_internal.guard_version() returns trigger
language plpgsql set search_path = '' as $$
declare
    result text;
begin
    if tg_op = 'INSERT' then
        if new.status <> 'draft' or new.published_at is not null then
            raise exception 'New versions must be drafts';
        end if;
        if not exists (select from public.profiles where user_id = new.author_id and role in ('editor','admin')) then
            raise exception 'An editor or admin must own the draft';
        end if;
        return new;
    end if;

    if (new.id, new.item_id, new.kind, new.version_no, new.author_id, new.created_at, new.published_at)
       is distinct from
       (old.id, old.item_id, old.kind, old.version_no, old.author_id, old.created_at, old.published_at) then
        raise exception 'Version identity and audit fields are immutable';
    end if;

    if old.status = 'draft' then
        if new.status in ('draft','in_review') then
            return new;
        end if;
    elsif (to_jsonb(new) - 'status') is distinct from (to_jsonb(old) - 'status') then
        raise exception 'Submitted versions are immutable';
    elsif old.status = 'published' and new.status = 'withdrawn' then
        return new;
    elsif old.status = 'in_review' then
        select decision into result from public.content_reviews where version_id = new.id;
        if new.status = 'rejected' and result = 'rejected' then
            return new;
        end if;
        if new.status = 'published' and result = 'approved' then
            if not exists (select from public.content_sources where id = new.source_id and rights in ('original','authorized')) then
                raise exception 'Publication requires verified rights';
            end if;
            case new.kind
                when 'knowledge' then
                    if not exists (select from public.knowledge_points where version_id = new.id) then
                        raise exception 'Missing knowledge point';
                    end if;
                when 'question' then
                    if not exists (select from public.answers where version_id = new.id)
                       or not exists (select from public.question_knowledge_points where version_id = new.id) then
                        raise exception 'Missing answer or knowledge link';
                    end if;
                when 'paper' then
                    if not exists (select from public.paper_questions where version_id = new.id) or exists (
                        select from public.paper_questions pq
                        join public.content_versions q on q.id = pq.question_version_id
                        join public.content_sources s on s.id = q.source_id
                        where pq.version_id = new.id and (q.status <> 'published' or s.rights not in ('original','authorized'))
                    ) then
                        raise exception 'A published paper requires published questions';
                    end if;
            end case;
            new.published_at := now();
            return new;
        end if;
    end if;
    raise exception 'Invalid transition or missing review';
end $$;
create trigger guard_version before insert or update on public.content_versions
    for each row execute function mechanics_internal.guard_version();

create function mechanics_internal.guard_review() returns trigger
language plpgsql set search_path = '' as $$
begin
    perform 1 from public.content_versions
        where id = new.version_id and status = 'in_review' and author_id <> new.reviewer_id for update;
    if not found or not exists (
        select from public.profiles where user_id = new.reviewer_id and role in ('reviewer','admin')
    ) then
        raise exception 'A different reviewer or admin must review a submitted version';
    end if;
    new.reviewed_at := now();
    return new;
end $$;
create trigger guard_review before insert on public.content_reviews
    for each row execute function mechanics_internal.guard_review();

-- Lock the parent as well, so submitting a draft and editing its answer cannot race.
create function mechanics_internal.only_draft() returns trigger
language plpgsql set search_path = '' as $$
declare
    parent_id uuid;
begin
    if tg_op = 'UPDATE' and new.version_id <> old.version_id then
        raise exception 'Cannot reassign a version';
    end if;
    parent_id := case when tg_op = 'DELETE' then old.version_id else new.version_id end;
    perform 1 from public.content_versions where id = parent_id and status = 'draft' for update;
    if not found then
        raise exception 'Only draft details can be changed';
    end if;
    if tg_op = 'DELETE' then
        return old;
    end if;
    return new;
end $$;

do $$
declare
    rel text;
begin
    foreach rel in array array[
        'knowledge_points', 'questions', 'question_knowledge_points', 'answers', 'exam_papers', 'paper_questions'
    ] loop
        execute format('create trigger require_draft before insert or update or delete on public.%I
                        for each row execute function mechanics_internal.only_draft()', rel);
        execute format('grant select, insert, update, delete on public.%I to service_role', rel);
    end loop;
    foreach rel in array array[
        'schools', 'study_projects', 'exam_subjects', 'courses', 'subject_courses',
        'textbooks', 'course_textbooks', 'chapters'
    ] loop
        execute format('grant select, insert, update, delete on public.%I to service_role', rel);
        execute format('grant select on public.%I to anon, authenticated', rel);
        execute format('create policy catalog_read on public.%I for select to anon, authenticated using (true)', rel);
    end loop;
end $$;

grant select, insert, update on public.profiles, public.content_versions to service_role;
grant select, insert on public.content_reviews, public.content_items, public.content_sources to service_role;
grant update (rights) on public.content_sources to service_role;
grant select on public.profiles to authenticated;
create policy own_profile on public.profiles for select to authenticated using (user_id = (select auth.uid()));

-- Keep author IDs and audit records private even when the version is publicly visible.
grant select (id, item_id, kind, version_no, title, body_md, figure_key, source_id, source_locator,
              ai_assisted, status, published_at) on public.content_versions to anon, authenticated;
grant select on public.content_sources, public.content_items, public.knowledge_points, public.questions,
    public.exam_papers, public.question_knowledge_points, public.paper_questions to anon, authenticated;
create policy cited_sources on public.content_sources for select to anon, authenticated
    using (rights in ('original','authorized'));
create policy live_versions on public.content_versions for select to anon, authenticated
    using (status = 'published' and exists (select from public.content_sources s where s.id = source_id));
create policy live_items on public.content_items for select to anon, authenticated
    using (exists (select from public.content_versions v where v.item_id = content_items.id));
create policy live_knowledge on public.knowledge_points for select to anon, authenticated
    using (exists (select from public.content_versions v where v.id = version_id));
create policy live_questions on public.questions for select to anon, authenticated
    using (exists (select from public.content_versions v where v.id = version_id));
create policy live_papers on public.exam_papers for select to anon, authenticated
    using (exists (select from public.content_versions v where v.id = version_id));
create policy live_topic_links on public.question_knowledge_points for select to anon, authenticated
    using (exists (select from public.content_versions v where v.id = version_id)
       and exists (select from public.content_items i where i.id = knowledge_id));
create policy live_paper_links on public.paper_questions for select to anon, authenticated
    using (exists (select from public.content_versions v where v.id = version_id)
       and exists (select from public.content_versions v where v.id = question_version_id));

commit;
