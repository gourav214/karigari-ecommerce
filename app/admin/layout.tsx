import type { Metadata } from "next";
import { AdminAuthProvider } from "@/lib/context/AdminAuthContext";
import AdminHeader from "@/components/admin/AdminHeader";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false }
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminAuthProvider>
      <AdminHeader />
      <main id="main">{children}</main>
    </AdminAuthProvider>
  );
}
