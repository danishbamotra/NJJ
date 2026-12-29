# Connect NJJ to Supabase from an Android phone

Use Chrome. In the menu, turn on "Desktop site" for supabase.com and github.com.

## 1. Check what is already applied (changes nothing)
Supabase > your project > SQL Editor > New query. Paste all of `supabase/audit.sql` > Run.
- NOT APPLIED: run that migration.
- PARTIAL, or you already had your own tables with these names: stop and send me the result.
- APPLIED: skip it.

## 2. Run missing migrations, one at a time, in order
0001_init, 0002_details, 0003_spaces, 0004_hardening (0004 is safe to repeat). Stop at the first error and send it to me.
If you have real data, check your backup options first.

## 3. Host the site (the live site that can reach Supabase)
1. Unzip the download in your Files app.
2. In `frontend/js/config.js`, add your Project URL and the anon / publishable key (Project Settings > API). Never the service_role or secret key.
3. GitHub: upload the CONTENTS of `frontend`, keeping the folders (js, css, assets). If your phone won't upload folders, open your repository, press "." on a keyboard or change github.com to github.dev in the address, and add them there.
4. Repository Settings > Pages > Deploy from a branch > main > / (root). The address appears there after a few minutes.
   This makes the site public.
5. Supabase > Authentication > URL Configuration: set Site URL to `<your address>/platform.html` and add it to Redirect URLs.

## 4. Test with two accounts (two different emails)
1. Register both on `platform.html` and confirm the emails.
2. Supabase > Authentication > Users: copy the moderator account's ID, then run:
   insert into user_roles values ('PASTE-ID','moderator');
3. Student: submit an idea in Hub. It should show as pending.
4. Before approving, log in as a third account if you have one: the idea must NOT be visible.
5. Moderator: open platform.html#moderate > Approve.
6. Student: the idea is listed and a notification appears under My NJJ.
7. Student: open platform.html#moderate. It must say "Moderators only".
