import { cacheLife, cacheTag } from "next/cache";
import { getPageBySlug, getPages, getSite } from "./store";
import type { Page, SiteSettings } from "./types";

export async function getCachedSite(): Promise<SiteSettings> {
  "use cache";
  cacheTag("site");
  cacheLife("minutes");
  return getSite();
}

export async function getCachedPublishedPages(): Promise<Page[]> {
  "use cache";
  cacheTag("pages");
  cacheLife("minutes");
  const pages = await getPages();
  return pages.filter((page) => page.status === "published");
}

export async function getCachedPublishedPage(slug: string): Promise<Page | null> {
  "use cache";
  cacheTag("pages");
  cacheLife("minutes");
  const page = await getPageBySlug(slug);
  if (!page || page.status !== "published") {
    return null;
  }
  return page;
}
