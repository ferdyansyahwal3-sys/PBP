type Bulan = { label: string; order: number; booking: number; po: number };
const WARNA = { order: "#F2CF98", booking: "#F09A4D", po: "#B59A7C" } as const;

/** Batang bertumpuk: jumlah transaksi masuk per bulan menurut jalur (order langsung, booking, PO). Mengisi tinggi kartu. */
export function GrafikTransaksi({ data }: { data: Bulan[] }) {
  const maks = Math.max(...data.map((d) => d.order + d.booking + d.po), 1);
  const jumlah = data.reduce((a, d) => a + d.order + d.booking + d.po, 0);
  return (
    <div className="flex h-full min-h-[210px] flex-col">
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[12.5px]" style={{ color: "var(--d-redup)" }}>
        {([["order", "Order langsung"], ["booking", "Booking"], ["po", "PO"]] as const).map(([k, l]) => <li key={k} className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full" style={{ background: WARNA[k] }} aria-hidden />{l}</li>)}
      </ul>
      <ul className="mt-4 flex flex-1 items-stretch justify-between gap-2" role="list" aria-label="Transaksi masuk per bulan">
        {data.map((d) => {
          const total = d.order + d.booking + d.po;
          return (
            <li key={d.label} className="flex flex-1 flex-col items-center">
              <div className="flex w-full flex-1 flex-col items-center justify-end gap-1">
                {total > 0 && <span className="text-[12px] font-semibold">{total}</span>}
                <div className="flex w-[min(44px,70%)] flex-col-reverse overflow-hidden rounded-[14px]" style={{ height: `${Math.max((total / maks) * 78, total > 0 ? 8 : 2)}%`, minHeight: total > 0 ? 14 : 3, background: total ? undefined : "rgba(255,240,220,.12)" }}>
                  {(["order", "booking", "po"] as const).map((k) => d[k] > 0 && <span key={k} style={{ flex: d[k], background: WARNA[k] }} title={`${d[k]}`} />)}
                </div>
              </div>
              <span className="mt-2 text-[12px]" style={{ color: "var(--d-redup)" }}>{d.label}</span>
            </li>
          );
        })}
      </ul>
      {jumlah === 0 && <p className="mt-2 text-[13px]" style={{ color: "var(--d-redup)" }}>Belum ada transaksi.</p>}
    </div>
  );
}
