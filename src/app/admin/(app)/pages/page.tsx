import { Suspense } from "react";
import Link from "next/link";
import { createPageAction, deletePageAction } from "@/app/actions";
import { pagePath } from "@/lib/slug";
import { getPages } from "@/lib/store";

async function PagesContent() {
  const pages = await getPages();

  return (
    <main className="p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-zinc-500">Pages</p>
          <h1 className="mt-1 text-3xl font-semibold">Site pages</h1>
        </div>
        <form action={createPageAction} className="flex flex-wrap gap-2">
          <input
            name="title"
            placeholder="New page title"
            className="rounded-full border border-zinc-300 bg-white px-4 py-2 text-sm"
          />
          <button
            type="submit"
            className="rounded-full bg-zinc-950 px-4 py-2 text-sm font-semibold text-white"
          >
            Create page
          </button>
        </form>
      </div>

      <div className="mt-8 overflow-hidden rounded-3xl bg-white shadow-sm">
        {pages.map((page) => (
          <div
            key={page.id}
            className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-100 px-5 py-4 last:border-b-0"
          >
            <div>
              <p className="font-medium">{page.title}</p>
              <p className="text-sm text-zinc-500">
                {pagePath(page.slug)} · {page.status}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Link href={`/admin/builder/${page.id}`} className="text-sm font-medium">
                Edit
              </Link>
              <Link href={`${pagePath(page.slug)}?preview=1`} className="text-sm text-zinc-500">
                Preview
              </Link>
              {page.slug !== "" ? (
                <form action={deletePageAction}>
                  <input type="hidden" name="id" value={page.id} />
                  <button type="submit" className="text-sm text-red-600">
                    Delete
                  </button>
                </form>
              ) : null}
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}

export default function AdminPagesPage() {
  return (
    <Suspense fallback={<div className="p-8 text-zinc-500">Loading pages…</div>}>
      <PagesContent />
    </Suspense>
  );
}
