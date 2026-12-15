import "server-only";

import type { Prisma } from "@prisma/client";
import { z } from "zod";
import { db } from "@/lib/db";
import type { AgentCase, PriceResult, QuoteInput, ReviewDecision, SavedQuote, StaffCase } from "@/types/quote";

type StoredQuote = Prisma.QuoteGetPayload<{ include: { purchase: true } }>;
const agentCaseInclude = {
  purchase: true,
  customer: { select: { id: true, email: true } },
} satisfies Prisma.QuoteInclude;

type StoredAgentCase = Prisma.QuoteGetPayload<{ include: typeof agentCaseInclude }>;

const factorList = z.array(z.object({ label: z.string(), amount: z.number() }));
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Kuala_Lumpur",
});

function toSavedQuote(quote: StoredQuote): SavedQuote {
  return {
    id: quote.id,
    reference: `Q-${quote.referenceNumber}`,
    cafeName: quote.cafeName,
    createdAt: dateFormat.format(quote.createdAt),
    purchasedAt: quote.purchase ? dateFormat.format(quote.purchase.purchasedAt) : undefined,
    reviewRequestedAt: quote.reviewRequestedAt?.toISOString(),
    forwardedAt: quote.forwardedAt?.toISOString(),
    reviewedAt: quote.reviewedAt?.toISOString(),
    reviewDecision: quote.reviewDecision ?? undefined,
    input: {
      buildingType: quote.buildingType,
      staffCount: quote.staffCount,
      hasFryer: quote.hasFryer,
      annualRevenue: quote.annualRevenue.toNumber(),
    },
    status: quote.status,
    price: quote.price.toNumber(),
    underwriterPrice: quote.purchase?.price.toNumber()
      ?? quote.counterOfferPrice?.toNumber()
      ?? (quote.reviewDecision === "APPROVED" ? quote.price.toNumber() : undefined),
    underwriterNote: quote.reviewNote ?? undefined,
    factors: factorList.parse(quote.factors),
    referReasons: quote.referReasons,
  };
}

function toStaffCase(quote: StoredQuote): StaffCase {
  return {
    ...toSavedQuote(quote),
    assignedAgentId: quote.assignedAgentId,
    agentAssignedAt: quote.agentAssignedAt?.toISOString() ?? null,
    agentNote: quote.agentNote,
  };
}

function toAgentCase(quote: StoredAgentCase): AgentCase {
  return {
    ...toStaffCase(quote),
    client: {
      id: quote.customer.id,
      email: quote.customer.email.endsWith("@quote.invalid") ? undefined : quote.customer.email,
    },
  };
}

export async function insertQuote(email: string, input: QuoteInput, result: PriceResult, cafeName?: string) {
  const user = await db.user.upsert({
    where: { email },
    create: { email },
    update: {},
    select: { id: true },
  });
  const quote = await db.quote.create({
    data: {
      ...input,
      cafeName,
      customerId: user.id,
      pricingDecision: result.decision,
      status: result.decision === "AUTO_QUOTE" ? "QUOTED" : "REFERRED",
      price: result.price,
      factors: result.factors,
      referReasons: result.referReasons,
    },
    include: { purchase: true },
  });
  return toSavedQuote(quote);
}

export async function findQuotes(email: string) {
  const quotes = await db.quote.findMany({
    where: { customer: { email } },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    include: { purchase: true },
  });
  return quotes.map(toSavedQuote);
}

export async function findQuote(email: string, id: string) {
  const quote = await db.quote.findFirst({
    where: { id, customer: { email } },
    include: { purchase: true },
  });
  return quote && toSavedQuote(quote);
}

const submittedReferral = {
  pricingDecision: "REFER",
  reviewRequestedAt: { not: null },
} satisfies Prisma.QuoteWhereInput;

const waitingForAgent = { ...submittedReferral, status: "REFERRED", forwardedAt: null } satisfies Prisma.QuoteWhereInput;
const underwriterReferral = { ...submittedReferral, forwardedAt: { not: null } } satisfies Prisma.QuoteWhereInput;

export async function listAgents() {
  return db.user.findMany({
    where: { role: "AGENT" },
    select: { id: true, email: true },
    orderBy: { email: "asc" },
  });
}

export async function listAgentIntake() {
  const quotes = await db.quote.findMany({
    where: waitingForAgent,
    orderBy: [{ reviewRequestedAt: "asc" }, { id: "asc" }],
    include: { purchase: true },
  });
  return quotes.map(toStaffCase);
}

export async function assignReferral(id: string, agentId: string) {
  return db.$transaction(async (transaction) => {
    const agent = await transaction.user.findFirst({
      where: { id: agentId, role: "AGENT" },
      select: { id: true },
    });
    if (!agent) return "agent-not-found" as const;

    await transaction.quote.updateMany({
      where: {
        ...waitingForAgent,
        id,
        OR: [{ assignedAgentId: null }, { assignedAgentId: { not: agentId } }],
      },
      data: { assignedAgentId: agentId, agentAssignedAt: new Date() },
    });
    const quote = await transaction.quote.findFirst({
      where: { ...submittedReferral, id },
      include: { purchase: true },
    });
    if (!quote) return null;
    return quote.status === "REFERRED" && !quote.forwardedAt && quote.assignedAgentId === agentId
      ? toStaffCase(quote) : "conflict";
  });
}

export async function listAssignedReferrals(agentId: string, outgoing = false) {
  const quotes = await db.quote.findMany({
    where: { ...(outgoing ? underwriterReferral : waitingForAgent), assignedAgentId: agentId },
    orderBy: outgoing ? [{ forwardedAt: "desc" }, { id: "desc" }] : [{ agentAssignedAt: "asc" }, { id: "asc" }],
    include: agentCaseInclude,
  });
  return quotes.map(toAgentCase);
}

export async function findAssignedReferral(agentId: string, id: string) {
  const quote = await db.quote.findFirst({
    where: { ...submittedReferral, id, assignedAgentId: agentId },
    include: agentCaseInclude,
  });
  return quote && toAgentCase(quote);
}

export async function forwardReferral(agentId: string, id: string, note: string) {
  const assigned = { ...submittedReferral, id, assignedAgentId: agentId };
  return db.$transaction(async (transaction) => {
    const updated = await transaction.quote.updateMany({
      where: { ...assigned, status: "REFERRED", forwardedAt: null },
      data: { forwardedAt: new Date(), agentNote: note },
    });
    const quote = await transaction.quote.findFirst({
      where: assigned,
      include: agentCaseInclude,
    });
    if (!quote) return null;
    return updated.count ? toAgentCase(quote) : "conflict";
  });
}

export async function findPendingReferrals() {
  const quotes = await db.quote.findMany({
    where: { ...underwriterReferral, status: "REFERRED" },
    orderBy: [{ forwardedAt: "asc" }, { id: "asc" }],
    include: { purchase: true },
  });
  return quotes.map(toStaffCase);
}

/** Every forwarded case, decided or not, for the underwriter workspace. */
export async function listUnderwriterReferrals() {
  const quotes = await db.quote.findMany({
    where: underwriterReferral,
    orderBy: [{ reviewRequestedAt: "asc" }, { id: "asc" }],
    include: agentCaseInclude,
  });
  return quotes.map(toAgentCase);
}

export async function findReferral(id: string) {
  const quote = await db.quote.findFirst({
    where: { ...underwriterReferral, id },
    include: { purchase: true },
  });
  return quote && toStaffCase(quote);
}

export async function recordDecision(reviewerId: string, id: string, decision: ReviewDecision) {
  const where = { ...submittedReferral, id };
  return db.$transaction(async (transaction) => {
    const updated = await transaction.quote.updateMany({
      where: { ...where, status: "REFERRED", forwardedAt: { not: null } },
      data: {
        status: decision.action,
        reviewDecision: decision.action,
        reviewerId,
        reviewNote: decision.note,
        counterOfferPrice: decision.action === "COUNTER_OFFERED" ? decision.price : null,
        reviewedAt: new Date(),
      },
    });
    const quote = await transaction.quote.findFirst({ where, include: { purchase: true } });
    if (!quote) return null;
    return updated.count ? toSavedQuote(quote) : "conflict";
  });
}

export async function markReviewRequested(email: string, id: string) {
  const where = { id, customer: { email } };
  return db.$transaction(async (transaction) => {
    await transaction.quote.updateMany({
      where: { ...where, status: "REFERRED", reviewRequestedAt: null },
      data: { reviewRequestedAt: new Date() },
    });
    const quote = await transaction.quote.findFirst({ where, include: { purchase: true } });
    if (!quote) return null;
    return quote.reviewRequestedAt ? toSavedQuote(quote) : "conflict";
  });
}

export async function recordPurchaseForCustomer(email: string, id: string) {
  const where = { id, customer: { email } };
  return db.$transaction(async (transaction) => {
    const updated = await transaction.quote.updateMany({
      where: { ...where, status: { in: ["QUOTED", "APPROVED", "COUNTER_OFFERED"] } },
      data: { status: "BOUGHT" },
    });
    const quote = await transaction.quote.findFirst({ where, include: { purchase: true } });
    if (!quote) return null;
    if (updated.count === 0) return quote.purchase ? toSavedQuote(quote) : "conflict";

    const purchase = await transaction.purchase.create({
      data: { quoteId: id, price: quote.counterOfferPrice ?? quote.price },
    });
    return toSavedQuote({ ...quote, purchase });
  });
}

const quoteWithPurchase = { include: { purchase: true } } satisfies Prisma.QuoteDefaultArgs;
export type QuoteRecord = Prisma.QuoteGetPayload<typeof quoteWithPurchase>;

export async function findOrCreateCustomer(email: string) {
  return db.user.upsert({
    where: { email },
    update: {},
    create: { email, role: "CUSTOMER" },
    select: { id: true },
  });
}

export async function createQuote(data: Prisma.QuoteUncheckedCreateInput) {
  return db.quote.create({ data, ...quoteWithPurchase });
}

export async function listQuotesForCustomer(customerId: string) {
  return db.quote.findMany({
    where: { customerId },
    orderBy: { createdAt: "desc" },
    ...quoteWithPurchase,
  });
}

export async function findQuoteForCustomer(customerId: string, referenceNumber: number) {
  return db.quote.findFirst({
    where: { customerId, referenceNumber },
    ...quoteWithPurchase,
  });
}

export async function recordPurchase(
  quoteId: string,
  fromStatus: QuoteRecord["status"],
  price: number,
) {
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
