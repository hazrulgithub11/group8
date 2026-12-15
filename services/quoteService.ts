import type { PriceResult, QuoteInput, QuoteStatus } from "@/types/quote";

export type SavedQuote = {
  id: string;
  cafeName: string;
  createdAt: string;
  purchasedAt?: string;
  input: QuoteInput;
  status: QuoteStatus;
  price: number;
  underwriterPrice?: number;
  underwriterNote?: string;
  factors: { label: string; amount: number }[];
  referReasons: string[];
};

export const BASE_PRICE = 1000;
const MID_REVENUE_LIMIT = 250_000;
const HIGH_REVENUE_LIMIT = 1_000_000;
const MID_STAFF_LIMIT = 5;
const HIGH_STAFF_LIMIT = 15;
const DEFAULT_CAFE = "Neighbourhood Café";

const pct = (percent: number) => (BASE_PRICE * percent) / 100;

/** Display-only mock pricing. Real pricing lives in the backend. */
export function priceQuote(input: QuoteInput): PriceResult {
  const factors: PriceResult["factors"] = [];
  const referReasons: string[] = [];
  const isWood = input.buildingType === "WOOD";

  if (isWood) factors.push({ label: "Wooden building", amount: pct(25) });
  if (input.hasFryer) factors.push({ label: "Kitchen with a fryer", amount: pct(20) });
  if (isWood && input.hasFryer) referReasons.push("Fryer in a wooden building");

  if (input.staffCount > HIGH_STAFF_LIMIT) {
    factors.push({ label: `Staff over ${HIGH_STAFF_LIMIT}`, amount: pct(10) });
    referReasons.push(`More than ${HIGH_STAFF_LIMIT} staff`);
  } else if (input.staffCount > MID_STAFF_LIMIT) {
    factors.push({ label: `Staff ${MID_STAFF_LIMIT + 1} to ${HIGH_STAFF_LIMIT}`, amount: pct(10) });
  }

  if (input.annualRevenue > HIGH_REVENUE_LIMIT) {
    factors.push({ label: "Revenue over RM 1,000,000", amount: pct(15) });
    referReasons.push("Yearly revenue over RM 1,000,000");
  } else if (input.annualRevenue > MID_REVENUE_LIMIT) {
    factors.push({ label: "Revenue RM 250,001 to 1,000,000", amount: pct(15) });
  }

  const price = factors.reduce((sum, f) => sum + f.amount, BASE_PRICE);

  return {
    decision: referReasons.length > 0 ? "REFER" : "AUTO_QUOTE",
    price,
    factors,
    referReasons,
  };
}

function delay(ms = 280): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function formatDate(d = new Date()): string {
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function seedQuote(
  partial: Omit<SavedQuote, "factors" | "referReasons"> &
    Partial<Pick<SavedQuote, "factors" | "referReasons">>,
): SavedQuote {
  const priced = priceQuote(partial.input);
  return {
    ...partial,
    factors: partial.factors ?? priced.factors,
    referReasons: partial.referReasons ?? priced.referReasons,
  };
}

let nextId = 1100;

const store: SavedQuote[] = [
  seedQuote({
    id: "Q-1099",
    cafeName: "Corner Roast",
    createdAt: "14 Dec 2026",
    input: { buildingType: "CONCRETE", staffCount: 3, hasFryer: true, annualRevenue: 200_000 },
    status: "QUOTED",
    price: 1200,
  }),
  seedQuote({
    id: "Q-1098",
    cafeName: "Timber Bean",
    createdAt: "13 Dec 2026",
    input: { buildingType: "WOOD", staffCount: 4, hasFryer: true, annualRevenue: 180_000 },
    status: "REFERRED",
    price: 1450,
  }),
  seedQuote({
    id: "Q-1097",
    cafeName: "Riverfront Brew",
    createdAt: "11 Dec 2026",
    input: { buildingType: "CONCRETE", staffCount: 8, hasFryer: false, annualRevenue: 400_000 },
    status: "APPROVED",
    price: 1250,
    underwriterPrice: 1250,
    underwriterNote: "Looks fine. Standard cover approved at the quoted price.",
  }),
  seedQuote({
    id: "Q-1096",
    cafeName: "Lantern Lane Café",
    createdAt: "10 Dec 2026",
    input: { buildingType: "WOOD", staffCount: 8, hasFryer: true, annualRevenue: 420_000 },
    status: "COUNTER_OFFERED",
    price: 1700,
    underwriterPrice: 1950,
    underwriterNote:
      "We can cover the wooden unit if the fryer has automatic fire suppression. The new price reflects that.",
  }),
  seedQuote({
    id: "Q-1095",
    cafeName: "Big Kitchen Collective",
    createdAt: "8 Dec 2026",
    input: { buildingType: "CONCRETE", staffCount: 22, hasFryer: true, annualRevenue: 1_400_000 },
    status: "DECLINED",
    price: 1600,
    underwriterNote:
      "This café is a bit larger than we cover today. Please try again with a smaller outlet, or ask us about commercial cover.",
  }),
  seedQuote({
    id: "Q-1094",
    cafeName: "Neighbourhood Café",
    createdAt: "2 Dec 2026",
    purchasedAt: "3 Dec 2026",
    input: { buildingType: "CONCRETE", staffCount: 3, hasFryer: true, annualRevenue: 200_000 },
    status: "BOUGHT",
    price: 1200,
  }),
];

export async function createQuote(input: QuoteInput): Promise<SavedQuote> {
  await delay();
  const result = priceQuote(input);
  const quote: SavedQuote = {
    id: `Q-${nextId++}`,
    cafeName: DEFAULT_CAFE,
    createdAt: formatDate(),
    input: { ...input },
    status: result.decision === "REFER" ? "REFERRED" : "QUOTED",
    price: result.price,
    factors: result.factors,
    referReasons: result.referReasons,
  };
  store.unshift(quote);
  return structuredClone(quote);
}

export async function getQuote(id: string): Promise<SavedQuote | null> {
  await delay(180);
  const found = store.find((q) => q.id === id);
  return found ? structuredClone(found) : null;
}

export async function listQuotes(): Promise<SavedQuote[]> {
  await delay(200);
  return structuredClone(store);
}

export async function buyQuote(id: string): Promise<SavedQuote> {
  await delay();
  const index = store.findIndex((q) => q.id === id);
  if (index === -1) {
    throw new Error(`Quote ${id} not found`);
  }
  const current = store[index];
  if (!current) {
    throw new Error(`Quote ${id} not found`);
  }
  if (current.status === "REFERRED" || current.status === "DECLINED") {
    throw new Error(`Quote ${id} cannot be bought in status ${current.status}`);
  }
  if (current.status === "BOUGHT") {
    return structuredClone(current);
  }
  const updated: SavedQuote = {
    ...current,
    status: "BOUGHT",
    purchasedAt: formatDate(),
  };
  store[index] = updated;
  return structuredClone(updated);
}

/** Payable yearly amount for Buy flows. */
export function payablePrice(quote: SavedQuote): number {
  return quote.underwriterPrice ?? quote.price;
}
