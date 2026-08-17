import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";
import type { Purchase } from "@/app/generated/prisma";

function withBalances(
  customers: Array<{
    id: string;
    name: string;
    phone: string | null;
    purchases: Purchase[];
  }>
) {
  return customers.map((customer) => {
    const totalAmount = customer.purchases.reduce((sum, p) => sum + p.totalAmount, 0);
    const totalPaid = customer.purchases.reduce((sum, p) => sum + p.amountPaid, 0);
    const amountDue = totalAmount - totalPaid;
    return {
      id: customer.id,
      name: customer.name,
      phone: customer.phone,
      totalAmount,
      totalPaid,
      amountDue,
      status: amountDue <= 0 ? ("paid" as const) : ("unpaid" as const),
      purchaseCount: customer.purchases.length,
    };
  });
}

export async function GET() {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const customers = await prisma.customer.findMany({
    where: { shopkeeperId: session.sub },
    include: { purchases: true },
    orderBy: { name: "asc" },
  });
  return NextResponse.json(withBalances(customers));
}

export async function POST(request: NextRequest) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  try {
    const body = await request.json();
    const name = String(body.name ?? "").trim();
    if (!name) return NextResponse.json({ error: "Customer name is required" }, { status: 400 });

    const customer = await prisma.customer.create({
      data: {
        name,
        phone: String(body.phone ?? "").trim() || undefined,
        shopkeeperId: session.sub,
      },
    });
    return NextResponse.json(customer, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Something went wrong." },
      { status: 500 }
    );
  }
}
