import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { generateAccessToken } from "@/lib/tokens";
import { checkDeliveryZone } from "@/lib/deliveryZone";

const DELIVERY_DAYS = ["TUESDAY", "THURSDAY"];
const FREQUENCIES = ["WEEKLY", "BIWEEKLY"];

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const { name, email, phone, address, deliveryDay, frequency } = body as Record<
    string,
    unknown
  >;

  if (typeof name !== "string" || name.trim().length === 0) {
    return NextResponse.json({ error: "Name is required." }, { status: 400 });
  }
  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "A valid email is required." }, { status: 400 });
  }
  if (typeof address !== "string" || address.trim().length === 0) {
    return NextResponse.json({ error: "Delivery address is required." }, { status: 400 });
  }
  if (typeof deliveryDay !== "string" || !DELIVERY_DAYS.includes(deliveryDay)) {
    return NextResponse.json({ error: "Choose a valid delivery day." }, { status: 400 });
  }
  if (typeof frequency !== "string" || !FREQUENCIES.includes(frequency)) {
    return NextResponse.json({ error: "Choose a valid delivery frequency." }, { status: 400 });
  }

  const trimmedAddress = address.trim();

  // If we can confirm the address is within the delivery radius, skip
  // manual review. Any geocoding failure falls back to manual review
  // rather than blocking signup.
  let zoneCheck: Awaited<ReturnType<typeof checkDeliveryZone>> = {
    coordinates: null,
    distanceMiles: null,
    withinZone: false,
  };
  try {
    zoneCheck = await checkDeliveryZone(trimmedAddress);
  } catch (err) {
    console.error("Delivery zone check failed:", err);
  }

  try {
    const customer = await prisma.customer.create({
      data: {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone: typeof phone === "string" && phone.trim() ? phone.trim() : null,
        address: trimmedAddress,
        deliveryDay: deliveryDay as "TUESDAY" | "THURSDAY",
        frequency: frequency as "WEEKLY" | "BIWEEKLY",
        accessToken: generateAccessToken(),
        latitude: zoneCheck.coordinates?.lat ?? null,
        longitude: zoneCheck.coordinates?.lng ?? null,
        ...(zoneCheck.withinZone
          ? { status: "APPROVED", autoApproved: true, reviewedAt: new Date() }
          : {}),
      },
    });

    return NextResponse.json({ accessToken: customer.accessToken }, { status: 201 });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      return NextResponse.json(
        { error: "An account with that email already exists. Check your original status link." },
        { status: 409 }
      );
    }
    throw err;
  }
}
