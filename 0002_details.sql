-- additions only; run after 0001
create table student_details(user_id uuid primary key default auth.uid() references profiles on delete cascade, school_level text check(length(school_level)<=60), interests text check(length(interests)<=300), skills text check(length(skills)<=300));
alter table student_details enable row level security;
revoke all on student_details from anon, authenticated;
grant select, insert(school_level,interests,skills), update(school_level,interests,skills) on student_details to authenticated;
create policy own on student_details for all using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy adm on student_details for select using(is_admin());
alter table initiatives add column eligibility text not null default '', add column duration text not null default '', add column requirements text not null default '';
create function participant_count(i uuid) returns int language sql stable security definer set search_path=public as $$
 select count(*)::int from student_applications a join opportunities o on o.id=a.opportunity_id join initiatives n on n.id=o.initiative_id where n.id=i and n.status='published' and a.status='accepted' $$;
