import { Suspense } from "react";
import Link from "next/link";
import { getPages, getSite } from "@/lib/store";
import { pagePath } from "@/lib/slug";

async function DashboardContent() {
  const [site, pages] = await Promise.all([getSite(), getPages()]);
  const published = pages.filter((page) => page.status === "published").length;
  const drafts = pages.length - published;
  const home = pages.find((page) => page.slug === "");

  return (
    <main className="p-8">
      <p className="text-sm text-zinc-500">Dashboard</p>
      <h1 className="mt-1 text-3xl font-semibold">Welcome to the builder</h1>
      <p className="mt-2 max-w-2xl text-zinc-600">
        {site.title} is running on Next.js. Use the visual builder to edit pages, then publish them
        to the public site.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-3xl bg-white p-5 shadow-sm">
          <p className="text-sm text-zinc-500">Pages</p>
          <p className="mt-2 text-3xl font-semibold">{pages.length}</p>
        </div>
        <div className="rounded-3xl bg-white p-5 shadow-sm">
          <p className="text-sm text-zinc-500">Published</p>
          <p className="mt-2 text-3xl font-semibold">{published}</p>
        </div>
        <div className="rounded-3xl bg-white p-5 shadow-sm">
          <p className="text-sm text-zinc-500">Drafts</p>
          <p className="mt-2 text-3xl font-semibold">{drafts}</p>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        {home ? (
          <Link
            href={`/admin/builder/${home.id}`}
            className="rounded-full bg-zinc-950 px-4 py-2 text-sm font-semibold text-white"
          >
            Edit homepage
          </Link>
        ) : null}
        <Link href="/admin/pages" className="rounded-full border border-zinc-300 px-4 py-2 text-sm">
          Manage pages
        </Link>
        <Link href="/" className="rounded-full border border-zinc-300 px-4 py-2 text-sm">
          View site
        </Link>
      </div>

      <section className="mt-10">
        <h2 className="text-lg font-semibold">Recent pages</h2>
        <div className="mt-4 overflow-hidden rounded-3xl bg-white shadow-sm">
          {pages.map((page) => (
            <div
              key={page.id}
              className="flex items-center justify-between border-b border-zinc-100 px-5 py-4 last:border-b-0"
            >
              <div>
                <p className="font-medium">{page.title}</p>
                <p className="text-sm text-zinc-500">{pagePath(page.slug)}</p>
              </div>
              <Link href={`/admin/builder/${page.id}`} className="text-sm font-medium">
                Open builder
              </Link>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<div className="p-8 text-zinc-500">Loading dashboard…</div>}>
      <DashboardContent />
    </Suspense>
  );
}
