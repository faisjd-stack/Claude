/**
 * One-time setup script: creates the Stripe Product and the two monthly
 * recurring Prices (weekly-delivery plan, biweekly-delivery plan) used at
 * checkout. Run with `npm run seed:stripe` after setting STRIPE_SECRET_KEY,
 * then copy the printed price IDs into your .env as STRIPE_PRICE_WEEKLY /
 * STRIPE_PRICE_BIWEEKLY.
 */
import { stripe } from "../lib/stripe";
import { MONTHLY_PRICE_CENTS } from "../lib/pricing";

async function main() {
  const product = await stripe.products.create({
    name: "Sourdough Bread Subscription",
    description: "Fresh sourdough loaf, delivered Tuesdays and Thursdays.",
  });

  const weeklyPrice = await stripe.prices.create({
    product: product.id,
    currency: "usd",
    unit_amount: MONTHLY_PRICE_CENTS.WEEKLY,
    recurring: { interval: "month" },
    nickname: "Weekly delivery (monthly billing)",
  });

  const biweeklyPrice = await stripe.prices.create({
    product: product.id,
    currency: "usd",
    unit_amount: MONTHLY_PRICE_CENTS.BIWEEKLY,
    recurring: { interval: "month" },
    nickname: "Biweekly delivery (monthly billing)",
  });

  console.log("Stripe product and prices created.\n");
  console.log("Add these to your .env file:\n");
  console.log(`STRIPE_PRICE_WEEKLY=${weeklyPrice.id}`);
  console.log(`STRIPE_PRICE_BIWEEKLY=${biweeklyPrice.id}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
