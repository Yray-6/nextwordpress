import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { AdminShell } from "@/components/admin/AdminShell";
import { getSessionUser } from "@/lib/auth";
import { getSite } from "@/lib/store";

async function AuthenticatedAdmin({ children }: { children: ReactNode }) {
  const site = await getSite();
  if (!site.installed) {
    redirect("/install");
  }

  const user = await getSessionUser();
  if (!user) {
    redirect("/admin/login");
  }

  return (
    <AdminShell site={site} user={user}>
      {children}
    </AdminShell>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="p-8 text-zinc-500">Loading admin…</div>}>
      <AuthenticatedAdmin>{children}</AuthenticatedAdmin>
    </Suspense>
  );
}
