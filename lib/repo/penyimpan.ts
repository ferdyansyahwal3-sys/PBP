import "server-only";
import { adaSupabase } from "./index-mode";
import { penyimpanMock } from "./transaksi-mock";
import { penyimpanSupabase } from "./transaksi-supabase";
import type { Penyimpan } from "./transaksi-penyimpan";

/** Memilih adapter penyimpanan transaksi (tanpa mengimpor repo ular, supaya tidak ada impor melingkar). */
export const penyimpan: Penyimpan = adaSupabase ? penyimpanSupabase : penyimpanMock;
