import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  try {
    const existing = await prisma.customer.findFirst({
      where: { id, shopkeeperId: session.sub },
    });
    if (!existing) return NextResponse.json({ error: "Customer not found" }, { status: 404 });

    const body = await request.json();
    const name = String(body.name ?? "").trim();
    if (!name) return NextResponse.json({ error: "Customer name is required" }, { status: 400 });

    const customer = await prisma.customer.update({
      where: { id },
      data: { name, phone: String(body.phone ?? "").trim() || null },
    });
    return NextResponse.json(customer);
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
    const existing = await prisma.customer.findFirst({
      where: { id, shopkeeperId: session.sub },
    });
    if (!existing) return NextResponse.json({ error: "Customer not found" }, { status: 404 });

    const referencingPurchase = await prisma.purchase.findFirst({
      where: { customerId: id, shopkeeperId: session.sub },
    });
    if (referencingPurchase) {
      return NextResponse.json(
        { error: "Cannot delete a customer with existing purchases" },
        { status: 400 }
      );
    }

    await prisma.customer.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Something went wrong." },
      { status: 500 }
    );
  }
}
