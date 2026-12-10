/** Kerangka abu-abu yang tampil seketika saat pindah halaman, sementara data diambil (dipakai berkas loading.tsx). */
export function Balok({ className = "" }: { className?: string }) {
  // warna ikut teks, jadi cocok di semua tema toko dan mode gelap/terang admin
  return <div className={`rounded-[18px] bg-current opacity-[.08] motion-safe:animate-pulse ${className}`} />;
}

export function Kerangka({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div role="status" aria-label="Memuat halaman" className={className}>
      {children}
    </div>
  );
}
