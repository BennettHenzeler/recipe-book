-- Recipe book: create the household and say who is in it.
-- Run in the Supabase SQL Editor AFTER schema.sql. Replace the example emails first (lower case),
-- and don't commit your edited copy: this repository is public.
--
-- Each person also needs a login: Authentication -> Users -> Add user -> Create new user,
-- with the same email, any password and "Auto Confirm User" ticked. They then sign in in the app
-- with an emailed code (the password is never used).

with h as (
  insert into public.households (name) values ('Our recipe book') returning id
)
insert into public.members (household_id, email)
select h.id, e from h, unnest(array[
  'first.person@example.com',
  'second.person@example.com'
]) as e;

-- Later, to add family to the same household:
-- insert into public.members (household_id, email)
-- select id, 'new.person@example.com' from public.households where name = 'Our recipe book';
