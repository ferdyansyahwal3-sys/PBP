-- Tema ke-3 web utama (Pengaturan › Tampilan): 'konsep5'. Aman dijalankan ulang.
alter table settings drop constraint if exists settings_tema_tampilan_check;
alter table settings add constraint settings_tema_tampilan_check check (tema_tampilan in ('konsep3','konsep4','konsep5'));
