"use server";

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { createSession, clearSession, getSessionUser, hashPassword, verifyPassword } from "@/lib/auth";
import { createBlock } from "@/lib/blocks";
import { createStarterPages } from "@/lib/seed";
import { isReservedSlug, slugify } from "@/lib/slug";
import {
  getPages,
  getSite,
  getUserByEmail,
  savePages,
  saveSite,
  saveUsers,
  uploadsDir,
} from "@/lib/store";
import type { Block, Page, PageStatus } from "@/lib/types";

export type ActionState = {
  error?: string;
  success?: string;
};

function refreshContent() {
  updateTag("site");
  updateTag("pages");
}

async function requireAdmin() {
  const user = await getSessionUser();
  if (!user) {
    throw new Error("Unauthorized");
  }
  return user;
}

export async function installSite(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const site = await getSite();
  if (site.installed) {
    redirect("/admin");
  }

  const title = String(formData.get("title") ?? "").trim();
  const tagline = String(formData.get("tagline") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!title || !name || !email || !password) {
    return { error: "Fill in the site title, your name, email, and password." };
  }
  if (!email.includes("@")) {
    return { error: "Enter a valid email address." };
  }
  if (password.length < 8) {
    return { error: "Use a password with at least 8 characters." };
  }

  const { salt, passwordHash } = await hashPassword(password);
  const userId = crypto.randomUUID();

  await saveUsers([
    {
      id: userId,
      name,
      email,
      salt,
      passwordHash,
    },
  ]);
  await savePages(createStarterPages());
  await saveSite({
    installed: true,
    title,
    tagline: tagline || "A Next.js CMS with a visual builder",
    accent: "#2563eb",
  });

  await createSession(userId);
  refreshContent();
  redirect("/admin");
}

export async function loginAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const site = await getSite();
  if (!site.installed) {
    redirect("/install");
  }

  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const user = await getUserByEmail(email);

  if (!user || !(await verifyPassword(password, user.salt, user.passwordHash))) {
    return { error: "Those credentials do not match an admin account." };
  }

  await createSession(user.id);
  redirect("/admin");
}

export async function logoutAction() {
  await clearSession();
  redirect("/admin/login");
}

export async function createPageAction(formData: FormData) {
  await requireAdmin();
  const title = String(formData.get("title") ?? "").trim() || "Untitled page";
  const requestedSlug = slugify(String(formData.get("slug") ?? title));
  const pages = await getPages();

  let slug = requestedSlug;
  if (!slug || isReservedSlug(slug) || pages.some((page) => page.slug === slug)) {
    slug = `${requestedSlug || "page"}-${pages.length + 1}`;
  }

  const timestamp = new Date().toISOString();
  const heading = createBlock("heading");
  heading.props = { text: title, level: 1 };
  const text = createBlock("text");

  const page: Page = {
    id: crypto.randomUUID(),
    title,
    slug,
    status: "draft",
    blocks: [heading, text],
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  await savePages([page, ...pages]);
  refreshContent();
  redirect(`/admin/builder/${page.id}`);
}

export async function savePageAction(input: {
  id: string;
  title: string;
  slug: string;
  status: PageStatus;
  blocks: Block[];
}): Promise<ActionState> {
  await requireAdmin();
  const pages = await getPages();
  const index = pages.findIndex((page) => page.id === input.id);
  if (index === -1) {
    return { error: "That page no longer exists." };
  }

  const title = input.title.trim() || "Untitled page";
  const current = pages[index];
  const slug = current.slug === "" ? "" : slugify(input.slug || title);

  if (current.slug !== "") {
    if (!slug) {
      return { error: "Give this page a URL slug." };
    }
    if (isReservedSlug(slug)) {
      return { error: "That slug is reserved by the app." };
    }
    if (pages.some((page) => page.id !== input.id && page.slug === slug)) {
      return { error: "Another page already uses that slug." };
    }
  }

  pages[index] = {
    ...current,
    title,
    slug,
    status: input.status,
    blocks: input.blocks,
    updatedAt: new Date().toISOString(),
  };

  await savePages(pages);
  refreshContent();
  return { success: input.status === "published" ? "Published" : "Draft saved" };
}

export async function deletePageAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const pages = await getPages();
  const page = pages.find((item) => item.id === id);
  if (!page || page.slug === "") {
    return;
  }
  await savePages(pages.filter((item) => item.id !== id));
  refreshContent();
  redirect("/admin/pages");
}

export async function saveSettingsAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const site = await getSite();
  const title = String(formData.get("title") ?? "").trim();
  const tagline = String(formData.get("tagline") ?? "").trim();
  const accent = String(formData.get("accent") ?? "").trim() || site.accent;

  if (!title) {
    return { error: "Site title is required." };
  }

  await saveSite({
    ...site,
    title,
    tagline,
    accent,
  });
  refreshContent();
  return { success: "Settings saved" };
}

export async function uploadMediaAction(formData: FormData) {
  await requireAdmin();
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return { error: "Choose an image to upload." };
  }
  if (!file.type.startsWith("image/")) {
    return { error: "Only image files can be uploaded." };
  }
  if (file.size > 5 * 1024 * 1024) {
    return { error: "Images must be 5MB or smaller." };
  }

  const extension = path.extname(file.name).toLowerCase() || ".png";
  const filename = `${crypto.randomUUID()}${extension}`;
  const directory = uploadsDir();
  await mkdir(directory, { recursive: true });
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(directory, filename), buffer);
  return { url: `/uploads/${filename}` };
}
