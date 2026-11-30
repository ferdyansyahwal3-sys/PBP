import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

/**
 * Penyimpan JSON untuk repository mock. SATU BERKAS PER DOMAIN (.data/mock-<nama>.json) supaya
 * domain yang dikerjakan bersamaan (ular, transaksi, konten, keuangan, …) tidak berebut berkas.
 */
const dir = path.join(process.cwd(), ".data");

export async function bacaJson<T>(nama: string, awal: () => T): Promise<T> {
  const file = path.join(dir, `mock-${nama}.json`);
  try {
    return JSON.parse(await readFile(file, "utf8")) as T;
  } catch {
    const s = awal();
    await tulisJson(nama, s);
    return s;
  }
}

export async function tulisJson<T>(nama: string, data: T): Promise<void> {
  const file = path.join(dir, `mock-${nama}.json`);
  await mkdir(dir, { recursive: true });
  const tmp = `${file}.${randomUUID()}.tmp`;
  await writeFile(tmp, JSON.stringify(data, null, 1));
  await rename(tmp, file);
}
