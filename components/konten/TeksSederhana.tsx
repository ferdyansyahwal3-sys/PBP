import type { ReactNode } from "react";

/**
 * Renderer teks sederhana untuk isi bab perawatan (tanpa dependensi, tanpa dangerouslySetInnerHTML).
 * Didukung: paragraf (dipisah baris kosong), "## sub-judul", daftar "- ", **tebal**, *miring*.
 */
function sebaris(teks: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|\*(.+?)\*/g;
  let akhir = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(teks))) {
    if (m.index > akhir) out.push(teks.slice(akhir, m.index));
    out.push(m[1] ? <strong key={k++} className="font-semibold">{m[1]}</strong> : <em key={k++}>{m[2]}</em>);
    akhir = m.index + m[0].length;
  }
  if (akhir < teks.length) out.push(teks.slice(akhir));
  return out;
}

export function TeksSederhana({ isi }: { isi: string }) {
  // Heading "## " selalu jadi blok sendiri, walau tidak dipisah baris kosong dari daftar/paragraf di bawahnya.
  const blok = isi.replace(/\r\n/g, "\n").replace(/^(## .*)\n(?!\n)/gm, "$1\n\n").split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);
  return (
    <div className="flex flex-col gap-4 text-base leading-[1.75] text-mocha-900 lg:text-[17px]">
      {blok.map((b, i) => {
        if (b.startsWith("## ")) return <h3 key={i} className="mt-2 font-display text-2xl font-semibold leading-tight lg:text-[28px]">{sebaris(b.slice(3))}</h3>;
        const baris = b.split("\n");
        if (baris.every((l) => l.trimStart().startsWith("- "))) {
          return (
            <ul key={i} className="flex list-disc flex-col gap-2 pl-5 marker:text-mocha-500">
              {baris.map((l, j) => <li key={j}>{sebaris(l.trimStart().slice(2))}</li>)}
            </ul>
          );
        }
        return <p key={i}>{baris.flatMap((l, j) => (j ? [<br key={`b${j}`} />, ...sebaris(l)] : sebaris(l)))}</p>;
      })}
    </div>
  );
}
