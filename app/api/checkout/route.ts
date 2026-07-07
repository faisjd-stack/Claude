import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { stripe } from "@/lib/stripe";
import { stripePriceIdFor } from "@/lib/pricing";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const token = formData.get("token");

  if (typeof token !== "string" || !token) {
    return NextResponse.json({ error: "Missing account token." }, { status: 400 });
  }

  const customer = await prisma.customer.findUnique({ where: { accessToken: token } });

  if (!customer) {
    return NextResponse.json({ error: "Account not found." }, { status: 404 });
  }

  if (customer.status !== "APPROVED") {
    return NextResponse.json(
      { error: "This account is not approved for payment setup yet." },
      { status: 409 }
    );
  }

  let stripeCustomerId = customer.stripeCustomerId;

  if (!stripeCustomerId) {
    const stripeCustomer = await stripe.customers.create({
      name: customer.name,
      email: customer.email,
      phone: customer.phone ?? undefined,
      metadata: { customerId: customer.id },
    });
    stripeCustomerId = stripeCustomer.id;
    await prisma.customer.update({
      where: { id: customer.id },
      data: { stripeCustomerId },
    });
  }

  const origin = process.env.APP_URL ?? request.nextUrl.origin;

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: stripeCustomerId,
    line_items: [{ price: stripePriceIdFor(customer.frequency), quantity: 1 }],
    success_url: `${origin}/status/${customer.accessToken}?checkout=success`,
    cancel_url: `${origin}/status/${customer.accessToken}?checkout=canceled`,
    metadata: { customerId: customer.id },
    subscription_data: { metadata: { customerId: customer.id } },
  });

  if (!session.url) {
    return NextResponse.json({ error: "Could not start checkout." }, { status: 502 });
  }

  return NextResponse.redirect(session.url, { status: 303 });
}
