-- additions only; run after 0001 and 0002
alter table community_posts add column space text not null default 'hall' check(space in ('hub','lab','venture','hall','global')),
 add column kind text not null default 'post' check(kind in ('post','announcement','event')), add column event_at timestamptz;
grant insert(space,kind,event_at) on community_posts to authenticated;
create policy official on community_posts as restrictive for insert with check(kind='post' or is_admin());

create table post_interest(post_id uuid references community_posts on delete cascade, user_id uuid default auth.uid() references profiles on delete cascade, primary key(post_id,user_id));
alter table post_interest enable row level security;
revoke all on post_interest from anon, authenticated;
grant select, insert(post_id), delete on post_interest to authenticated;
create policy r on post_interest for select using(user_id=auth.uid() or is_mod());
create policy i on post_interest for insert with check(user_id=auth.uid() and is_active() and exists(select 1 from community_posts p where p.id=post_id and p.status='approved'));
create policy d on post_interest for delete using(user_id=auth.uid());
create function interest_count(p uuid) returns int language sql stable security definer set search_path=public as $$
 select count(*)::int from post_interest i join community_posts c on c.id=i.post_id where c.id=p and c.status='approved' $$;

create function comment_limit() returns trigger language plpgsql security definer set search_path=public as $$ begin
 if (select count(*) from community_comments where author_id=new.author_id and created_at>now()-interval '1 hour')>=20 then raise exception 'rate limit'; end if; return new; end $$;
create trigger comment_rate before insert on community_comments for each row execute function comment_limit();
