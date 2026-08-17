import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id: customerId } = await params;
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  try {
    const customer = await prisma.customer.findFirst({
      where: { id: customerId, shopkeeperId: session.sub },
    });
    if (!customer) return NextResponse.json({ error: "Customer not found" }, { status: 404 });

    const body = await request.json();
    const amount = Number(body.amount);
    if (!(amount > 0)) {
      return NextResponse.json(
        { error: "Payment amount must be greater than zero" },
        { status: 400 }
      );
    }

    const purchases = await prisma.purchase.findMany({
      where: { customerId, shopkeeperId: session.sub },
      orderBy: { createdAt: "asc" },
    });

    let remaining = amount;
    for (const purchase of purchases) {
      if (remaining <= 0) break;
      const due = purchase.totalAmount - purchase.amountPaid;
      if (due <= 0) continue;

      const applied = Math.min(due, remaining);
      await prisma.purchase.update({
        where: { id: purchase.id },
        data: { amountPaid: purchase.amountPaid + applied },
      });
      remaining -= applied;
    }

    if (remaining > 0) {
      return NextResponse.json(
        { error: "Payment exceeds the customer's total due amount" },
        { status: 400 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Something went wrong." },
      { status: 500 }
    );
  }
}
