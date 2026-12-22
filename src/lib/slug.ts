const RESERVED_SLUGS = new Set([
  "admin",
  "install",
  "api",
  "login",
  "uploads",
  "_next",
]);

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function isReservedSlug(slug: string) {
  return RESERVED_SLUGS.has(slug);
}

export function pagePath(slug: string) {
  return slug ? `/${slug}` : "/";
}
