"use client";
import { Loader2 } from "lucide-react";
import { useActionState, useState } from "react";
import { daftarAksi, googleAksi, masukAksi } from "@/app/(toko)/akun/aksi";
import { Kolom, kelasInput } from "@/components/transaksi/Kolom";
import { InputSandi } from "./InputSandi";

export type ModeAkun = "daftar" | "masuk";

/** Daftar / masuk akun pembeli: email + password, atau Google. Dipakai di popup wajib, /daftar, dan /masuk. */
export function FormAkun({ modeAwal, google, lanjut = "", awal }: { modeAwal: ModeAkun; google: boolean; lanjut?: string; awal?: { nama?: string; email?: string } }) {
  const [mode, setMode] = useState<ModeAkun>(modeAwal);
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-2 rounded-pil border border-sand bg-putih-hangat p-1" role="group" aria-label="Daftar atau masuk">
        {(["daftar", "masuk"] as const).map((m) => (
          <button key={m} type="button" aria-pressed={mode === m} onClick={() => setMode(m)} className={`h-11 rounded-pil text-[15px] ${mode === m ? "font-medium text-krem" : "text-mocha-700"}`} style={mode === m ? { background: "var(--g-tombol)" } : undefined}>
            {m === "daftar" ? "Daftar baru" : "Sudah punya akun"}
          </button>
        ))}
      </div>
      {google && (
        <>
          <form action={googleAksi}>
            <input type="hidden" name="lanjut" value={lanjut} />
            <button type="submit" className="tombol-tekan flex w-full items-center justify-center gap-3 rounded-pil border border-mocha-900 bg-putih-hangat px-6 py-3 text-[15px] font-medium">
              <LogoGoogle /> {mode === "daftar" ? "Daftar dengan Google" : "Masuk dengan Google"}
            </button>
          </form>
          <p className="flex items-center gap-3 text-[13px] text-mocha-700 before:h-px before:flex-1 before:bg-sand after:h-px after:flex-1 after:bg-sand">atau pakai email</p>
        </>
      )}
      {mode === "daftar" ? <Daftar awal={awal} /> : <Masuk lanjut={lanjut} email={awal?.email} />}
    </div>
  );
}

function Daftar({ awal }: { awal?: { nama?: string; email?: string } }) {
  const [s, aksi, proses] = useActionState(daftarAksi, undefined);
  return (
    <form action={aksi} className="flex flex-col gap-4">
      <Kolom label="Nama lengkap"><input name="nama" className={kelasInput()} defaultValue={s?.nama ?? awal?.nama} autoComplete="name" required /></Kolom>
      <Kolom label="Email"><input name="email" type="email" className={kelasInput()} defaultValue={s?.email ?? awal?.email} autoComplete="email" required /></Kolom>
      <InputSandi autoComplete="new-password" hint="Minimal 8 karakter" minLength={8} />
      <Pesan s={s} />
      <Kirim proses={proses}>Buat akun</Kirim>
    </form>
  );
}

function Masuk({ lanjut, email }: { lanjut: string; email?: string }) {
  const [s, aksi, proses] = useActionState(masukAksi, undefined);
  return (
    <form action={aksi} className="flex flex-col gap-4">
      <input type="hidden" name="lanjut" value={lanjut} />
      <Kolom label="Email"><input name="email" type="email" className={kelasInput()} defaultValue={s?.email ?? email} autoComplete="email" required /></Kolom>
      <InputSandi autoComplete="current-password" />
      <Pesan s={s} />
      <Kirim proses={proses}>Masuk</Kirim>
    </form>
  );
}

export function Pesan({ s }: { s: { error?: string; info?: string; ok?: boolean } | undefined }) {
  if (s?.error) return <p role="alert" className="rounded-[18px] border border-bata bg-[#FBEDE9] px-4 py-3 text-sm text-bata">{s.error}</p>;
  if (s?.info) return <p role="status" className="rounded-[18px] bg-linen px-4 py-3 text-sm text-mocha-900">{s.info}</p>;
  return null;
}

export function Kirim({ proses, children }: { proses: boolean; children: React.ReactNode }) {
  return (
    <button type="submit" disabled={proses} className="tombol-tekan flex items-center justify-center gap-2 rounded-pil px-8 py-3 text-[15px] font-medium text-krem disabled:opacity-60 lg:py-[15px] lg:text-base" style={{ background: "var(--g-tombol)" }}>
      {proses && <Loader2 size={18} className="animate-spin" aria-hidden />} {children}
    </button>
  );
}

function LogoGoogle() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.1 24.6c0-1.6-.1-3.1-.4-4.6H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.8c4.4-4 6.9-10 6.9-17.1z" />
      <path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.8c-2.1 1.4-4.9 2.3-8.5 2.3-6.3 0-11.6-4.1-13.5-9.9l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
    </svg>
  );
}
