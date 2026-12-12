/** Alamat situs tanpa garis miring di akhir. Dipakai sitemap dan robots. */
export const alamatSitus = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.presidenballpython.com").replace(/\/+$/, "");
