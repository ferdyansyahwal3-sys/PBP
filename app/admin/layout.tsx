import type { Metadata } from "next";
import { LayarMasuk } from "@/components/admin/LayarMasuk";
import { ToastProvider } from "@/components/admin/Toast";

export const metadata: Metadata = { title: { default: "Admin", template: "%s · Admin PBP" }, robots: { index: false, follow: false }, manifest: "/manifest-admin.webmanifest" };

// Admin memakai palet yang sama tanpa gradasi hero dan tanpa tema (DESIGN §3.15).
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="admin-root">
      <ToastProvider>{children}</ToastProvider>
      <LayarMasuk />
    </div>
  );
}
