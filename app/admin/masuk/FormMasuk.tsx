"use client";
import { AlertCircle, Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { mulaiLayarMasuk } from "@/components/admin/LayarMasuk";
import { masukAksi } from "./aksi";

export function FormMasuk() {
  const [state, aksi, pending] = useActionState(masukAksi, undefined);
  const [lihat, setLihat] = useState(false);
  const router = useRouter();
  const sukses = state?.sukses === true;
  useEffect(() => {
    if (!sukses) return;
    mulaiLayarMasuk();
    router.replace("/admin");
  }, [sukses, router]);
  return (
    <form action={aksi} className="ms-form" noValidate>
      <div className="ms-fld" style={{ "--i": 1 } as React.CSSProperties}>
        <label className="ms-lbl" htmlFor="masuk-email">Email</label>
        <div className="ms-pil">
          <input id="masuk-email" name="email" type="email" defaultValue={state?.email} autoComplete="username" inputMode="email" placeholder="nama@email.com" required />
        </div>
      </div>
      <div className="ms-fld" style={{ "--i": 2 } as React.CSSProperties}>
        <label className="ms-lbl" htmlFor="masuk-sandi">Password</label>
        <div className="ms-pil">
          <input id="masuk-sandi" name="password" type={lihat ? "text" : "password"} autoComplete="current-password" placeholder="Password kamu" required />
          <button type="button" className="ms-mata" onClick={() => setLihat(!lihat)} aria-pressed={lihat} aria-label={lihat ? "Sembunyikan password" : "Tampilkan password"}>
            {lihat ? <EyeOff size={20} aria-hidden /> : <Eye size={20} aria-hidden />}
          </button>
        </div>
      </div>
      {state?.error && (
        <p role="alert" className="ms-galat"><AlertCircle size={16} aria-hidden /> {state.error}</p>
      )}
      <button disabled={pending || sukses} className="ms-btn" style={{ "--i": 3 } as React.CSSProperties}>
        {pending || sukses ? <><i className="ms-spin" aria-hidden="true" />Memeriksa…</> : "Masuk"}
      </button>
    </form>
  );
}
