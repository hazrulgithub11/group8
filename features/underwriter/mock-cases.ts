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
    clientId: businessName,
    businessName,
    input,
    result: priceQuote(input),
    status: "REFERRED",
    createdAt: new Date(now - hoursAgo * HOUR).toISOString(),
    finalPrice: null,
    underwriterNote: null,
    decidedAt: null,
  });

  const decided = (
    quote: QuoteCase,
    status: "APPROVED" | "COUNTER_OFFERED" | "DECLINED",
    hoursAgo: number,
    finalPrice: number | null,
    underwriterNote: string | null,
  ): QuoteCase => ({
    ...quote,
    status,
    finalPrice,
    underwriterNote,
    decidedAt: new Date(now - hoursAgo * HOUR).toISOString(),
  });

  return [
    // Earlier cases for clients who are also waiting now.
    decided(
      referred("Q-0874", "Kopi Corner", 8_790, {
        buildingType: "WOOD",
        staffCount: 3,
        hasFryer: true,
        annualRevenue: 140_000,
      }),
      "APPROVED",
      8_764,
      1_450,
      null,
    ),
    decided(
      referred("Q-0902", "Harbour Street Bakery", 8_410, {
        buildingType: "CONCRETE",
        staffCount: 16,
        hasFryer: false,
        annualRevenue: 610_000,
      }),
      "COUNTER_OFFERED",
      8_380,
      1_350,
      "The price allows for the larger team you plan to hire this year.",
    ),
    referred("Q-1044", "Old Town Toast", 38.5, {
      buildingType: "WOOD",
      staffCount: 9,
      hasFryer: true,
      annualRevenue: 420_000,
    }),
    referred("Q-1053", "Lorong Larder", 14.3, {
      buildingType: "CONCRETE",
      staffCount: 26,
      hasFryer: true,
      annualRevenue: 1_350_000,
    }),
    referred("Q-1056", "Timber & Tea", 9.7, {
      buildingType: "WOOD",
      staffCount: 5,
      hasFryer: true,
      annualRevenue: 230_000,
    }),
    referred("Q-1059", "Pier 9 Canteen", 2.4, {
      buildingType: "CONCRETE",
      staffCount: 19,
      hasFryer: true,
      annualRevenue: 760_000,
    }),
    decided(
      referred("Q-1031", "Bayside Beans", 98, {
        buildingType: "CONCRETE",
        staffCount: 17,
        hasFryer: false,
        annualRevenue: 540_000,
      }),
      "APPROVED",
      71,
      1_250,
      null,
    ),
    decided(
      referred("Q-1034", "Nasi & Co", 90, {
        buildingType: "CONCRETE",
        staffCount: 14,
        hasFryer: true,
        annualRevenue: 1_100_000,
      }),
      "APPROVED",
      66,
      1_450,
      null,
    ),
    decided(
      referred("Q-1036", "Smokehouse 88", 83, {
        buildingType: "WOOD",
        staffCount: 34,
        hasFryer: true,
        annualRevenue: 2_400_000,
      }),
      "DECLINED",
      50,
      null,
      "We can't cover a fryer in a wooden building at this size. Moving the kitchen to a concrete unit would change that.",
    ),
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
