import "server-only";

import type { Prisma } from "@prisma/client";

import { db } from "@/lib/db";

/** Quote row with the purchase, as the customer screens need it. */
const quoteWithPurchase = {
  include: { purchase: true },
} satisfies Prisma.QuoteDefaultArgs;

export type QuoteRecord = Prisma.QuoteGetPayload<typeof quoteWithPurchase>;

/** Finds the customer by email, creating them on first use. */
export async function findOrCreateCustomer(
  email: string,
): Promise<{ id: string }> {
  return db.user.upsert({
    where: { email },
    update: {},
    create: { email, role: "CUSTOMER" },
    select: { id: true },
  });
}

export async function createQuote(
  data: Prisma.QuoteUncheckedCreateInput,
): Promise<QuoteRecord> {
  return db.quote.create({ data, ...quoteWithPurchase });
}

export async function listQuotesForCustomer(
  customerId: string,
): Promise<QuoteRecord[]> {
  return db.quote.findMany({
    where: { customerId },
    orderBy: { createdAt: "desc" },
    ...quoteWithPurchase,
  });
}

export async function findQuoteForCustomer(
  customerId: string,
  referenceNumber: number,
): Promise<QuoteRecord | null> {
  return db.quote.findFirst({
    where: { customerId, referenceNumber },
    ...quoteWithPurchase,
  });
}

/**
 * Records a purchase and marks the quote BOUGHT in one transaction.
 * The status filter makes a second, concurrent buy a no-op instead of a
 * double purchase.
 */
export async function recordPurchase(
  quoteId: string,
  fromStatus: QuoteRecord["status"],
  price: number,
): Promise<QuoteRecord | null> {
  return db.$transaction(async (tx) => {
    const { count } = await tx.quote.updateMany({
      where: { id: quoteId, status: fromStatus },
      data: { status: "BOUGHT" },
    });
    if (count === 0) return null;
    await tx.purchase.create({ data: { quoteId, price } });
    return tx.quote.findUniqueOrThrow({
      where: { id: quoteId },
      ...quoteWithPurchase,
    });
  });
}
