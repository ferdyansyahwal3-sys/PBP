/** M6: cara menaruh web di layar utama, per perangkat dan browser. */
export type Perangkat = "iphone" | "ipad" | "android" | "tablet" | "laptop";
export type Peramban = "safari" | "chrome" | "edge" | "firefox" | "samsung";

export const PERANGKAT: { id: Perangkat; label: string; peramban: Peramban[] }[] = [
  { id: "iphone", label: "iPhone", peramban: ["safari", "chrome"] },
  { id: "ipad", label: "iPad", peramban: ["safari", "chrome"] },
  { id: "android", label: "HP Android", peramban: ["chrome", "samsung", "firefox", "edge"] },
  { id: "tablet", label: "Tablet Android", peramban: ["chrome", "samsung", "firefox", "edge"] },
  { id: "laptop", label: "Laptop / PC", peramban: ["chrome", "edge", "safari", "firefox"] },
];

export const NAMA_PERAMBAN: Record<Peramban, string> = { safari: "Safari", chrome: "Chrome", edge: "Edge", firefox: "Firefox", samsung: "Samsung Internet" };

export interface Deteksi { perangkat: Perangkat; peramban: Peramban; dalamAplikasi: boolean }

const SEMINGGU = 7 * 86_400_000;
/** Popup pasang otomatis: paling sering seminggu sekali, berhenti total setelah "Sudah dipasang". */
export const bolehTawarkan = (dilihat: string | null, sudah: string | null, sekarang: number) =>
  sudah !== "1" && sekarang - (Number(dilihat) || 0) >= SEMINGGU;

export function deteksi(ua: string, titikSentuh = 0): Deteksi {
  const ipad = /iPad/.test(ua) || (/Macintosh/.test(ua) && titikSentuh > 1); // iPadOS menyamar sebagai Mac
  const iphone = !ipad && /iPhone|iPod/.test(ua);
  const android = /Android/.test(ua);
  const perangkat: Perangkat = ipad ? "ipad" : iphone ? "iphone" : android ? (/Mobile/.test(ua) ? "android" : "tablet") : "laptop";
  const peramban: Peramban = /SamsungBrowser/.test(ua) ? "samsung"
    : /Edg(A|iOS)?\//.test(ua) ? "edge"
    : /Firefox|FxiOS/.test(ua) ? "firefox"
    : /CriOS|Chrome|Chromium/.test(ua) ? "chrome"
    : "safari";
  const boleh = PERANGKAT.find((p) => p.id === perangkat)!.peramban;
  return {
    perangkat,
    peramban: boleh.includes(peramban) ? peramban : boleh[0],
    dalamAplikasi: /Instagram|FBAN|FBAV|FB_IAB|Line\/|TikTok|musical_ly|; wv\)/.test(ua),
  };
}

export function langkah(d: Perangkat, b: Peramban): { langkah: string[]; catatan?: string } {
  const apple = d === "iphone" || d === "ipad";
  const ios = "Setelah dibuka dari layar utama, masuk sekali lagi dengan akunmu (iPhone/iPad memisahkan datanya dari browser).";
  if (apple && b === "safari")
    return {
      langkah: [
        "Buka web ini di Safari.",
        d === "ipad" ? "Ketuk tombol Bagikan (kotak dengan panah ke atas) di kanan atas." : "Ketuk tombol Bagikan (kotak dengan panah ke atas) di bagian bawah layar. Bila tidak terlihat, ketuk tombol ⋯ dulu, lalu pilih Bagikan.",
        "Gulir daftar pilihannya, ketuk “Tambah ke Layar Utama” (Add to Home Screen).",
        "Bila ada pilihan “Buka sebagai App Web”, biarkan menyala.",
        "Ketuk “Tambah” di kanan atas. Ikon PBP muncul di layar utama.",
      ],
      catatan: ios,
    };
  if (apple)
    return {
      langkah: [
        "Buka web ini di Chrome.",
        "Ketuk ikon Bagikan (kotak dengan panah ke atas) di ujung kanan kolom alamat.",
        "Gulir daftar pilihannya, ketuk “Tambah ke Layar Utama” (Add to Home Screen).",
        "Ketuk “Tambah”. Ikon PBP muncul di layar utama.",
      ],
      catatan: `${ios} Bila pilihannya tidak ada, buka web ini di Safari.`,
    };
  if (d === "android" || d === "tablet") {
    if (b === "samsung") return { langkah: ["Buka web ini di Samsung Internet.", "Ketuk tombol menu ≡ di kanan bawah.", "Pilih “Tambahkan halaman ke” (Add page to).", "Pilih “Layar depan”, lalu ketuk “Tambahkan”."] };
    if (b === "firefox") return { langkah: ["Buka web ini di Firefox.", "Ketuk menu ⋮.", "Pilih “Tambahkan ke Layar utama” atau “Pasang”.", "Ketuk “Tambah”."] };
    if (b === "edge") return { langkah: ["Buka web ini di Edge.", "Ketuk menu ≡ di bawah.", "Pilih “Tambahkan ke ponsel” (Add to phone).", "Pilih “Pasang” atau “Tambahkan ke layar utama”."] };
    return {
      langkah: [
        "Buka web ini di Chrome.",
        "Ketuk menu ⋮ di kanan atas.",
        "Pilih “Tambahkan ke layar utama” atau “Instal aplikasi”.",
        "Ketuk “Instal” atau “Tambahkan”. Ikon PBP muncul di layar utama atau laci aplikasi.",
      ],
    };
  }
  if (b === "safari") return { langkah: ["Buka web ini di Safari (macOS Sonoma atau lebih baru).", "Klik menu File di bar atas, atau tombol Bagikan di toolbar.", "Pilih “Tambahkan ke Dock” (Add to Dock).", "Klik “Tambah”. Ikon PBP muncul di Dock."] };
  if (b === "edge") return { langkah: ["Buka web ini di Edge.", "Klik menu ⋯ di kanan atas.", "Pilih “Aplikasi”, lalu “Instal situs ini sebagai aplikasi”.", "Klik “Instal”. Kamu bisa menyematkannya ke taskbar atau desktop."] };
  if (b === "firefox") return { langkah: ["Di Firefox, tekan Ctrl+D (Mac: ⌘D) untuk menyimpan web ini sebagai bookmark.", "Simpan di “Bilah Bookmark” supaya selalu terlihat."], catatan: "Untuk ikon tersendiri seperti aplikasi, buka web ini di Chrome atau Edge." };
  return {
    langkah: [
      "Buka web ini di Chrome.",
      "Klik ikon instal (layar dengan panah) di ujung kanan kolom alamat.",
      "Bila ikonnya tidak ada: menu ⋮ → “Transmisikan, simpan, dan bagikan” → “Instal halaman sebagai aplikasi”.",
      "Klik “Instal”. PBP terbuka di jendela sendiri dan punya ikon di komputer.",
    ],
  };
}
