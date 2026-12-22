import { Suspense } from "react";
import { redirect } from "next/navigation";
import { PublicSite } from "@/components/site/PublicSite";
import { getSessionUser } from "@/lib/auth";
import { getCachedPublishedPage, getCachedPublishedPages, getCachedSite } from "@/lib/queries";
import { getPageBySlug, getPages, getSite } from "@/lib/store";

async function HomeContent({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
}) {
  const site = await getSite();
  if (!site.installed) {
    redirect("/install");
  }

  const { preview } = await searchParams;
  const wantsPreview = preview === "1";
  const user = wantsPreview ? await getSessionUser() : null;

  if (wantsPreview && user) {
    const [pages, page, liveSite] = await Promise.all([
      getPages(),
      getPageBySlug(""),
      getSite(),
    ]);
    if (!page) {
      redirect("/admin/pages");
    }
    return <PublicSite site={liveSite} pages={pages} page={page} preview />;
  }

  const [cachedSite, pages, page] = await Promise.all([
    getCachedSite(),
    getCachedPublishedPages(),
    getCachedPublishedPage(""),
  ]);

  if (!page) {
    return (
      <div className="flex min-h-full items-center justify-center p-8 text-center">
        <div>
          <h1 className="text-2xl font-semibold">Homepage is not published</h1>
          <p className="mt-2 text-zinc-600">Open the builder and publish the Home page.</p>
        </div>
      </div>
    );
  }

  return <PublicSite site={cachedSite} pages={pages} page={page} />;
}

export default function Home({
  searchParams,
}: {
  searchParams: Promise<{ preview?: string }>;
}) {
  return (
    <Suspense fallback={<div className="p-8 text-zinc-500">Loading site…</div>}>
      <HomeContent searchParams={searchParams} />
    </Suspense>
  );
}
