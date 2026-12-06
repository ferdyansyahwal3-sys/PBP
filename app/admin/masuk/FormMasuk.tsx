"use client";
import { AlertCircle, Eye, EyeOff } from "lucide-react";
import { useActionState, useState } from "react";
import { masukAksi } from "./aksi";

export function FormMasuk() {
  const [state, aksi, pending] = useActionState(masukAksi, undefined);
  const [lihat, setLihat] = useState(false);
  const input = "h-[50px] w-full rounded-pil border border-sand bg-putih-hangat px-5 text-[15px]";
  return (
    <form action={aksi} className="mt-8 flex flex-col gap-5" noValidate>
      <label className="flex flex-col gap-2 text-sm font-medium">
        Email
        <input name="email" type="email" defaultValue={state?.email} autoComplete="username" required className={input} />
      </label>
      <label className="flex flex-col gap-2 text-sm font-medium">
        Password
        <span className="relative block">
          <input name="password" type={lihat ? "text" : "password"} autoComplete="current-password" required className={`${input} pr-14`} />
          <button type="button" onClick={() => setLihat(!lihat)} aria-label={lihat ? "Sembunyikan password" : "Tampilkan password"} className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full text-mocha-700">
            {lihat ? <EyeOff size={18} aria-hidden /> : <Eye size={18} aria-hidden />}
          </button>
        </span>
      </label>
      {state?.error && (
        <p role="alert" className="flex items-center gap-2 text-[13px] text-bata"><AlertCircle size={16} aria-hidden /> {state.error}</p>
      )}
      <button disabled={pending} className="tombol-tekan rounded-pil p-4 text-base font-medium text-krem disabled:opacity-60" style={{ background: "linear-gradient(135deg,#B06A22 0%,#553714 100%)" }}>
        {pending ? "Memeriksa…" : "Masuk"}
      </button>
    </form>
  );
}
