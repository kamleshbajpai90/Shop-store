import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  try {
    const existing = await prisma.purchase.findFirst({
      where: { id, shopkeeperId: session.sub },
    });
    if (!existing) return NextResponse.json({ error: "Purchase not found" }, { status: 404 });

    const body = await request.json();
    const items = Array.isArray(body.items) ? body.items : [];
    const amountPaid = Number(body.amountPaid) || 0;

    if (!items.length)
      return NextResponse.json({ error: "At least one product is required" }, { status: 400 });

    const totalAmount = items.reduce(
      (sum: number, item: { price: number; quantity: number }) =>
        sum + item.price * item.quantity,
      0
    );

    const purchase = await prisma.purchase.update({
      where: { id },
      data: { items, totalAmount, amountPaid },
    });
    return NextResponse.json(purchase);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Something went wrong." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  try {
    const existing = await prisma.purchase.findFirst({
      where: { id, shopkeeperId: session.sub },
    });
    if (!existing) return NextResponse.json({ error: "Purchase not found" }, { status: 404 });

    await prisma.purchase.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Something went wrong." },
      { status: 500 }
    );
  }
}
