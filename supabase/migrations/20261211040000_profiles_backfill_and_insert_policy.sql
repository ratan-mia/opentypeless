-- Users created before the signup trigger had no profile row.
insert into public.profiles (id, full_name)
select u.id, nullif(u.raw_user_meta_data ->> 'full_name', '')
from auth.users u
left join public.profiles p on p.id = u.id
where p.id is null;

-- Allow a signed-in person to create their own missing profile row.
drop policy if exists "Own profile: insert" on public.profiles;
create policy "Own profile: insert"
  on public.profiles
  for insert
  to authenticated
  with check ((select auth.uid()) = id);
