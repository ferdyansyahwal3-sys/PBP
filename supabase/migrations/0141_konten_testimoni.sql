-- PBP · kelompok K · jenis testimoni (PRD hal. 18): teks, screenshot chat WA, atau foto terkirim.
alter table testimonials add column if not exists jenis text not null default 'teks' check (jenis in ('teks', 'screenshot', 'foto'));
