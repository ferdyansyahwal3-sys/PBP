import { redirect } from "next/navigation";

/** Katalog sekarang satu dengan Beranda (permintaan Ferdy). Link lama /katalog?… tetap hidup. */
export default async function Katalog({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(await searchParams)) if (typeof v === "string") p.set(k, v);
  const q = p.toString();
  redirect(`/${q ? `?${q}` : ""}#katalog`);
}
