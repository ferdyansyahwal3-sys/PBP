// Membuat (atau memperbarui passwordnya) SATU akun admin di Supabase Auth dari env. PRD v0.10 §4.3 / §7.
// Password TIDAK boleh ditulis di kode/git: simpan di .env.local (gitignored) atau env server.
// Aman diulang: bila email sudah ada, password diperbarui (= cara mengganti password admin).
// Menolak bila sudah ada ADMIN lain, supaya akun admin tetap satu. Akun pembeli (Revisi 1 E) tidak dihitung.
// Butuh migrasi 0100 (tabel admin_pengguna). Akun lama dengan email yang sama dijadikan admin.
//
// Pakai: node --env-file=.env.local scripts/seed-admin.mjs
const { NEXT_PUBLIC_SUPABASE_URL: URL_, SUPABASE_SERVICE_ROLE_KEY: KEY, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
if (!URL_ || !KEY || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.error("Isi NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, ADMIN_EMAIL, ADMIN_PASSWORD di .env.local");
  process.exit(1);
}
if (ADMIN_PASSWORD.length < 6) { console.error("ADMIN_PASSWORD minimal 6 karakter (batas Supabase)."); process.exit(1); }
if (ADMIN_PASSWORD.length < 12) console.warn("Peringatan: password kurang dari 12 karakter. Untuk akun klien yang tayang, pakai yang panjang.");
const H = { apikey: KEY, Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" };
const email = ADMIN_EMAIL.trim().toLowerCase();

const adm = await fetch(`${URL_}/rest/v1/admin_pengguna?select=user_id`, { headers: H });
if (!adm.ok) { console.error("Tabel admin_pengguna tidak terbaca. Jalankan migrasi 0100 dulu."); process.exit(1); }
const admins = (await adm.json()).map((x) => x.user_id);
const users = [];
for (let hal = 1; ; hal++) {
  const j = await (await fetch(`${URL_}/auth/v1/admin/users?per_page=200&page=${hal}`, { headers: H })).json();
  users.push(...(j.users ?? []));
  if ((j.users ?? []).length < 200) break;
}
const sama = users.find((u) => u.email?.toLowerCase() === email);
if (admins.some((id) => id !== sama?.id)) { console.error("Sudah ada admin lain. Hapus dulu lewat dashboard; admin harus satu akun."); process.exit(1); }
// akun yang sudah ada tapi bukan admin bisa saja didaftarkan orang lain dengan email ini: jangan diangkat diam-diam
if (sama && !admins.includes(sama.id) && !process.argv.includes("--angkat")) {
  console.error("Email ini sudah punya akun yang bukan admin. Bila itu memang akunmu, ulangi dengan --angkat (password akan diganti)."); process.exit(1);
}

const r = sama
  ? await fetch(`${URL_}/auth/v1/admin/users/${sama.id}`, { method: "PUT", headers: H, body: JSON.stringify({ password: ADMIN_PASSWORD, email_confirm: true }) })
  : await fetch(`${URL_}/auth/v1/admin/users`, { method: "POST", headers: H, body: JSON.stringify({ email, password: ADMIN_PASSWORD, email_confirm: true }) });
if (!r.ok) { console.error("Gagal:", r.status, (await r.text()).slice(0, 200)); process.exit(1); }
const id = sama?.id ?? (await r.json()).id;
const t = await fetch(`${URL_}/rest/v1/admin_pengguna`, { method: "POST", headers: { ...H, Prefer: "resolution=ignore-duplicates" }, body: JSON.stringify({ user_id: id }) });
if (!t.ok) { console.error("Akun dibuat, tapi gagal mendaftarkannya sebagai admin:", t.status); process.exit(1); }
console.log(sama ? "Password admin diperbarui." : "Akun admin dibuat.", "(email:", email + ")");
