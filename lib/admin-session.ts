import "server-only";

import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { db } from "@/lib/db";

const cookieName = "group8-admin";
const lifetime = 60 * 60 * 8;

function digest(value: string) {
  return createHash("sha256").update(value).digest();
}

function tokenHash(token?: string) {
  return token && /^[a-f0-9]{64}$/.test(token) ? digest(token).toString("hex") : undefined;
}

export async function currentAdmin() {
  const hash = tokenHash((await cookies()).get(cookieName)?.value);
  if (!hash) return null;

  const session = await db.adminSession.findFirst({
    where: { tokenHash: hash, expiresAt: { gt: new Date() }, user: { role: "ADMIN" } },
    select: { userId: true },
  });
  return session ? { id: session.userId } : null;
}

export async function signInAdmin(email: string, password: string) {
  const configuredEmail = process.env.UNDERWRITER_EMAIL?.trim().toLowerCase();
  const configuredPassword = process.env.UNDERWRITER_PASSWORD;
  if (!configuredEmail || !configuredPassword || configuredPassword.length < 16) return "disabled";

  const passwordMatches = timingSafeEqual(digest(password), digest(configuredPassword));
  if (!passwordMatches || email.toLowerCase() !== configuredEmail) return "invalid";

  const user = await db.user.findFirst({
    where: { email: configuredEmail, role: "ADMIN" },
    select: { id: true },
  });
  if (!user) return "invalid";

  const cookieStore = await cookies();
  const previous = tokenHash(cookieStore.get(cookieName)?.value);
  const token = randomBytes(32).toString("hex");
  const now = new Date();
  await db.$transaction([
    db.adminSession.deleteMany({
      where: { OR: [{ expiresAt: { lte: now } }, ...(previous ? [{ tokenHash: previous }] : [])] },
    }),
    db.adminSession.create({
      data: { tokenHash: digest(token).toString("hex"), userId: user.id, expiresAt: new Date(now.getTime() + lifetime * 1000) },
    }),
  ]);
  cookieStore.set(cookieName, token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: lifetime,
  });
  return "ok";
}

export async function signOutAdmin() {
  const cookieStore = await cookies();
  const hash = tokenHash(cookieStore.get(cookieName)?.value);
  if (hash) await db.adminSession.deleteMany({ where: { tokenHash: hash } });
  cookieStore.delete(cookieName);
}
