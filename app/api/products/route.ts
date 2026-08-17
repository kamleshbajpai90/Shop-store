import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";

export async function GET() {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const products = await prisma.product.findMany({
    where: { shopkeeperId: session.sub },
    orderBy: { name: "asc" },
  });
  return NextResponse.json(products);
}

export async function POST(request: NextRequest) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  try {
    const body = await request.json();
    const name = String(body.name ?? "").trim();
    const price = Number(body.price);
    if (!name) return NextResponse.json({ error: "Product name is required" }, { status: 400 });
    if (!(price > 0))
      return NextResponse.json({ error: "Price must be greater than 0" }, { status: 400 });

    const product = await prisma.product.create({
      data: { name, price, shopkeeperId: session.sub },
    });
    return NextResponse.json(product, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Something went wrong." },
      { status: 500 }
    );
  }
}
