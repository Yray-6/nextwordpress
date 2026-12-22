import { createHmac, randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { getSessionSecret, getUserById } from "./store";
import type { SessionUser } from "./types";

const scrypt = promisify(scryptCallback);
const COOKIE_NAME = "np_session";
const SESSION_DAYS = 14;

export async function hashPassword(password: string, salt = randomBytes(16).toString("hex")) {
  const hash = (await scrypt(password, salt, 64)) as Buffer;
  return { salt, passwordHash: hash.toString("hex") };
}

export async function verifyPassword(password: string, salt: string, passwordHash: string) {
  const hash = (await scrypt(password, salt, 64)) as Buffer;
  const stored = Buffer.from(passwordHash, "hex");
  if (stored.length !== hash.length) {
    return false;
  }
  return timingSafeEqual(stored, hash);
}

async function sign(value: string) {
  const secret = await getSessionSecret();
  return createHmac("sha256", secret).update(value).digest("hex");
}

export async function createSession(userId: string) {
  const expires = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;
  const payload = `${userId}.${expires}`;
  const token = `${payload}.${await sign(payload)}`;
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) {
    return null;
  }

  const parts = token.split(".");
  if (parts.length !== 3) {
    return null;
  }

  const [userId, expires, signature] = parts;
  const payload = `${userId}.${expires}`;
  const expected = await sign(payload);
  const left = Buffer.from(signature);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) {
    return null;
  }

  if (Number(expires) < Date.now()) {
    return null;
  }

  const user = await getUserById(userId);
  if (!user) {
    return null;
  }

  return { id: user.id, name: user.name, email: user.email };
}

export const SESSION_COOKIE = COOKIE_NAME;
