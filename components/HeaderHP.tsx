import { Search } from "lucide-react";
import Link from "next/link";
import { Logo } from "./Logo";

/** Header HP (<1024px): logo + tombol cari bulat. Tanpa hamburger (DESIGN §3.2). */
export function HeaderHP() {
  return (
    <header data-header-hp className="flex items-center justify-between px-5 py-4 lg:hidden" style={{ borderBottom: "var(--header-garis)" }}>
      <Logo tinggi={28} />
      <Link
        href="/?fokus=cari#katalog"
        aria-label="Cari ular"
        className="flex h-11 w-11 items-center justify-center rounded-pil border border-sand bg-putih-hangat text-mocha-900"
      >
        <Search size={20} strokeWidth={1.6} aria-hidden />
      </Link>
    </header>
  );
}
