/**
 * Starter pricing numbers. These are team placeholders (the brief gives none),
 * so every number lives here and can be changed in one place.
 * Each percentage applies to the base price.
 */
export type PricingConfig = {
  basePrice: number;
  loadings: {
    woodenBuilding: number;
    fryer: number;
    staff: number;
    revenue: number;
  };
  staff: { loadingFrom: number; referAbove: number };
  revenue: { loadingAbove: number; referAbove: number };
};

export const pricingConfig: PricingConfig = {
  basePrice: 1_000,
  loadings: {
    woodenBuilding: 0.25,
    fryer: 0.2,
    staff: 0.1,
    revenue: 0.15,
  },
  staff: {
    /** Staff counts from this number up get the staff loading. */
    loadingFrom: 6,
    /** Staff counts above this number are referred. */
    referAbove: 15,
  },
  revenue: {
    /** Revenue above this amount (RM) gets the revenue loading. */
    loadingAbove: 250_000,
    /** Revenue above this amount (RM) is referred. */
    referAbove: 1_000_000,
  },
};
