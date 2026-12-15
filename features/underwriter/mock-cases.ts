import type { QuoteCase } from "@/features/underwriter/types";
import { priceQuote } from "@/services/pricing.service";
import type { QuoteInput } from "@/types/quote";

const HOUR = 3_600_000;

/** Demo cases, priced by the real engine so reasons and prices always match it. */
export function createMockCases(now: number = Date.now()): QuoteCase[] {
  const referred = (
    id: string,
    businessName: string,
    hoursAgo: number,
    input: QuoteInput,
  ): QuoteCase => ({
    id,
    businessName,
    input,
    result: priceQuote(input),
    status: "REFERRED",
    createdAt: new Date(now - hoursAgo * HOUR).toISOString(),
    finalPrice: null,
    underwriterNote: null,
    decidedAt: null,
  });

  return [
    referred("Q-1042", "Kopi Corner", 51.4, {
      buildingType: "WOOD",
      staffCount: 4,
      hasFryer: true,
      annualRevenue: 180_000,
    }),
    referred("Q-1047", "Warung Pak Din", 27.2, {
      buildingType: "WOOD",
      staffCount: 18,
      hasFryer: true,
      annualRevenue: 640_000,
    }),
    referred("Q-1051", "Harbour Street Bakery", 19.8, {
      buildingType: "CONCRETE",
      staffCount: 22,
      hasFryer: false,
      annualRevenue: 890_000,
    }),
    referred("Q-1058", "The Frying Dutchman", 6.1, {
      buildingType: "WOOD",
      staffCount: 31,
      hasFryer: true,
      annualRevenue: 1_750_000,
    }),
    referred("Q-1060", "Mia's Brunch House", 0.6, {
      buildingType: "CONCRETE",
      staffCount: 12,
      hasFryer: true,
      annualRevenue: 1_200_000,
    }),
    {
      ...referred("Q-1039", "Rumah Teh", 74, {
        buildingType: "WOOD",
        staffCount: 7,
        hasFryer: true,
        annualRevenue: 310_000,
      }),
      status: "COUNTER_OFFERED",
      finalPrice: 1_950,
      underwriterNote:
        "The price is higher because the fryer sits against a timber wall and there is no fire suppression system.",
      decidedAt: new Date(now - 45 * HOUR).toISOString(),
    },
  ];
}
