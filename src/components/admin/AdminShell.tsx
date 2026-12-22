import Link from "next/link";
import type { ReactNode } from "react";
import { logoutAction } from "@/app/actions";
import type { SessionUser, SiteSettings } from "@/lib/types";

const LINKS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/pages", label: "Pages" },
  { href: "/admin/settings", label: "Settings" },
];

export function AdminShell({
  site,
  user,
  children,
}: {
  site: SiteSettings;
  user: SessionUser;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-full bg-zinc-100 text-zinc-950">
      <aside className="flex w-60 shrink-0 flex-col bg-zinc-950 text-white">
        <div className="border-b border-white/10 px-5 py-5">
          <p className="text-xs uppercase tracking-[0.2em] text-zinc-400">NextPress</p>
          <p className="mt-1 font-semibold">{site.title}</p>
        </div>
        <nav className="flex flex-1 flex-col gap-1 p-3">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-xl px-3 py-2 text-sm text-zinc-200 hover:bg-white/10"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/"
            className="rounded-xl px-3 py-2 text-sm text-zinc-200 hover:bg-white/10"
          >
            View site
          </Link>
        </nav>
        <div className="border-t border-white/10 p-4 text-sm">
          <p className="truncate text-zinc-300">{user.email}</p>
          <form action={logoutAction}>
            <button type="submit" className="mt-2 text-zinc-400 hover:text-white">
              Sign out
            </button>
          </form>
        </div>
      </aside>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
