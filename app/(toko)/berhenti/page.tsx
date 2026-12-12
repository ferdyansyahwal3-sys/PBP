import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { tandaSah } from "@/lib/kabar";
import { repoNotif } from "@/lib/repo/notif";

export const metadata: Metadata = { title: "Berhenti dikabari", robots: { index: false } };

type Props = { searchParams: Promise<{ u?: string; t?: string; selesai?: string }> };

export default async function Berhenti({ searchParams }: Props) {
  const { u = "", t = "", selesai } = await searchParams;
  const sah = tandaSah(u, t);

  // lewat tombol, bukan saat link dibuka: pemindai email sering membuka link sendiri
  async function berhentiAksi() {
    "use server";
    if (!tandaSah(u, t)) redirect("/berhenti");
    await repoNotif.aturEmail(u, false);
    redirect(`/berhenti?u=${encodeURIComponent(u)}&t=${encodeURIComponent(t)}&selesai=1`);
  }

  return (
    <section className="mx-auto flex min-h-[60vh] max-w-[480px] flex-col items-center justify-center gap-4 px-5 py-16 text-center">
      <h1 className="font-display text-[32px] font-semibold leading-tight">
        {!sah ? "Link tidak berlaku" : selesai ? "Sudah dimatikan" : "Berhenti dikabari?"}
      </h1>
      <p className="leading-[1.65] text-mocha-700">
        {!sah ? "Atur kabar ular baru lewat halaman Akun."
          : selesai ? "Kamu tidak akan menerima email kabar ular baru lagi. Bisa dinyalakan kembali di halaman Akun."
          : "Email kabar ular baru dihentikan. Email nota pesanan tetap dikirim."}
      </p>
      {sah && !selesai ? (
        <form action={berhentiAksi}>
          <button type="submit" className="tombol-tekan rounded-pil px-8 py-4 font-medium text-krem" style={{ background: "var(--g-tombol)" }}>Ya, berhenti</button>
        </form>
      ) : (
        <Link href={sah ? "/" : "/akun"} className="tombol-tekan rounded-pil border border-mocha-900 px-8 py-[15px] font-medium">{sah ? "Ke beranda" : "Ke halaman Akun"}</Link>
      )}
    </section>
  );
}
