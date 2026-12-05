/** Tujuan setelah masuk: hanya path di situs ini (mencegah pengalihan ke situs lain). */
export function tujuanAman(t: string | null | undefined, baku = "/akun"): string {
  return t && /^\/(?![/\\])[A-Za-z0-9\-._~/?=&%#]*$/.test(t) ? t : baku;
}
