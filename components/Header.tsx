import { MessageCircle, UserRound } from "lucide-react";
import Link from "next/link";
import { linkWA } from "@/lib/format";
import { Logo } from "./Logo";
import { MenuAktif } from "./MenuAktif";

/** Header desktop (≥1024px). Tidak sticky, tidak kaca (DESIGN §3.1). */
export function Header({ wa, pesan }: { wa: string; pesan: string }) {
  return (
    <header className="hidden lg:block" style={{ borderBottom: "var(--header-garis)" }}>
      <div className="mx-auto flex max-w-[1280px] items-center gap-5 px-10 py-[26px] xl:gap-8">
        <Logo tinggi={34} className="flex-1" />
        <MenuAktif />
        <div className="flex flex-1 items-center justify-end gap-3 whitespace-nowrap xl:gap-5">
          <Link href="/pesanan" className="tautan text-[15px] text-mocha-900">Lacak pesanan</Link>
          <Link href="/akun" aria-label="Akun saya" title="Akun saya" className="tombol-tekan flex h-11 w-11 shrink-0 items-center justify-center rounded-pil border border-sand bg-putih-hangat text-mocha-900">
            <UserRound size={19} strokeWidth={1.6} aria-hidden />
          </Link>
          <a
            href={linkWA(wa, pesan)}
            className="tombol-tekan flex items-center gap-2 rounded-pil px-[22px] py-3 text-[15px] font-medium text-krem"
            style={{ background: "var(--g-tombol)" }}
          >
            <MessageCircle size={19} strokeWidth={1.6} aria-hidden /> Chat WA
          </a>
        </div>
      </div>
    </header>
  );
}
