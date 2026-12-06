/** Donat sederhana (SVG) dengan angka total di tengah dan legenda di sampingnya. */
export function Donat({ bagian, total, labelTotal }: { bagian: { label: string; nilai: number; warna: string }[]; total: number; labelTotal: string }) {
  const R = 42, K = 2 * Math.PI * R;
  let mulai = 0;
  return (
    <div className="flex flex-wrap items-center gap-5">
      <div className="relative h-[120px] w-[120px] shrink-0">
        <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" role="img" aria-label={bagian.map((b) => `${b.label} ${b.nilai}`).join(", ")}>
          <circle cx="60" cy="60" r={R} fill="none" stroke="rgba(251,243,228,.12)" strokeWidth="12" />
          {total > 0 && bagian.filter((b) => b.nilai > 0).map((b) => {
            const pj = (b.nilai / total) * K, el = <circle key={b.label} cx="60" cy="60" r={R} fill="none" stroke={b.warna} strokeWidth="12" strokeLinecap="butt" strokeDasharray={`${Math.max(pj - 3, 0.1)} ${K}`} strokeDashoffset={-mulai} />;
            mulai += pj;
            return el;
          })}
        </svg>
        <span className="absolute inset-0 flex flex-col items-center justify-center"><span className="text-[26px] font-semibold leading-none">{total}</span><span className="mt-0.5 text-[11.5px]" style={{ color: "var(--d-redup)" }}>{labelTotal}</span></span>
      </div>
      <ul className="flex min-w-[140px] flex-1 flex-col gap-2 text-[14px]">
        {bagian.map((b) => (
          <li key={b.label} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ background: b.warna }} aria-hidden />{b.label}</span>
            <span className="font-semibold">{b.nilai}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
