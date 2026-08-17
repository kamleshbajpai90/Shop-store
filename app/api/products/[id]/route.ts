import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  try {
    const existing = await prisma.product.findFirst({ where: { id, shopkeeperId: session.sub } });
    if (!existing) return NextResponse.json({ error: "Product not found" }, { status: 404 });

    const body = await request.json();
    const name = String(body.name ?? "").trim();
    const price = Number(body.price);
    if (!name) return NextResponse.json({ error: "Product name is required" }, { status: 400 });
    if (!(price > 0))
      return NextResponse.json({ error: "Price must be greater than 0" }, { status: 400 });

    const product = await prisma.product.update({ where: { id }, data: { name, price } });
    return NextResponse.json(product);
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
    const existing = await prisma.product.findFirst({ where: { id, shopkeeperId: session.sub } });
    if (!existing) return NextResponse.json({ error: "Product not found" }, { status: 404 });

    const referencingPurchase = await prisma.purchase.findFirst({
      where: { items: { some: { productId: id } }, shopkeeperId: session.sub },
    });
    if (referencingPurchase) {
      return NextResponse.json(
        { error: "Cannot delete a product used in existing purchases" },
        { status: 400 }
      );
    }

    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Something went wrong." },
      { status: 500 }
    );
  }
}
