import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { PublicSite } from "@/components/site/PublicSite";
import { getSessionUser } from "@/lib/auth";
import { getCachedPublishedPage, getCachedPublishedPages, getCachedSite } from "@/lib/queries";
import { getPageBySlug, getPages, getSite } from "@/lib/store";

async function CmsPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}) {
  const site = await getSite();
  if (!site.installed) {
    redirect("/install");
  }

  const { slug } = await params;
  const { preview } = await searchParams;
  const wantsPreview = preview === "1";
  const user = wantsPreview ? await getSessionUser() : null;

  if (wantsPreview && user) {
    const [pages, page, liveSite] = await Promise.all([
      getPages(),
      getPageBySlug(slug),
      getSite(),
    ]);
    if (!page) notFound();
    return <PublicSite site={liveSite} pages={pages} page={page} preview />;
  }

  const [cachedSite, pages, page] = await Promise.all([
    getCachedSite(),
    getCachedPublishedPages(),
    getCachedPublishedPage(slug),
  ]);

  if (!page) notFound();
  return <PublicSite site={cachedSite} pages={pages} page={page} />;
}

export default function Page({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
}) {
  return (
    <Suspense fallback={<div className="p-8 text-zinc-500">Loading page…</div>}>
      <CmsPage params={params} searchParams={searchParams} />
    </Suspense>
  );
}
