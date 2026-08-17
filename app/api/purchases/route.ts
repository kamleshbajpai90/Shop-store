import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";

export async function GET() {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const purchases = await prisma.purchase.findMany({
    where: { shopkeeperId: session.sub },
    include: { customer: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(
    purchases.map((purchase) => ({
      id: purchase.id,
      customerId: purchase.customerId,
      customerName: purchase.customer.name,
      items: purchase.items,
      totalAmount: purchase.totalAmount,
      amountPaid: purchase.amountPaid,
      amountDue: purchase.totalAmount - purchase.amountPaid,
      createdAt: purchase.createdAt,
    }))
  );
}

export async function POST(request: NextRequest) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  try {
    const body = await request.json();
    const customerId = String(body.customerId ?? "");
    const items = Array.isArray(body.items) ? body.items : [];
    const amountPaid = Number(body.amountPaid) || 0;

    if (!customerId)
      return NextResponse.json({ error: "Please select a customer" }, { status: 400 });
    if (!items.length)
      return NextResponse.json({ error: "At least one product is required" }, { status: 400 });

    const customer = await prisma.customer.findFirst({
      where: { id: customerId, shopkeeperId: session.sub },
    });
    if (!customer) return NextResponse.json({ error: "Invalid customer" }, { status: 400 });

    const totalAmount = items.reduce(
      (sum: number, item: { price: number; quantity: number }) =>
        sum + item.price * item.quantity,
      0
    );

    const purchase = await prisma.purchase.create({
      data: { customerId, items, totalAmount, amountPaid, shopkeeperId: session.sub },
    });
    return NextResponse.json(purchase, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Something went wrong." },
      { status: 500 }
    );
  }
}
