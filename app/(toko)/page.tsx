import Link from "next/link";
import { CaraBeli } from "@/components/CaraBeli";
import { HeroKonsep3 } from "@/components/HeroKonsep3";
import { KartuUlar } from "@/components/KartuUlar";
import { hitungJumlahStatus, pilihUnggulan } from "@/lib/katalog";
import { linkWA } from "@/lib/format";
import { repo } from "@/lib/repo";
import { sortSoldTerakhir } from "@/lib/status";

const CHIP = [
  { k: "semua", label: "Semua" },
  { k: "ready", label: "Ready" },
  { k: "po", label: "PO" },
  { k: "dibooking", label: "Dibooking" },
  { k: "sold", label: "Sold" },
] as const;

export default async function Beranda() {
  const [semua, konten, settings] = await Promise.all([repo.listUlarPublik(), repo.getKontenBeranda(), repo.getSettingsPublik()]);
  const jumlah = hitungJumlahStatus(semua);
  const ringkas = sortSoldTerakhir(semua).slice(0, 8); // 8 kartu desktop, 6 di HP
  // TODO Fase 4: bila settings.tema_tampilan === "konsep4" render HeroKonsep4.
  return (
    <>
      <HeroKonsep3 konten={konten} unggulan={pilihUnggulan(semua)} />

      <section className="mx-auto max-w-[1280px] px-5 pb-6 pt-12 lg:px-10 lg:pt-8" aria-labelledby="judul-katalog">
        <p className="text-[11px] font-medium uppercase tracking-[3px] text-mocha-700 lg:text-xs">Koleksi</p>
        <h2 id="judul-katalog" className="mt-2 font-display text-[44px] font-medium leading-[.95] lg:text-[64px] lg:tracking-[-0.5px]">Katalog</h2>

        <nav aria-label="Filter status" className="noscroll -mx-5 mt-6 flex gap-2 overflow-x-auto px-5 pb-1 lg:mx-0 lg:mb-3 lg:flex-wrap lg:px-0">
          {CHIP.map(({ k, label }) => (
            <Link
              key={k}
              href={k === "semua" ? "/katalog" : `/katalog?status=${k}`}
              className="tombol-tekan shrink-0 rounded-pil border border-sand bg-putih-hangat px-5 py-2.5 text-[15px] text-mocha-900"
            >
              {label} <span className="text-mocha-700">{jumlah[k]}</span>
            </Link>
          ))}
        </nav>

        {ringkas.length === 0 ? (
          <div className="mt-10 rounded-langkah border border-sand bg-putih-hangat p-8 text-center">
            <p className="font-display text-2xl font-semibold">Belum ada ular</p>
            <p className="mt-2 text-mocha-700">Tanya stok terbaru lewat WhatsApp.</p>
            <a href={linkWA(settings.wa, settings.pesan_wa_default)} className="tombol-tekan mt-5 inline-block rounded-pil px-8 py-4 font-medium text-krem" style={{ background: "var(--g-tombol)" }}>Chat WA</a>
          </div>
        ) : (
          <>
            <div className="mt-6 grid grid-cols-2 gap-x-3.5 gap-y-7 md:grid-cols-3 lg:grid-cols-[repeat(auto-fill,minmax(260px,1fr))] lg:gap-x-6 lg:gap-y-11">
              {ringkas.map((u, i) => (
                <div key={u.id} className={i >= 6 ? "hidden lg:block" : ""}>
                  <KartuUlar ular={u} />
                </div>
              ))}
            </div>
            <div className="mt-10 flex flex-col items-center gap-4 lg:mt-14">
              <p className="text-sm text-mocha-700">Menampilkan {Math.min(ringkas.length, 8)} dari {semua.length} ular</p>
              <Link href="/katalog" className="tombol-tekan rounded-pil border border-mocha-900 px-10 py-[15px] text-base font-medium">Lihat semua</Link>
            </div>
          </>
        )}
      </section>

      <CaraBeli konten={konten} wa={settings.wa} />
    </>
  );
}
