import { pricingConfig, type PricingConfig } from "@/config/pricing";
import type {
  ConversationTurn,
  UnderwriterBrief,
} from "@/schemas/underwriter-summary.schema";
import type { PriceResult, QuoteInput } from "@/types/quote";

type RiskFlag = UnderwriterBrief["riskFlags"][number];

/** Safety measures we look for in what the customer wrote. */
const MITIGATION_KEYWORDS: { pattern: RegExp; label: string }[] = [
  { pattern: /extinguisher/i, label: "Fire extinguisher on site" },
  {
    pattern: /suppression|ansul|wet chemical/i,
    label: "Kitchen fire suppression system",
  },
  { pattern: /sprinkler/i, label: "Sprinklers" },
  { pattern: /fire blanket/i, label: "Fire blanket" },
  {
    pattern: /smoke (alarm|detector)|fire alarm/i,
    label: "Fire or smoke alarm",
  },
  { pattern: /hood|extractor|exhaust/i, label: "Kitchen hood or extractor" },
];

/** Requests we look for in what the customer wrote. */
const REQUEST_KEYWORDS: { pattern: RegExp; label: string }[] = [
  {
    pattern: /discount|cheaper|lower (the )?price|too expensive|reduce/i,
    label: "Asked for a lower price",
  },
  { pattern: /call (me|back)|phone/i, label: "Asked for a call back" },
  { pattern: /urgent|asap|today|this week/i, label: "Needs cover soon" },
];

const SEVERITY_ORDER: Record<RiskFlag["severity"], number> = {
  HIGH: 0,
  MEDIUM: 1,
  LOW: 2,
};

function formatRM(amount: number): string {
  return `RM ${amount.toLocaleString("en-MY")}`;
}

function matchKeywords(
  texts: string[],
  keywords: { pattern: RegExp; label: string }[],
): string[] {
  const customerText = texts.join("\n");
  return keywords
    .filter(({ pattern }) => pattern.test(customerText))
    .map(({ label }) => label);
}

/** Turns the answers into risk flags, using the same limits as the pricing engine. */
export function getRiskFlags(
  input: QuoteInput,
  config: PricingConfig = pricingConfig,
): RiskFlag[] {
  const flags: RiskFlag[] = [];
  const wood = input.buildingType === "WOOD";

  if (wood && input.hasFryer) {
    flags.push({
      factor: "Fryer in a wooden building",
      detail:
        "A kitchen fire can spread quickly through a timber building. This alone sends the case to review.",
      severity: "HIGH",
    });
  } else if (wood) {
    flags.push({
      factor: "Wooden building",
      detail: "Timber burns faster than concrete. Already priced in.",
      severity: "LOW",
    });
  } else if (input.hasFryer) {
    flags.push({
      factor: "Kitchen with a fryer",
      detail: "Hot oil raises the fire risk. Already priced in.",
      severity: "LOW",
    });
  }

  if (input.staffCount > config.staff.referAbove) {
    flags.push({
      factor: `More than ${config.staff.referAbove} staff`,
      detail: `${input.staffCount} staff is above the instant-quote limit, so liability claims are more likely.`,
      severity: "MEDIUM",
    });
  } else if (input.staffCount >= config.staff.loadingFrom) {
    flags.push({
      factor: "Larger team",
      detail: `${input.staffCount} staff. Already priced in.`,
      severity: "LOW",
    });
  }

  if (input.annualRevenue > config.revenue.referAbove) {
    flags.push({
      factor: `Yearly revenue over ${formatRM(config.revenue.referAbove)}`,
      detail: `${formatRM(input.annualRevenue)} is above the instant-quote limit, so a loss would cost more.`,
      severity: "MEDIUM",
    });
  } else if (input.annualRevenue > config.revenue.loadingAbove) {
    flags.push({
      factor: "Higher revenue",
      detail: `${formatRM(input.annualRevenue)} a year. Already priced in.`,
      severity: "LOW",
    });
  }

  return flags.sort(
    (a, b) => SEVERITY_ORDER[a.severity] - SEVERITY_ORDER[b.severity],
  );
}

function getOpenQuestions(
  input: QuoteInput,
  mitigations: string[],
  config: PricingConfig,
): string[] {
  const questions: string[] = [];
  if (input.buildingType === "WOOD" && input.hasFryer) {
    if (!mitigations.includes("Kitchen fire suppression system")) {
      questions.push("Is there a fire suppression system over the fryer?");
    }
    if (!mitigations.includes("Fire extinguisher on site")) {
      questions.push(
        "Is there a serviced fire extinguisher next to the fryer?",
      );
    }
    questions.push("How often is the kitchen hood and duct cleaned?");
  }
  if (input.staffCount > config.staff.referAbove) {
    questions.push("How many staff work on site at the same time?");
    questions.push(
      "Have there been any staff injury claims in the last 3 years?",
    );
  }
  if (input.annualRevenue > config.revenue.referAbove) {
    questions.push("Can the customer share last year's accounts?");
    questions.push("Is there more than one outlet?");
  }
  return questions;
}

function getSuggestion(
  flags: RiskFlag[],
  mitigations: string[],
): Pick<UnderwriterBrief, "suggestedAction" | "suggestedActionReason"> {
  const high = flags.filter((f) => f.severity === "HIGH");
  const medium = flags.filter((f) => f.severity === "MEDIUM");

  if (high.length > 0 && mitigations.length === 0) {
    return {
      suggestedAction: "NEEDS_MORE_INFO",
      suggestedActionReason:
        "There is a high fire risk and no safety measures are known yet. Ask the open questions before deciding.",
    };
  }
  if (high.length > 0 || medium.length > 1) {
    return {
      suggestedAction: "COUNTER_OFFER",
      suggestedActionReason:
        high.length > 0
          ? "The fire risk is high but some safety measures are in place. Consider offering cover at a higher price."
          : "More than one limit is exceeded. Consider offering cover at a higher price.",
    };
  }
  return {
    suggestedAction: "APPROVE",
    suggestedActionReason:
      "Only one limit is exceeded and the risk is moderate. The suggested price may be enough.",
  };
}

/**
 * Builds the underwriter brief from fixed rules: the answers, the pricing
 * result and keywords in what the customer said (their chat turns, plus any
 * staff notes passed in `notes`, such as the agent's note and messages). No AI is involved, so
 * it needs no API key and always gives the same brief for the same case.
 */
export function summarizeForUnderwriter(
  args: {
    cafeName?: string;
    input: QuoteInput;
    priceResult: PriceResult;
    conversation?: ConversationTurn[];
    notes?: string[];
  },
  config: PricingConfig = pricingConfig,
): UnderwriterBrief {
  const { cafeName, input, priceResult, conversation = [], notes = [] } = args;
  const texts = [
    ...conversation
      .filter((turn) => turn.role === "customer")
      .map((turn) => turn.text),
    ...notes,
  ];
  const flags = getRiskFlags(input, config);
  const mitigations = matchKeywords(texts, MITIGATION_KEYWORDS);
  const reasons = priceResult.referReasons.length
    ? priceResult.referReasons.map((r) => r.toLowerCase()).join("; ")
    : "no refer rule";

  return {
    headline: `${cafeName ?? "This café"} was referred for review: ${reasons}.`,
    businessSummary:
      `${input.buildingType === "WOOD" ? "Wooden" : "Concrete"} building, ` +
      `${input.staffCount} staff, ` +
      `${input.hasFryer ? "a kitchen with a fryer" : "no fryer"}, ` +
      `and yearly revenue of ${formatRM(input.annualRevenue)}. ` +
      `The indicative price is ${formatRM(priceResult.price)} a year.`,
    riskFlags: flags,
    mitigations,
    customerRequests: matchKeywords(texts, REQUEST_KEYWORDS),
    openQuestions: getOpenQuestions(input, mitigations, config),
    ...getSuggestion(flags, mitigations),
  };
}
