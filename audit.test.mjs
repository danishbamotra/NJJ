import {PGlite} from '@electric-sql/pglite'; import fs from 'fs';
const db=new PGlite(), f=p=>fs.readFileSync(new URL('../supabase/'+p,import.meta.url),'utf8');
await db.exec(`create schema auth; create table auth.users(id uuid primary key, raw_user_meta_data jsonb default '{}'); create function auth.uid() returns uuid language sql as 'select null::uuid'; create role anon; create role authenticated;`);
const show=async l=>console.log(l,(await db.query(f('audit.sql'))).rows.map(r=>`${r.migration}:${r.status} ${r.found}/${r.expected}`).join(' | '));
await show('empty');
for(const m of ['0001_init','0002_details','0003_spaces','0004_hardening']){await db.exec(f(`migrations/${m}.sql`));await show(m)}
