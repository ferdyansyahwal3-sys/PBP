-- PBP · RLS aktif di semua tabel. Admin = pengguna Supabase Auth yang login (pendaftaran dimatikan di dashboard).
alter table snakes enable row level security;
alter table snake_media enable row level security;
alter table regions enable row level security;
alter table shipping_rates enable row level security;
alter table settings enable row level security;
alter table orders enable row level security;
alter table order_events enable row level security;
alter table payments enable row level security;
alter table genes enable row level security;
alter table pairing_rules enable row level security;
alter table ai_cache enable row level security;
alter table content enable row level security;
alter table faqs enable row level security;
alter table expense_categories enable row level security;
alter table expenses enable row level security;
alter table testimonials enable row level security;

-- Admin (authenticated): akses penuh.
do $$
declare t text;
begin
  foreach t in array array['snakes','snake_media','regions','shipping_rates','settings','orders','order_events','payments','genes','pairing_rules','ai_cache','content','faqs','expense_categories','expenses','testimonials']
  loop
    execute format('create policy "admin_semua" on %I for all to authenticated using (true) with check (true)', t);
  end loop;
end $$;

-- Anon: hanya baca data publik. Tidak ada policy anon untuk snakes (pakai view snakes_public),
-- orders, payments, expenses, settings (pakai view settings_public).
create policy "anon_baca_media" on snake_media for select to anon
  using (exists (select 1 from snakes s where s.id = snake_id and s.tampil));
create policy "anon_baca_regions" on regions for select to anon using (true);
create policy "anon_baca_tarif" on shipping_rates for select to anon using (true);
create policy "anon_baca_content" on content for select to anon using (true);
create policy "anon_baca_faq" on faqs for select to anon using (true);
create policy "anon_baca_testimoni" on testimonials for select to anon using (tampil);

revoke all on snakes, settings, orders, order_events, payments, expenses, expense_categories, ai_cache, genes, pairing_rules from anon;
grant select on snakes_public, settings_public to anon, authenticated;
grant select on snake_media, regions, shipping_rates, content, faqs, testimonials to anon;
