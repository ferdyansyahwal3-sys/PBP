// Menjalankan migrasi dari nol dua kali (database baru tiap kali) memakai PGlite.
// Skema Supabase (auth/storage/role) ditiru seperlunya supaya RLS dan bucket bisa diuji.
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
const dir = "supabase/migrations";
const files = readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();
const stub = `
create role anon nologin; create role authenticated nologin; create role service_role nologin;
create schema storage;
create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects (id uuid default gen_random_uuid(), bucket_id text, name text);
alter table storage.objects enable row level security;`;
process.on("unhandledRejection",(e)=>{console.log("ERR:",String(e&&e.message).slice(0,300));process.exit(1)});
for (let putaran = 1; putaran <= 2; putaran++) {
  const db = new PGlite();
  await db.exec(stub);
  await db.exec(readFileSync("scripts/stub-auth.sql", "utf8"));
  for (const f of files) await db.exec(readFileSync(`${dir}/${f}`, "utf8"));
  await db.exec(readFileSync("supabase/seed_demo.sql", "utf8"));
  const pub = await db.query("select count(*)::int n from snakes_public");
  const prov = await db.query("select count(*)::int n from regions");
  const buckets = await db.query("select count(*)::int n from storage.buckets");
  // RLS: anon tidak boleh baca orders / snakes; unggulan unik
  await db.exec("set role anon");
  let anonOrders = "ditolak", anonSnakes = "ditolak";
  try { await db.query("select * from orders"); anonOrders = "BOCOR"; } catch {}
  try { await db.query("select * from snakes"); anonSnakes = "BOCOR"; } catch {}
  const viaView = await db.query("select count(*)::int n from snakes_public where slug like 'butter-champagne-d%'");
  // pengunjung harus bisa membaca foto ular yang tampil (dan hanya itu)
  const fotoAnon = (await db.query("select count(*)::int n from snake_media")).rows[0].n;
  await db.exec("reset role");
  const fotoTampil = (await db.query("select count(*)::int n from snake_media m join snakes s on s.id=m.snake_id where s.tampil")).rows[0].n;
  if (fotoAnon !== fotoTampil) throw new Error(`anon membaca ${fotoAnon} foto, seharusnya ${fotoTampil}`);
  // semua jenis riwayat yang ditulis kode harus ada di enum
  await db.query("select 'tagihan'::jenis_event");
  // semua pilihan tema di Pengaturan harus lolos batasan skema (0171)
  for (const t of ["konsep4", "konsep5", "konsep3"]) await db.exec(`update settings set tema_tampilan='${t}'`);
  let unik = "ok";
  try { await db.exec("update snakes set unggulan_urutan=1 where slug='lavender-albino'"); unik = "GAGAL"; } catch {}
  // jenis pakan dan harga coret (0174): batasan skema dan kolomnya terbaca pengunjung
  const lolos = async (sql) => { try { await db.exec(sql); return "diterima"; } catch { return "ditolak"; } };
  const k = "update snakes set";
  const di = "where slug='lavender-albino'";
  const uji174 = [
    [await lolos(`${k} harga_coret = harga + 1, pakan_jenis = '{frozen}' ${di}`), "diterima"],
    [await lolos(`${k} pakan_jenis = '{frozen,live}' ${di}`), "diterima"],
    [await lolos(`${k} harga_coret = harga ${di}`), "ditolak"],
    [await lolos(`${k} harga = harga_coret ${di}`), "ditolak"],
    [await lolos(`${k} pakan_jenis = '{beku}' ${di}`), "ditolak"],
    [await lolos(`${k} harga_coret = null, pakan_jenis = '{}' ${di}`), "diterima"],
    [await lolos("set role anon; select harga_coret, pakan_jenis from snakes_public; reset role"), "diterima"],
  ];
  await db.exec("reset role");
  if (uji174.some(([dapat, mau]) => dapat !== mau)) { console.log("GAGAL 0174:", uji174); process.exit(1); }
  console.log(`putaran ${putaran}: harga coret dan jenis pakan ${uji174.length}/${uji174.length} sesuai`);
  // akun pembeli (0100): pengguna login yang BUKAN admin tidak boleh membaca atau mengubah apa pun
  const A = "00000000-0000-0000-0000-00000000000a", B = "00000000-0000-0000-0000-00000000000b";
  await db.exec(`insert into auth.users (id) values ('${A}'), ('${B}'); insert into admin_pengguna (user_id) values ('${A}');
    insert into pembeli (user_id, nama) values ('${B}', 'Pembeli B')`);
  const sebagai = async (id, sql) => {
    await db.exec(`set role authenticated; set request.jwt.claim.sub = '${id}'`);
    try { const r = await db.query(sql); return r.affectedRows || r.rows.length; } catch { return "ditolak"; } finally { await db.exec("reset role"); }
  };
  const harus = [
    ["pembeli baca snakes", await sebagai(B, "select * from snakes"), 0],
    ["pembeli ubah harga", await sebagai(B, "update snakes set harga=1"), 0],
    ["pembeli ubah lewat view", await sebagai(B, "update snakes_public set harga=1"), "ditolak"],
    ["pembeli hapus lewat view", await sebagai(B, "delete from snakes_public"), "ditolak"],
    ["pembeli panggil RPC transaksi", await sebagai(B, "select a_buat_transaksi('{}'::jsonb)"), "ditolak"],
    ["pembeli jadikan diri admin", await sebagai(B, `insert into admin_pengguna (user_id) values ('${B}')`), "ditolak"],
    ["pembeli baca datanya sendiri", await sebagai(B, "select * from pembeli"), 1],
    ["pembeli lain tidak melihatnya", await sebagai("00000000-0000-0000-0000-00000000000c", "select * from pembeli"), 0],
    ["admin baca snakes", (await sebagai(A, "select * from snakes")) > 0, true],
    ["pembeli baca ongkir tambahan", await sebagai(B, "select * from ongkir_tambahan"), 0],
    ["pembeli tulis ongkir tambahan", await sebagai(B, "insert into ongkir_tambahan (order_id, nominal, token) values (gen_random_uuid(), 1, 'x')"), "ditolak"],
    ["anon baca ongkir tambahan", await (async () => { await db.exec("set role anon"); try { await db.query("select * from ongkir_tambahan"); return "BOCOR"; } catch { return "ditolak"; } finally { await db.exec("reset role"); } })(), "ditolak"],
    ["pembeli baca foto makan", await sebagai(B, "select * from foto_makan"), 0],
    ["pembeli tulis foto makan", await sebagai(B, "insert into foto_makan (order_id, path) values (gen_random_uuid(), 'x')"), "ditolak"],
    // pembersih berkas yatim (0173): berkas yang disebut data mana pun TIDAK boleh dianggap yatim
    ["media dipakai: admin, nama di tabel + jsonb induk + metadata akun", await (async () => {
      await db.exec(`update snakes set parent_betina = '{"nama":"X","foto_url":"https://x.supabase.co/storage/v1/object/public/media/induk-uji.webp"}'::jsonb where slug='lavender-albino';
        update auth.users set raw_user_meta_data = '{"avatar":"avatar-uji.webp"}'::jsonb where id='${B}'`);
      await db.exec(`set role authenticated; set request.jwt.claim.sub = '${A}'`);
      try { return (await db.query("select a_media_dipakai(array['ular-01.jpg','zz-yatim.webp','induk-uji.webp','avatar-uji.webp']) r")).rows[0].r.sort().join(","); } catch (e) { return "ERR " + e.message; } finally { await db.exec("reset role"); }
    })(), "avatar-uji.webp,induk-uji.webp,ular-01.jpg"],
    ["media dipakai: pembeli ditolak", await sebagai(B, "select a_media_dipakai(array['ular-01.jpg'])"), "ditolak"],
    ["media dipakai: anon ditolak", await (async () => { await db.exec("set role anon"); try { await db.query("select a_media_dipakai(array['a'])"); return "BOCOR"; } catch { return "ditolak"; } finally { await db.exec("reset role"); } })(), "ditolak"],
    // kode diskon (0180): hanya admin; kuota, tanggal, dan potongan ditegakkan di a_buat_transaksi
    ["pembeli baca kode diskon", await sebagai(B, "select * from discount_codes"), 0],
    ["pembeli buat kode diskon", await sebagai(B, "insert into discount_codes (kode, potongan, mulai, selesai, kuota) values ('CURANG', 1000, current_date, current_date, 1)"), "ditolak"],
    ["diskon: dipotong, kuota habis, batal mengembalikan, tanggal & potongan dicek", await (async () => {
      const hari = "(now() at time zone 'Asia/Jakarta')::date";
      const kode = async (nama, mulai, selesai) => (await db.query(`insert into discount_codes (kode, potongan, mulai, selesai, kuota) values ('${nama}', 100000, ${mulai}, ${selesai}, 1) returning id`)).rows[0].id;
      const d = await kode("PAKAI1", hari, hari), lewat = await kode("LEWAT", `${hari} - 3`, `${hari} - 1`);
      const ular = (await db.query("select id, harga from snakes where tampil and status_dasar='tersedia' limit 4")).rows;
      let n = 0;
      const buat = async (u, diskonId, diskon = 100000) => (await db.query("select a_buat_transaksi($1::jsonb) r", [JSON.stringify({
        snake_id: u.id, tipe: "order", nama: "Uji", hp: `62800000000${++n}`, alamat: "Jl uji", kota: "Uji", kode_pos: "12345", wilayah_mode: "pulau", wilayah_kunci: "Bali",
        tarif: 1, ongkir: 0, total: u.harga - diskon, batas_bayar: new Date(Date.now() + 3600000).toISOString(), kode: `UJIDISKON${n}`, diskon_id: diskonId, diskon })])).rows[0].r;
      const a = await buat(ular[0], d);
      const o = (await db.query("select harga, diskon, kode_diskon from orders where id=$1", [a.id])).rows[0];
      const habis = await buat(ular[1], d), basi = await buat(ular[1], lewat);
      await db.query("update orders set status='batal' where id=$1", [a.id]);
      const beda = await buat(ular[1], d, 5), kembali = await buat(ular[1], d);
      return [o.harga === ular[0].harga - 100000, o.diskon === 100000, o.kode_diskon === "PAKAI1", habis.galat, basi.galat, beda.galat, kembali.ok].join(",");
    })(), "true,true,true,diskon,diskon,diskon,true"],
    // notifikasi (0190): hanya server; pembeli dan anon tidak bisa membaca atau menulis
    ["pembeli baca langganan push", await sebagai(B, "select * from push_langganan"), "ditolak"],
    ["pembeli tulis langganan admin", await sebagai(B, "insert into push_langganan (endpoint, p256dh, auth, jenis) values ('x','y','z','admin')"), "ditolak"],
    ["pembeli baca antrean email", await sebagai(B, "select * from kabar_antrean"), "ditolak"],
    ["pembeli ubah pilihan email", await sebagai(B, `insert into kabar_pref (user_id, email_ular) values ('${B}', false)`), "ditolak"],
    ["delapan pulau terisi", (await db.query("select count(distinct pulau)::int n from regions")).rows[0].n, 8],
  ];
  const meleset = harus.filter(([, dapat, mau]) => dapat !== mau);
  if (meleset.length) { console.log("GAGAL akses akun:", meleset); process.exit(1); }
  console.log(`putaran ${putaran}: akses akun pembeli vs admin ${harus.length}/${harus.length} sesuai`);
  console.log(`putaran ${putaran}: ular publik=${pub.rows[0].n} (14 total, 1 disembunyikan → 13), provinsi=${prov.rows[0].n}, bucket=${buckets.rows[0].n}, anon→orders ${anonOrders}, anon→snakes ${anonSnakes}, disembunyikan lewat view=${viaView.rows[0].n}, unggulan unik ${unik}`);
}
