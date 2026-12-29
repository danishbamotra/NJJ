create type app_role as enum ('student','captain','ambassador','moderator','admin');
create type app_status as enum ('draft','submitted','under_review','accepted','declined');
create type mod_status as enum ('pending','approved','rejected','removed');

create table profiles(id uuid primary key references auth.users on delete cascade, display_name text not null check(length(display_name) between 2 and 40), created_at timestamptz not null default now());
create table user_roles(user_id uuid references profiles on delete cascade, role app_role, primary key(user_id,role));
create table suspensions(user_id uuid primary key references profiles on delete cascade, reason text not null);

create function has_role(r app_role) returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from user_roles where user_id=auth.uid() and role=r) $$;
create function is_admin() returns boolean language sql stable as $$ select public.has_role('admin') $$;
create function is_mod() returns boolean language sql stable as $$ select public.has_role('moderator') or public.has_role('admin') $$;
create function is_active() returns boolean language sql stable security definer set search_path=public as $$ select auth.uid() is not null and not exists(select 1 from suspensions where user_id=auth.uid()) $$;

create table initiatives(id uuid primary key default gen_random_uuid(), title text not null, description text not null default '', objective text not null default '', category text not null default 'awareness', status text not null default 'draft' check(status in ('draft','published','archived')));
create table initiative_updates(id uuid primary key default gen_random_uuid(), initiative_id uuid not null references initiatives on delete cascade, body text not null, created_at timestamptz default now());
create table opportunities(id uuid primary key default gen_random_uuid(), kind text not null check(kind in ('ambassador','captain','initiative','volunteer')), title text not null, requirements text not null default '', initiative_id uuid references initiatives, is_open boolean not null default false, guardian_consent_required boolean not null default true);
create table student_applications(id uuid primary key default gen_random_uuid(), user_id uuid not null default auth.uid() references profiles on delete cascade, opportunity_id uuid not null references opportunities, answers jsonb not null default '{}' check(length(answers::text)<8000), age_confirmed boolean not null default false, guardian_consent boolean not null default false, status app_status not null default 'draft', submitted_at timestamptz, unique(user_id,opportunity_id));
create table application_reviews(id uuid primary key default gen_random_uuid(), application_id uuid not null references student_applications on delete cascade, reviewer_id uuid not null default auth.uid(), note text not null, created_at timestamptz default now());
create table leader_profiles(id uuid primary key default gen_random_uuid(), kind text not null check(kind in ('captain','ambassador')), display_name text not null, role_title text, region text, bio text, photo_path text, publish_consent boolean not null default false, published boolean not null default false, check(not published or publish_consent));

create table community_posts(id uuid primary key default gen_random_uuid(), author_id uuid not null default auth.uid() references profiles on delete cascade, initiative_id uuid references initiatives, title text not null check(length(title) between 3 and 120), body text not null check(length(body) between 1 and 4000), status mod_status not null default 'pending', moderator_reason text, created_at timestamptz not null default now());
create table community_comments(id uuid primary key default gen_random_uuid(), post_id uuid not null references community_posts on delete cascade, author_id uuid not null default auth.uid() references profiles on delete cascade, body text not null check(length(body) between 1 and 1000), status mod_status not null default 'pending', moderator_reason text, created_at timestamptz not null default now());
create table community_reports(id uuid primary key default gen_random_uuid(), reporter_id uuid not null default auth.uid() references profiles, post_id uuid references community_posts on delete cascade, comment_id uuid references community_comments on delete cascade, reason text not null check(length(reason) between 3 and 1000), resolved boolean not null default false, check((post_id is null)<>(comment_id is null)));

create table academy_modules(id int primary key, title text not null, published boolean not null default false);
create table academy_lessons(id uuid primary key default gen_random_uuid(), module_id int not null references academy_modules, position int not null, title text not null, body text not null default '');
create table student_progress(user_id uuid default auth.uid() references profiles on delete cascade, lesson_id uuid references academy_lessons on delete cascade, completed_at timestamptz default now(), primary key(user_id,lesson_id));
create table scenarios(id uuid primary key default gen_random_uuid(), title text not null, content jsonb not null, published boolean not null default false);
create table notifications(id uuid primary key default gen_random_uuid(), user_id uuid not null references profiles on delete cascade, body text not null, read boolean not null default false, created_at timestamptz default now());
create table site_settings(key text primary key, value text not null);
create table audit_logs(id bigint generated always as identity primary key, actor uuid, entity text not null, entity_id text not null, detail text not null, at timestamptz default now());

create function new_user() returns trigger language plpgsql security definer set search_path=public as $$ begin
 insert into profiles(id,display_name) values(new.id,coalesce(nullif(new.raw_user_meta_data->>'display_name',''),'Student'));
 insert into user_roles values(new.id,'student'); return new; end $$;
create trigger on_signup after insert on auth.users for each row execute function new_user();

create function check_submit() returns trigger language plpgsql security definer set search_path=public as $$
declare o opportunities; begin
 if new.status='submitted' and (tg_op='INSERT' or old.status='draft') then
  select * into o from opportunities where id=new.opportunity_id;
  if not o.is_open then raise exception 'applications closed'; end if;
  if not new.age_confirmed or (o.guardian_consent_required and not new.guardian_consent) then raise exception 'consent required'; end if;
  new.submitted_at=now();
 end if; return new; end $$;
create trigger submit_rules before insert or update on student_applications for each row execute function check_submit();

create function app_changed() returns trigger language plpgsql security definer set search_path=public as $$ begin
 if tg_op='INSERT' or new.status<>old.status then
  if new.status<>'draft' then
   insert into notifications(user_id,body) values(new.user_id,'Your application is now: '||replace(new.status::text,'_',' '));
   insert into audit_logs(actor,entity,entity_id,detail) values(auth.uid(),'application',new.id::text,new.status::text);
  end if; end if; return new; end $$;
create trigger app_audit after insert or update on student_applications for each row execute function app_changed();

create function moderated() returns trigger language plpgsql security definer set search_path=public as $$ begin
 if new.status<>old.status then
  insert into audit_logs(actor,entity,entity_id,detail) values(auth.uid(),tg_table_name,new.id::text,old.status||' > '||new.status);
  insert into notifications(user_id,body) values(new.author_id,'A moderator marked your contribution: '||new.status);
 end if; return new; end $$;
create trigger post_mod after update on community_posts for each row execute function moderated();
create trigger comment_mod after update on community_comments for each row execute function moderated();

create function post_limit() returns trigger language plpgsql security definer set search_path=public as $$ begin
 if (select count(*) from community_posts where author_id=new.author_id and created_at>now()-interval '1 hour')>=5 then raise exception 'rate limit'; end if; return new; end $$;
create trigger post_rate before insert on community_posts for each row execute function post_limit();

-- deny by default, on NJJ tables only (other tables in the project are not touched)
do $$ declare t text; begin foreach t in array array['profiles','user_roles','suspensions','initiatives','initiative_updates','opportunities','student_applications','application_reviews','leader_profiles','community_posts','community_comments','community_reports','academy_modules','academy_lessons','student_progress','scenarios','notifications','site_settings','audit_logs'] loop
 execute format('revoke all on public.%I from anon, authenticated',t); execute format('alter table public.%I enable row level security',t); end loop; end $$;

grant select on initiatives,initiative_updates,opportunities,leader_profiles,academy_modules,scenarios,site_settings to anon,authenticated;
grant insert,update,delete on initiatives,initiative_updates,opportunities,leader_profiles,academy_modules,academy_lessons,scenarios,site_settings,suspensions,user_roles to authenticated;
grant select on profiles,user_roles,suspensions,academy_lessons,student_applications,application_reviews,community_posts,community_comments,community_reports,student_progress,notifications,audit_logs to authenticated;
grant update(display_name) on profiles to authenticated;
grant insert(opportunity_id,answers,age_confirmed,guardian_consent,status), update(answers,age_confirmed,guardian_consent,status) on student_applications to authenticated;
grant insert(application_id,note) on application_reviews to authenticated;
grant insert(initiative_id,title,body), update(status,moderator_reason) on community_posts to authenticated;
grant insert(post_id,body), update(status,moderator_reason) on community_comments to authenticated;
grant insert(post_id,comment_id,reason), update(resolved) on community_reports to authenticated;
grant insert(lesson_id), delete on student_progress to authenticated;
grant update(read) on notifications to authenticated;

create policy r on profiles for select using(true);
create policy u on profiles for update using(id=auth.uid());
create policy r on user_roles for select using(user_id=auth.uid() or is_admin());
create policy w on user_roles for all using(is_admin()) with check(is_admin());
create policy w on suspensions for all using(is_admin()) with check(is_admin());

create policy r on initiatives for select using(status='published' or is_admin());
create policy r on initiative_updates for select using(exists(select 1 from initiatives i where i.id=initiative_id));
create policy r on opportunities for select using(true);
create policy r on leader_profiles for select using(published or is_admin());
create policy r on academy_modules for select using(published or is_admin());
create policy r on academy_lessons for select using(exists(select 1 from academy_modules m where m.id=module_id));
create policy r on scenarios for select using(published or is_admin());
create policy r on site_settings for select using(true);
do $$ declare t text; begin foreach t in array array['initiatives','initiative_updates','opportunities','leader_profiles','academy_modules','academy_lessons','scenarios','site_settings'] loop
 execute format('create policy w on %I for all using(is_admin()) with check(is_admin())',t); end loop; end $$;

create policy r on student_applications for select using(user_id=auth.uid() or (is_admin() and status<>'draft'));
create policy i on student_applications for insert with check(user_id=auth.uid() and is_active() and status in ('draft','submitted'));
create policy own on student_applications for update using(user_id=auth.uid() and status='draft') with check(user_id=auth.uid() and is_active() and status in ('draft','submitted'));
create policy adm on student_applications for update using(is_admin() and user_id<>auth.uid() and status<>'draft') with check(status<>'draft');
create policy adm on application_reviews for all using(is_admin()) with check(is_admin() and reviewer_id=auth.uid());

create policy r on community_posts for select using(status='approved' or author_id=auth.uid() or is_mod());
create policy i on community_posts for insert with check(author_id=auth.uid() and is_active() and status='pending');
create policy m on community_posts for update using(is_mod());
create policy r on community_comments for select using(status='approved' or author_id=auth.uid() or is_mod());
create policy i on community_comments for insert with check(author_id=auth.uid() and is_active() and status='pending' and exists(select 1 from community_posts p where p.id=post_id and p.status='approved'));
create policy m on community_comments for update using(is_mod());
create policy r on community_reports for select using(reporter_id=auth.uid() or is_mod());
create policy i on community_reports for insert with check(reporter_id=auth.uid());
create policy m on community_reports for update using(is_mod());

create policy own on student_progress for all using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy r on notifications for select using(user_id=auth.uid());
create policy u on notifications for update using(user_id=auth.uid());
create policy r on audit_logs for select using(is_mod() and (is_admin() or entity like 'community%'));
