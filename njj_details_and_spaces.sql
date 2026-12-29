-- NJJ-Platform ONLY (project ref bwfhemkwdztfmvxpvvjz). Migration: njj_details_and_spaces
-- APPLIED to NJJ-Platform.

-- One DO block = one statement, so it all applies or nothing does.
do $mig$ begin

-- 1. Private student profile details (new table)
create table public.student_details(
  user_id uuid primary key default auth.uid() references public.profiles on delete cascade,
  school_level text check(length(school_level)<=60),
  interests text check(length(interests)<=300),
  skills text check(length(skills)<=300));
alter table public.student_details enable row level security;
revoke all on public.student_details from anon, authenticated;
grant select, insert(school_level,interests,skills), update(school_level,interests,skills)
  on public.student_details to authenticated;
create policy details_read on public.student_details for select to authenticated
  using(user_id=(select auth.uid()) or (select private.is_admin()));
create policy details_insert on public.student_details for insert to authenticated
  with check(user_id=(select auth.uid()));
create policy details_update on public.student_details for update to authenticated
  using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));

-- 2. Extra initiative fields
alter table public.initiatives
  add column eligibility text not null default '',
  add column duration text not null default '',
  add column requirements text not null default '';

-- 3. Community spaces
alter table public.community_posts
  add column space text not null default 'hall' check(space in ('hub','lab','venture','hall','global')),
  add column kind text not null default 'post' check(kind in ('post','announcement','event')),
  add column event_at timestamptz;
grant insert(space,kind,event_at) on public.community_posts to authenticated;
-- restrictive = an extra condition on top of the existing insert rule
create policy posts_official on public.community_posts as restrictive for insert to authenticated
  with check((kind='post' and event_at is null) or (select private.is_admin()));

-- 4. Join / register interest (new table)
create table public.post_interest(
  post_id uuid references public.community_posts on delete cascade,
  user_id uuid default auth.uid() references public.profiles on delete cascade,
  primary key(post_id,user_id));
create index post_interest_user_id_idx on public.post_interest(user_id);
alter table public.post_interest enable row level security;
revoke all on public.post_interest from anon, authenticated;
grant select, insert(post_id), delete on public.post_interest to authenticated;
create policy interest_read on public.post_interest for select to authenticated
  using(user_id=(select auth.uid()) or (select private.is_mod()));
create policy interest_insert on public.post_interest for insert to authenticated
  with check(user_id=(select auth.uid()) and (select private.is_active())
    and exists(select 1 from public.community_posts p where p.id=post_id and p.status='approved'));
create policy interest_delete on public.post_interest for delete to authenticated
  using(user_id=(select auth.uid()));

-- 5. Counts only, never names
create function private.interest_count(p uuid) returns int language sql stable security definer set search_path='' as $$
  select count(*)::int from public.post_interest i join public.community_posts c on c.id=i.post_id
  where c.id=p and c.status='approved' $$;
create function public.interest_count(p uuid) returns int language sql stable set search_path='' as $$
  select private.interest_count(p) $$;
create function private.participant_count(i uuid) returns int language sql stable security definer set search_path='' as $$
  select count(*)::int from public.student_applications a
  join public.opportunities o on o.id=a.opportunity_id
  join public.initiatives n on n.id=o.initiative_id
  where n.id=i and n.status='published' and a.status='accepted' $$;
create function public.participant_count(i uuid) returns int language sql stable set search_path='' as $$
  select private.participant_count(i) $$;

revoke execute on function public.interest_count(uuid), private.interest_count(uuid) from public, anon;
grant execute on function public.interest_count(uuid), private.interest_count(uuid) to authenticated;
revoke execute on function public.participant_count(uuid), private.participant_count(uuid) from public, anon;
grant execute on function public.participant_count(uuid), private.participant_count(uuid) to authenticated;
end $mig$;

/* UNDO (do not run as part of the migration; needs separate approval).
   It deletes anything saved in the new tables and columns.
drop policy posts_official on public.community_posts;
drop table public.post_interest, public.student_details;
alter table public.community_posts drop column space, drop column kind, drop column event_at;
alter table public.initiatives drop column eligibility, drop column duration, drop column requirements;
drop function public.interest_count(uuid), private.interest_count(uuid),
  public.participant_count(uuid), private.participant_count(uuid);
*/
