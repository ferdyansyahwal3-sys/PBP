-- PBP · kelompok G · catatan pengiriman email nota. Hanya admin (baca) dan server (service_role).
create table if not exists email_log (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  ke text not null,
  subjek text not null,
  status text not null check (status in ('terkirim', 'gagal')),
  galat text,
  dibuat_pada timestamptz not null default now()
);
create index if not exists email_log_order on email_log (order_id, dibuat_pada desc);
alter table email_log enable row level security;
drop policy if exists "admin_semua" on email_log;
create policy "admin_semua" on email_log for all to authenticated using ((select adalah_admin())) with check ((select adalah_admin()));
revoke all on email_log from anon;
grant all on email_log to authenticated, service_role;
