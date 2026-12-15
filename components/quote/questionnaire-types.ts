import type { BuildingType, QuoteInput } from "@/types/quote";

/** Sections on the proposal questionnaire (café-insurance-questionnaire.md). */
export type QuestionnaireSectionId = "A" | "B" | "C" | "D" | "E";

export const QUESTIONNAIRE_SECTIONS: {
  id: QuestionnaireSectionId;
  label: string;
  title: string;
  blurb: string;
}[] = [
  {
    id: "A",
    label: "Business",
    title: "Business details",
    blurb: "Who and what is insured",
  },
  {
    id: "B",
    label: "Premises",
    title: "Premises",
    blurb: "Fire and property risk",
  },
  {
    id: "C",
    label: "Kitchen",
    title: "Kitchen and cooking",
    blurb: "Main fire hazard",
  },
  {
    id: "D",
    label: "Safety",
    title: "Fire safety and security",
    blurb: "What reduces risk",
  },
  {
    id: "E",
    label: "Cover",
    title: "Claims and cover",
    blurb: "What the policy pays",
  },
];

export type BusinessType = "CAFE" | "BAKERY" | "RESTAURANT" | "BAR" | "FOOD_STALL";
export type YearsInOperation = "NEW" | "UNDER_2" | "TWO_TO_5" | "OVER_5";
export type OpeningHours = "DAY_ONLY" | "UNTIL_MIDNIGHT" | "TWENTY_FOUR";
export type BuildingConstruction = "CONCRETE" | "WOOD" | "MIXED";
export type RoofMaterial = "CONCRETE" | "METAL" | "ATTAP";
export type BuildingAge = "UNDER_20" | "TWENTY_TO_40" | "OVER_40";
export type Tenure = "OWN" | "RENT";
export type LocationType = "STANDALONE" | "SHOPLOT" | "MALL" | "FOOD_COURT";
export type Neighbour = "SHOPS" | "HOMES" | "HAZARDOUS";
export type CookingFuel = "ELECTRIC" | "PIPED_GAS" | "LPG";
export type HoodCleanFrequency = "MONTHLY" | "QUARTERLY" | "YEARLY" | "NEVER";
export type BombaCertificate = "YES" | "NO" | "NOT_REQUIRED";
export type SecurityFeature = "CCTV" | "ALARM" | "GRILLES";
export type ClaimsCount = "ZERO" | "ONE" | "TWO_OR_MORE";
export type CoverNeed = "FIRE" | "BURGLARY" | "PUBLIC_LIABILITY" | "BUSINESS_INTERRUPTION";
export type CoverLevel = "BASIC" | "PREMIUM";

export type QuestionnaireDraft = {
  // A — Business
  businessName: string;
  ssmNumber: string;
  premisesAddress: string;
  postcode: string;
  businessType: BusinessType | null;
  yearsInOperation: YearsInOperation | null;
  staffCount: number;
  annualRevenue: number;
  openingHours: OpeningHours | null;

  // B — Premises (buildingConstruction drives engine buildingType)
  buildingConstruction: BuildingConstruction | null;
  roofMaterial: RoofMaterial | null;
  buildingAge: BuildingAge | null;
  tenure: Tenure | null;
  locationType: LocationType | null;
  neighbour: Neighbour | null;
  floodedLast5Years: boolean | null;

  // C — Kitchen
  hasFryer: boolean;
  fryerCount: number;
  cookingFuel: CookingFuel | null;
  openFlameCooking: boolean | null;
  hoodCleanFrequency: HoodCleanFrequency | null;

  // D — Safety
  extinguishersServiced: boolean | null;
  kitchenSuppression: boolean | null;
  smokeDetectors: boolean | null;
  sprinklers: boolean | null;
  bombaCertificate: BombaCertificate | null;
  security: SecurityFeature[];

  // E — Cover
  claimsCount: ClaimsCount | null;
  claimsDetails: string;
  declinedOrCancelled: boolean | null;
  declinedReason: string;
  renovationValue: number;
  stockValue: number;
  coverNeeded: CoverNeed[];
  coverLevel: CoverLevel;
  declarationAccepted: boolean;
};

export type QuestionnaireErrors = {
  buildingConstruction?: string;
  staffCount?: string;
  annualRevenue?: string;
  declarationAccepted?: string;
};

export const emptyDraft: QuestionnaireDraft = {
  businessName: "",
  ssmNumber: "",
  premisesAddress: "",
  postcode: "",
  businessType: null,
  yearsInOperation: null,
  staffCount: 0,
  annualRevenue: 0,
  openingHours: null,

  buildingConstruction: null,
  roofMaterial: null,
  buildingAge: null,
  tenure: null,
  locationType: null,
  neighbour: null,
  floodedLast5Years: null,

  hasFryer: false,
  fryerCount: 0,
  cookingFuel: null,
  openFlameCooking: null,
  hoodCleanFrequency: null,

  extinguishersServiced: null,
  kitchenSuppression: null,
  smokeDetectors: null,
  sprinklers: null,
  bombaCertificate: null,
  security: [],

  claimsCount: null,
  claimsDetails: "",
  declinedOrCancelled: null,
  declinedReason: "",
  renovationValue: 0,
  stockValue: 0,
  coverNeeded: ["FIRE"],
  coverLevel: "BASIC",
  declarationAccepted: false,
};

/** Fields the pricing engine needs today (IN ENGINE in the questionnaire doc). */
export function validateDraft(draft: QuestionnaireDraft): QuestionnaireErrors {
  const errors: QuestionnaireErrors = {};
  if (draft.buildingConstruction == null) {
    errors.buildingConstruction = "Please choose concrete, wood, or mixed.";
  }
  if (!Number.isFinite(draft.staffCount) || draft.staffCount < 1) {
    errors.staffCount = "Enter at least 1 staff member.";
  }
  if (!Number.isFinite(draft.annualRevenue) || draft.annualRevenue <= 0) {
    errors.annualRevenue = "Enter a yearly revenue above RM 0.";
  }
  if (!draft.declarationAccepted) {
    errors.declarationAccepted = "Please confirm your answers are true and complete.";
  }
  return errors;
}

export function isDraftValid(draft: QuestionnaireDraft): boolean {
  return Object.keys(validateDraft(draft)).length === 0;
}

/**
 * Maps construction to the current pricing input.
 * Mixed is treated as WOOD until the engine gains a MIXED rule (REFER in the proposal).
 */
export function toBuildingType(construction: BuildingConstruction): BuildingType {
  if (construction === "CONCRETE") return "CONCRETE";
  return "WOOD";
}

export function draftToInput(draft: QuestionnaireDraft): QuoteInput {
  if (draft.buildingConstruction == null) {
    throw new Error("Building construction is required");
  }
  return {
    buildingType: toBuildingType(draft.buildingConstruction),
    staffCount: draft.staffCount,
    hasFryer: draft.hasFryer,
    annualRevenue: draft.annualRevenue,
  };
}

export function sectionHasEngineError(
  section: QuestionnaireSectionId,
  errors: QuestionnaireErrors,
): boolean {
  if (section === "A") return Boolean(errors.staffCount || errors.annualRevenue);
  if (section === "B") return Boolean(errors.buildingConstruction);
  if (section === "E") return Boolean(errors.declarationAccepted);
  return false;
}
