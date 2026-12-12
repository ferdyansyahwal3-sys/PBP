/** Server mengirim ke alamat yang diberikan browser: hanya layanan push resmi yang diterima. Murni, bisa diuji. */
const HOST = [/^fcm\.googleapis\.com$/, /(^|\.)push\.services\.mozilla\.com$/, /(^|\.)push\.apple\.com$/, /(^|\.)notify\.windows\.com$/];

export function endpointSah(alamat: string): boolean {
  try {
    const u = new URL(alamat);
    return u.protocol === "https:" && !u.port && HOST.some((h) => h.test(u.hostname));
  } catch {
    return false;
  }
}
