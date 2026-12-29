-- safe to run more than once; run after 0001-0003
drop policy if exists r on community_comments;
create policy r on community_comments for select using(author_id=auth.uid() or is_mod() or (status='approved' and exists(select 1 from community_posts p where p.id=post_id and p.status='approved')));
-- accounts created before 0001 get a profile and the student role
insert into profiles(id,display_name) select id,'Student' from auth.users on conflict do nothing;
insert into user_roles(user_id,role) select id,'student' from auth.users on conflict do nothing;
