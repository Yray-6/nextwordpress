import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Page, SiteSettings, User } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const SITE_FILE = path.join(DATA_DIR, "site.json");
const PAGES_FILE = path.join(DATA_DIR, "pages.json");
const USERS_FILE = path.join(DATA_DIR, "users.json");
const SECRET_FILE = path.join(DATA_DIR, "secret");

const DEFAULT_SITE: SiteSettings = {
  installed: false,
  title: "NextPress",
  tagline: "A Next.js CMS with a visual builder",
  accent: "#2563eb",
};

async function ensureDataDir() {
  await mkdir(DATA_DIR, { recursive: true });
}

async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    const raw = await readFile(file, "utf8");
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function writeJson(file: string, value: unknown) {
  await ensureDataDir();
  const temp = `${file}.${process.pid}.tmp`;
  await writeFile(temp, `${JSON.stringify(value, null, 2)}\n`, "utf8");
  await rename(temp, file);
}

export async function getSite(): Promise<SiteSettings> {
  return readJson(SITE_FILE, DEFAULT_SITE);
}

export async function saveSite(site: SiteSettings) {
  await writeJson(SITE_FILE, site);
}

export async function isInstalled() {
  const site = await getSite();
  return site.installed;
}

export async function getPages(): Promise<Page[]> {
  return readJson(PAGES_FILE, []);
}

export async function savePages(pages: Page[]) {
  await writeJson(PAGES_FILE, pages);
}

export async function getPageById(id: string) {
  const pages = await getPages();
  return pages.find((page) => page.id === id) ?? null;
}

export async function getPageBySlug(slug: string) {
  const pages = await getPages();
  return pages.find((page) => page.slug === slug) ?? null;
}

export async function getUsers(): Promise<User[]> {
  return readJson(USERS_FILE, []);
}

export async function saveUsers(users: User[]) {
  await writeJson(USERS_FILE, users);
}

export async function getUserByEmail(email: string) {
  const users = await getUsers();
  return users.find((user) => user.email.toLowerCase() === email.toLowerCase()) ?? null;
}

export async function getUserById(id: string) {
  const users = await getUsers();
  return users.find((user) => user.id === id) ?? null;
}

export async function getSessionSecret() {
  try {
    return (await readFile(SECRET_FILE, "utf8")).trim();
  } catch {
    await ensureDataDir();
    const secret = crypto.randomUUID() + crypto.randomUUID();
    await writeFile(SECRET_FILE, secret, "utf8");
    return secret;
  }
}

export function uploadsDir() {
  return path.join(process.cwd(), "public", "uploads");
}
