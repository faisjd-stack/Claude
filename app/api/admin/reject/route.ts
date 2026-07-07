import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const customerId = body?.customerId;

  if (typeof customerId !== "string") {
    return NextResponse.json({ error: "Missing customerId." }, { status: 400 });
  }

  const customer = await prisma.customer.findUnique({ where: { id: customerId } });
  if (!customer || !["PENDING", "APPROVED"].includes(customer.status)) {
    return NextResponse.json(
      { error: "Account is not pending review or awaiting payment." },
      { status: 409 }
    );
  }

  await prisma.customer.update({
    where: { id: customerId },
    data: { status: "REJECTED", reviewedAt: new Date() },
  });

  return NextResponse.json({ ok: true });
}
