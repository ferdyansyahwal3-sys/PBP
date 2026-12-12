import manifest from "../manifest";

/** Ikon layar utama untuk admin: membuka /admin, bukan toko. Di luar /admin karena browser mengambilnya tanpa cookie. */
export function GET() {
  return Response.json(
    { ...manifest(), id: "/admin", name: "Admin Presiden Ball Phyton", short_name: "PBP Admin", start_url: "/admin" },
    { headers: { "content-type": "application/manifest+json" } },
  );
}
