import { config as loadEnv } from "dotenv";
import { hashPassword } from "better-auth/crypto";
import { disconnectDatabase, getDb } from "@/lib/db";
import type { Role } from "@/generated/prisma/client";

loadEnv({ path: ".env.local", quiet: true });
loadEnv({ quiet: true });

interface SeedAccountConfig {
  name: string;
  email: string;
  password: string;
  role: Role;
}

function getSeedAccounts(): SeedAccountConfig[] {
  const adminEmail = process.env.SEED_ADMIN_EMAIL?.trim();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  const userEmail = process.env.SEED_USER_EMAIL?.trim();
  const userPassword = process.env.SEED_USER_PASSWORD;

  const accounts: SeedAccountConfig[] = [];

  if (adminEmail && adminPassword) {
    accounts.push({
      name: "System Administrator",
      email: adminEmail.toLowerCase(),
      password: adminPassword,
      role: "ADMIN",
    });
  }

  if (userEmail && userPassword) {
    accounts.push({
      name: "Standard User",
      email: userEmail.toLowerCase(),
      password: userPassword,
      role: "USER",
    });
  }

  return accounts;
}

async function seedAccount(account: SeedAccountConfig): Promise<void> {
  const prisma = getDb();
  const passwordHash = await hashPassword(account.password);

  const user = await prisma.user.upsert({
    where: { email: account.email },
    update: {
      name: account.name,
      role: account.role,
    },
    create: {
      name: account.name,
      email: account.email,
      emailVerified: true,
      role: account.role,
    },
  });

  await prisma.account.upsert({
    where: {
      providerId_accountId: {
        providerId: "credential",
        accountId: user.id,
      },
    },
    update: {
      password: passwordHash,
    },
    create: {
      accountId: user.id,
      providerId: "credential",
      userId: user.id,
      password: passwordHash,
    },
  });
}

async function main(): Promise<void> {
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "Refusing to run development seed script in production environment.",
    );
  }

  const accounts = getSeedAccounts();
  if (accounts.length === 0) {
    console.warn(
      "No seed accounts configured. Set SEED_ADMIN_EMAIL/SEED_ADMIN_PASSWORD or SEED_USER_EMAIL/SEED_USER_PASSWORD in .env.local.",
    );
    return;
  }

  for (const account of accounts) {
    await seedAccount(account);
  }

  console.warn(`Seeded ${accounts.length} development account(s).`);
}

main()
  .catch((error: unknown) => {
    console.error("Database seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDatabase();
  });
