-- Restrict review approval to administrators. Customers may create and edit
-- their own reviews, but cannot publish them by setting is_approved = true.

drop policy if exists "Authenticated users create own review" on public.reviews;
create policy "Customers create own unapproved review"
  on public.reviews
  for insert
  with check (auth.uid() = user_id and is_approved = false);

drop policy if exists "Users update own review or admin" on public.reviews;
create policy "Users update own review or admin"
  on public.reviews
  for update
  using (auth.uid() = user_id or public.is_admin())
  with check (
    public.is_admin()
    or (auth.uid() = user_id and is_approved = false)
  );

create policy "Admins manage reviews"
  on public.reviews
  for all
  using (public.is_admin())
  with check (public.is_admin());
