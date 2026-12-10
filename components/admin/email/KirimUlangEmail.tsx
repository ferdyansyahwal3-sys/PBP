import { formatWaktu } from "@/lib/format";
import { emailTerakhir } from "@/lib/repo/email";
import { TombolKirim } from "./TombolKirim";

/**
 * Kartu "Email nota" untuk halaman detail transaksi admin. Pemasangan (satu baris, di halaman yang sudah requireAdmin):
 *   <KirimUlangEmail orderId={d.order.id} email={d.order.email} adaBayar={d.payments.some((p) => p.status === "acc")} />
 */
export async function KirimUlangEmail({ orderId, email, adaBayar }: { orderId: string; email: string | null; adaBayar: boolean }) {
  const log = await emailTerakhir(orderId);
  return (
    <section aria-label="Email nota" className="d-kaca p-5">
      <h2 className="font-display text-2xl font-semibold">Email ke pembeli</h2>
      <p className="mt-1 break-all text-[14px] text-mocha-700">{email ?? "Pembeli tidak mengisi email."}</p>
      {log && (
        <p className={`mt-1 text-[13.5px] ${log.status === "gagal" ? "text-bata" : "text-mocha-700"}`}>
          {log.status === "terkirim" ? "Terakhir terkirim" : "Terakhir gagal"} {formatWaktu(log.dibuat_pada)}
          {` · ${log.subjek.split(" · ")[0]}`}
          {log.galat ? ` · ${log.galat}` : ""}
        </p>
      )}
      {email && (adaBayar ? <TombolKirim orderId={orderId} pernah={!!log && /^(Invoice|Nota)/.test(log.subjek)} /> : <p className="mt-2 text-[13.5px] text-mocha-700">Nota dikirim setelah ada pembayaran yang diterima.</p>)}
    </section>
  );
}
