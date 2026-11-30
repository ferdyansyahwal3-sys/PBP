// Membuat (atau memperbarui passwordnya) SATU akun admin di Supabase Auth dari env. PRD v0.10 §4.3 / §7.
// Password TIDAK boleh ditulis di kode/git: simpan di .env.local (gitignored) atau env server.
// Aman diulang: bila email sudah ada, password diperbarui (= cara mengganti password admin).
// Menolak bila sudah ada akun LAIN, supaya akun admin tetap satu.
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

const daftar = await (await fetch(`${URL_}/auth/v1/admin/users?per_page=50`, { headers: H })).json();
const users = daftar.users ?? [];
const sama = users.find((u) => u.email?.toLowerCase() === email);
const lain = users.filter((u) => u !== sama);
if (lain.length) { console.error(`Sudah ada ${lain.length} akun lain di Auth. Hapus lewat dashboard dulu; admin harus satu akun.`); process.exit(1); }

const r = sama
  ? await fetch(`${URL_}/auth/v1/admin/users/${sama.id}`, { method: "PUT", headers: H, body: JSON.stringify({ password: ADMIN_PASSWORD, email_confirm: true }) })
  : await fetch(`${URL_}/auth/v1/admin/users`, { method: "POST", headers: H, body: JSON.stringify({ email, password: ADMIN_PASSWORD, email_confirm: true }) });
if (!r.ok) { console.error("Gagal:", r.status, (await r.text()).slice(0, 200)); process.exit(1); }
console.log(sama ? "Password admin diperbarui." : "Akun admin dibuat.", "(email:", email + ")");
