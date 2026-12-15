import "server-only";

import { customer } from "@/lib/quote-data";
import * as quotes from "@/repositories/quote.repository";
import type { QuoteRecord } from "@/repositories/quote.repository";
import type { SavedQuote } from "@/services/quoteService";
import { priceQuote } from "@/services/pricing.service";
import type { PriceFactor, QuoteInput, QuoteStatus } from "@/types/quote";

/**
 * Server side of the customer quote flow: prices answers, saves quotes, and
 * records purchases. There is no sign-in yet, so every request acts as the
 * demo customer (Mia).
 */
export const DEMO_CUSTOMER_EMAIL = "mia@example.test";

export class QuoteNotFoundError extends Error {
  constructor(id: string) {
    super(`Quote ${id} was not found`);
    this.name = "QuoteNotFoundError";
  }
}

export class QuoteNotBuyableError extends Error {
  constructor(status: QuoteStatus) {
    super(
      status === "REFERRED"
        ? "This quote is still with an underwriter, so it can't be bought yet"
        : "This quote was declined, so it can't be bought",
    );
    this.name = "QuoteNotBuyableError";
  }
}

const BUYABLE: QuoteStatus[] = ["QUOTED", "APPROVED", "COUNTER_OFFERED"];

function formatDate(date: Date): string {
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Kuala_Lumpur",
  });
}

/** Customer-facing reference, e.g. Q-1100. */
export function toReference(referenceNumber: number): string {
  return `Q-${referenceNumber}`;
}

/** Parses "Q-1100" (or "1100"); returns null for anything else. */
export function parseReference(id: string): number | null {
  const match = /^(?:Q-)?(\d{1,9})$/i.exec(id.trim());
  return match ? Number(match[1]) : null;
}

/** Maps a database row to the shape the customer screens already use. */
export function toSavedQuote(row: QuoteRecord): SavedQuote {
  const saved: SavedQuote = {
    id: toReference(row.referenceNumber),
    cafeName: row.cafeName,
    createdAt: formatDate(row.createdAt),
    input: {
      buildingType: row.buildingType,
      staffCount: row.staffCount,
      hasFryer: row.hasFryer,
      annualRevenue: Number(row.annualRevenue),
    },
    status: row.status,
    price: Number(row.price),
    factors: row.factors as PriceFactor[],
    referReasons: row.referReasons,
  };
  if (row.counterOfferPrice !== null)
    saved.underwriterPrice = Number(row.counterOfferPrice);
  if (row.reviewNote !== null) saved.underwriterNote = row.reviewNote;
  if (row.purchase) saved.purchasedAt = formatDate(row.purchase.purchasedAt);
  return saved;
}

async function currentCustomerId(): Promise<string> {
  const { id } = await quotes.findOrCreateCustomer(DEMO_CUSTOMER_EMAIL);
  return id;
}

/** Prices validated answers and saves the quote as QUOTED or REFERRED. */
export async function createCustomerQuote(
  input: QuoteInput,
  cafeName?: string,
): Promise<SavedQuote> {
  const result = priceQuote(input);
  const referred = result.decision === "REFER";
  const row = await quotes.createQuote({
    customerId: await currentCustomerId(),
    cafeName: cafeName?.trim() || customer.cafeName,
    buildingType: input.buildingType,
    staffCount: input.staffCount,
    hasFryer: input.hasFryer,
    annualRevenue: input.annualRevenue,
    pricingDecision: result.decision,
    price: result.price,
    factors: result.factors,
    referReasons: result.referReasons,
    status: referred ? "REFERRED" : "QUOTED",
    // A referred case goes straight to the underwriter's list.
    reviewRequestedAt: referred ? new Date() : null,
  });
  return toSavedQuote(row);
}

export async function listCustomerQuotes(): Promise<SavedQuote[]> {
  const rows = await quotes.listQuotesForCustomer(await currentCustomerId());
  return rows.map(toSavedQuote);
}

export async function getCustomerQuote(id: string): Promise<SavedQuote | null> {
  const reference = parseReference(id);
  if (reference === null) return null;
  const row = await quotes.findQuoteForCustomer(
    await currentCustomerId(),
    reference,
  );
  return row ? toSavedQuote(row) : null;
}

/**
 * Buys a quote at the payable price (the counter-offer if there is one).
 * Buying an already-bought quote returns it unchanged.
 */
export async function buyCustomerQuote(id: string): Promise<SavedQuote> {
  const reference = parseReference(id);
  const customerId = await currentCustomerId();
  const row =
    reference === null
      ? null
      : await quotes.findQuoteForCustomer(customerId, reference);
  if (!row) throw new QuoteNotFoundError(id);
  if (row.status === "BOUGHT") return toSavedQuote(row);
  if (!BUYABLE.includes(row.status)) throw new QuoteNotBuyableError(row.status);

  const price = Number(row.counterOfferPrice ?? row.price);
  const bought = await quotes.recordPurchase(row.id, row.status, price);
  if (bought) return toSavedQuote(bought);

  // Another request changed the quote first; report its current state.
  const latest = await quotes.findQuoteForCustomer(
    customerId,
    row.referenceNumber,
  );
  if (latest?.status === "BOUGHT") return toSavedQuote(latest);
  throw new QuoteNotBuyableError(latest?.status ?? row.status);
}
