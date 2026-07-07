import { Frequency } from "@prisma/client";

/** Price of a single loaf of Sourdough. */
export const PRICE_PER_LOAF_CENTS = 800;

/** Deliveries per (roughly 4-week) billing month, used to size the flat monthly charge. */
export const DELIVERIES_PER_MONTH: Record<Frequency, number> = {
  WEEKLY: 4,
  BIWEEKLY: 2,
};

export const MONTHLY_PRICE_CENTS: Record<Frequency, number> = {
  WEEKLY: PRICE_PER_LOAF_CENTS * DELIVERIES_PER_MONTH.WEEKLY,
  BIWEEKLY: PRICE_PER_LOAF_CENTS * DELIVERIES_PER_MONTH.BIWEEKLY,
};

export function stripePriceIdFor(frequency: Frequency): string {
  const priceId =
    frequency === "WEEKLY"
      ? process.env.STRIPE_PRICE_WEEKLY
      : process.env.STRIPE_PRICE_BIWEEKLY;

  if (!priceId) {
    throw new Error(
      `Missing Stripe price id for ${frequency} plan. Run "npm run seed:stripe" and set the printed values in .env.`
    );
  }

  return priceId;
}

export function formatCents(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}
