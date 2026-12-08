# Cek keamanan database (2026-12-08, baca saja)

## Supabase asli (ref qvwidpawspmarnltrcgl, dari .env.local folder utama)
- KOSONG: tidak ada tabel dari migrasi, tidak ada bucket, 0 akun Auth. (h-supabase.md menyebut ref lama fqjvgpfjrncijtwvjiee.)
- Pendaftaran email TERBUKA (disable_signup=false), konfirmasi email wajib, Google belum aktif.
- NEXT_PUBLIC_SUPABASE_URL masih berakhiran /rest/v1/ (harus dihapus).
- Project tidak ada di akun Supabase yang tersambung ke Claude, jadi advisor tidak bisa dijalankan.

## Rancangan (migrasi + kode), belum terbukti di server asli untuk project ini
- uji-migrasi (PGlite, sampai 0141): akses pembeli vs admin 15/15, anon ditolak di orders & snakes.
- RLS aktif di semua tabel; anon hanya baca data publik; bukti/nota privat; RPC transaksi hanya service_role.
- Aksi dan route admin memanggil requireAdmin/getAdmin. 0150 (branch L+M) hanya data, constraint, index.
- Catatan kecil: pembatas percobaan hanya di memori per proses.

## Urutan aman memasang
1. Matikan "Allow new users to sign up".
2. Jalankan semua migrasi sekaligus (0100 menjadikan admin akun tunggal yang sudah ada: jangan sampai itu akun orang lain).
3. node --env-file=.env.local scripts/seed-admin.mjs (password panjang).
4. Baru nyalakan pendaftaran untuk pembeli, lalu uji ulang akses.
