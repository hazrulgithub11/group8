import "server-only";

import { Prisma } from "@prisma/client";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { db } from "@/lib/db";

const accountCookie = "group8-account";
export const guestCookie = "group8-customer";
const lifetime = 60 * 60 * 24 * 7;
const passwordCost = { N: 2 ** 17, r: 8, p: 1, maxmem: 192 * 1024 * 1024 };

function tokenHash(token?: string) {
  return token && /^[a-f0-9]{64}$/.test(token)
    ? createHash("sha256").update(token).digest("hex")
    : undefined;
}

export function guestEmail(token?: string) {
  const hash = tokenHash(token);
  return hash ? `guest-${hash}@quote.invalid` : undefined;
}

function deriveKey(password: string, salt: Buffer) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, 64, passwordCost, (error, key) => {
      if (error) reject(error);
      else resolve(key);
    });
  });
}

export async function currentCustomer() {
  const hash = tokenHash((await cookies()).get(accountCookie)?.value);
  if (!hash) return null;

  const session = await db.customerSession.findFirst({
    where: { tokenHash: hash, expiresAt: { gt: new Date() }, user: { role: "CUSTOMER", passwordHash: { not: null } } },
    select: { user: { select: { id: true, email: true } } },
  });
  return session?.user ?? null;
}

async function startCustomerSession(
  getUser: (transaction: Prisma.TransactionClient) => Promise<{ id: string; email: string }>,
) {
  const cookieStore = await cookies();
  const previous = tokenHash(cookieStore.get(accountCookie)?.value);
  const guest = guestEmail(cookieStore.get(guestCookie)?.value);
  const token = randomBytes(32).toString("hex");
  const hash = tokenHash(token)!;
  const now = new Date();

  const user = await db.$transaction(async (transaction) => {
    const account = await getUser(transaction);
    if (guest) {
      await transaction.quote.updateMany({
        where: { customer: { email: guest, role: "CUSTOMER", passwordHash: null } },
        data: { customerId: account.id },
      });
    }
    await transaction.customerSession.deleteMany({
      where: { OR: [{ expiresAt: { lte: now } }, ...(previous ? [{ tokenHash: previous }] : [])] },
    });
    await transaction.customerSession.create({
      data: { tokenHash: hash, userId: account.id, expiresAt: new Date(now.getTime() + lifetime * 1000) },
    });
    return account;
  });

  cookieStore.set(accountCookie, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: lifetime,
  });
  if (guest) cookieStore.delete(guestCookie);
  return user;
}

export async function registerCustomer(email: string, password: string) {
  const salt = randomBytes(16);
  const key = await deriveKey(password, salt);
  const passwordHash = `scrypt:${salt.toString("hex")}:${key.toString("hex")}`;
  try {
    return await startCustomerSession((transaction) => transaction.user.create({
      data: { email, passwordHash, role: "CUSTOMER" },
      select: { id: true, email: true },
    }));
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return null;
    throw error;
  }
}

export async function signInCustomer(email: string, password: string) {
  const account = await db.user.findFirst({
    where: { email, role: "CUSTOMER", passwordHash: { not: null } },
    select: { id: true, email: true, passwordHash: true },
  });
  const stored = /^scrypt:([a-f0-9]{32}):([a-f0-9]{128})$/.exec(account?.passwordHash ?? "");
  const key = await deriveKey(password, stored?.[1] ? Buffer.from(stored[1], "hex") : Buffer.alloc(16));
  const expected = stored?.[2] ? Buffer.from(stored[2], "hex") : Buffer.alloc(64);
  const matches = timingSafeEqual(key, expected);
  if (!account || !stored || !matches) return null;

  return startCustomerSession(async () => ({ id: account.id, email: account.email }));
}

export async function signOutCustomer() {
  const cookieStore = await cookies();
  const hash = tokenHash(cookieStore.get(accountCookie)?.value);
  if (hash) await db.customerSession.deleteMany({ where: { tokenHash: hash } });
  cookieStore.delete(accountCookie);
}
