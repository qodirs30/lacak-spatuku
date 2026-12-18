-- ============================================================================
-- Re-Kick Multi-Tenant Auth & RLS Upgrade (Jalankan 1x di Supabase SQL Editor)
-- Memisahkan data tiap outlet berdasarkan user yang login (auth.uid()),
-- sambil menjaga halaman tracking /t/[kode] tetap bisa dibuka pelanggan tanpa login.
-- ============================================================================

-- 1. Pastikan hak akses dasar tersedia
grant usage on schema public to anon, authenticated;
grant select on public.rekick_outlets, public.rekick_orders to anon;
grant select, insert, update, delete on public.rekick_outlets, public.rekick_services, public.rekick_orders, public.rekick_payments, public.rekick_expenses to authenticated;
revoke insert, update, delete on public.rekick_outlets, public.rekick_services, public.rekick_orders, public.rekick_payments, public.rekick_expenses from anon;
revoke select on public.rekick_services, public.rekick_payments, public.rekick_expenses from anon;

-- 2. Hapus policy MVP lama yang masih terbuka
drop policy if exists "rekick_outlets_mvp_all" on public.rekick_outlets;
drop policy if exists "rekick_services_mvp_all" on public.rekick_services;
drop policy if exists "rekick_orders_mvp_all" on public.rekick_orders;
drop policy if exists "rekick_payments_mvp_all" on public.rekick_payments;
drop policy if exists "rekick_expenses_mvp_all" on public.rekick_expenses;

-- 3. Policy baru: isolasi ketat per outlet_id = auth.uid()::text

-- OUTLETS: publik bisa baca profil outlet untuk header tracking; owner penuh atas outlet sendiri
drop policy if exists "outlets_public_read" on public.rekick_outlets;
create policy "outlets_public_read" on public.rekick_outlets
  for select to anon, authenticated
  using (true);

drop policy if exists "outlets_owner_insert" on public.rekick_outlets;
create policy "outlets_owner_insert" on public.rekick_outlets
  for insert to authenticated
  with check ((select auth.uid())::text = id);

drop policy if exists "outlets_owner_update" on public.rekick_outlets;
create policy "outlets_owner_update" on public.rekick_outlets
  for update to authenticated
  using ((select auth.uid())::text = id)
  with check ((select auth.uid())::text = id);

drop policy if exists "outlets_owner_delete" on public.rekick_outlets;
create policy "outlets_owner_delete" on public.rekick_outlets
  for delete to authenticated
  using ((select auth.uid())::text = id);

-- ORDERS: publik bisa baca untuk halaman tracking /t/[kode]; owner penuh atas order outlet sendiri
drop policy if exists "orders_public_read" on public.rekick_orders;
create policy "orders_public_read" on public.rekick_orders
  for select to anon
  using (true);

drop policy if exists "orders_owner_select" on public.rekick_orders;
create policy "orders_owner_select" on public.rekick_orders
  for select to authenticated
  using ((select auth.uid())::text = outlet_id);

drop policy if exists "orders_owner_insert" on public.rekick_orders;
create policy "orders_owner_insert" on public.rekick_orders
  for insert to authenticated
  with check ((select auth.uid())::text = outlet_id);

drop policy if exists "orders_owner_update" on public.rekick_orders;
create policy "orders_owner_update" on public.rekick_orders
  for update to authenticated
  using ((select auth.uid())::text = outlet_id)
  with check ((select auth.uid())::text = outlet_id);

drop policy if exists "orders_owner_delete" on public.rekick_orders;
create policy "orders_owner_delete" on public.rekick_orders
  for delete to authenticated
  using ((select auth.uid())::text = outlet_id);

-- SERVICES: khusus owner yang login
drop policy if exists "services_owner_all" on public.rekick_services;
create policy "services_owner_all" on public.rekick_services
  for all to authenticated
  using ((select auth.uid())::text = outlet_id)
  with check ((select auth.uid())::text = outlet_id);

-- PAYMENTS (Kas Masuk): khusus owner yang login (privat, tidak bisa dibaca publik)
drop policy if exists "payments_owner_all" on public.rekick_payments;
create policy "payments_owner_all" on public.rekick_payments
  for all to authenticated
  using ((select auth.uid())::text = outlet_id)
  with check ((select auth.uid())::text = outlet_id);

-- EXPENSES (Pengeluaran): khusus owner yang login (privat)
drop policy if exists "expenses_owner_all" on public.rekick_expenses;
create policy "expenses_owner_all" on public.rekick_expenses
  for all to authenticated
  using ((select auth.uid())::text = outlet_id)
  with check ((select auth.uid())::text = outlet_id);

-- 4. Reload schema cache PostgREST
notify pgrst, 'reload schema';
