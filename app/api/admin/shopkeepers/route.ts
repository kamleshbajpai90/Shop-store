import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";

export async function GET(request: NextRequest) {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  if (session.role !== "ADMIN")
    return NextResponse.json({ error: "Admins only" }, { status: 403 });

  const statusParam = request.nextUrl.searchParams.get("status");
  const status =
    statusParam === "PENDING" || statusParam === "APPROVED" || statusParam === "REJECTED"
      ? statusParam
      : undefined;

  const shopkeepers = await prisma.user.findMany({
    where: { role: "SHOPKEEPER", ...(status ? { status } : {}) },
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, email: true, status: true, createdAt: true },
  });

  return NextResponse.json(shopkeepers);
}
