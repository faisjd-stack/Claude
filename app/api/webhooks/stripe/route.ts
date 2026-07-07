import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";

async function setStatusByCustomerId(
  customerId: string | undefined,
  data: Parameters<typeof prisma.customer.update>[0]["data"]
) {
  if (!customerId) return;
  const customer = await prisma.customer.findUnique({ where: { id: customerId } });
  if (!customer) return;
  await prisma.customer.update({ where: { id: customerId }, data });
}

export async function POST(request: NextRequest) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return NextResponse.json({ error: "Webhook secret not configured." }, { status: 500 });
  }

  const signature = request.headers.get("stripe-signature");
  const rawBody = await request.text();

  let event: Stripe.Event;
  try {
    if (!signature) throw new Error("Missing stripe-signature header");
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid signature";
    return NextResponse.json({ error: `Webhook signature verification failed: ${message}` }, { status: 400 });
  }

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session;
      const customerId = session.metadata?.customerId;
      const subscriptionId =
        typeof session.subscription === "string" ? session.subscription : session.subscription?.id;

      await setStatusByCustomerId(customerId, {
        status: "ACTIVE",
        stripeSubscriptionId: subscriptionId ?? null,
      });
      break;
    }

    case "customer.subscription.deleted": {
      const subscription = event.data.object as Stripe.Subscription;
      const customerId = subscription.metadata?.customerId;
      await setStatusByCustomerId(customerId, { status: "CANCELED" });
      break;
    }

    default:
      break;
  }

  return NextResponse.json({ received: true });
}
