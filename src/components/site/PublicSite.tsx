import Link from "next/link";
import { PageBlocks } from "@/components/site/BlockRenderer";
import { pagePath } from "@/lib/slug";
import type { Page, SiteSettings } from "@/lib/types";

export function PublicSite({
  site,
  pages,
  page,
  preview = false,
}: {
  site: SiteSettings;
  pages: Page[];
  page: Page;
  preview?: boolean;
}) {
  const navPages = pages.filter((item) => item.status === "published" || preview);

  return (
    <div className="min-h-full bg-[#f7f5f1] text-zinc-950">
      {preview ? (
        <div className="bg-amber-100 px-4 py-2 text-center text-sm text-amber-950">
          Preview mode. Draft changes are visible only while you are signed in.
        </div>
      ) : null}
      <header className="border-b border-zinc-200/80 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-6 px-6 py-4">
          <Link href="/" className="text-lg font-semibold tracking-tight">
            {site.title}
          </Link>
          <nav className="flex flex-wrap items-center gap-4 text-sm text-zinc-600">
            {navPages.map((item) => (
              <Link
                key={item.id}
                href={pagePath(item.slug)}
                className={item.id === page.id ? "font-semibold text-zinc-950" : "hover:text-zinc-950"}
              >
                {item.title}
              </Link>
            ))}
            <Link href="/admin" className="rounded-full border border-zinc-300 px-3 py-1.5 text-zinc-800">
              Builder
            </Link>
          </nav>
        </div>
      </header>
      <main>
        <PageBlocks blocks={page.blocks} site={site} />
      </main>
      <footer className="mt-16 border-t border-zinc-200 px-6 py-8 text-center text-sm text-zinc-500">
        {site.title}
        {site.tagline ? ` · ${site.tagline}` : ""}
      </footer>
    </div>
  );
}
