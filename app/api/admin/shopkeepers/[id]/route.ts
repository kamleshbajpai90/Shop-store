import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/session";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  if (session.role !== "ADMIN")
    return NextResponse.json({ error: "Admins only" }, { status: 403 });

  try {
    const body = await request.json();
    const status = body.status;
    if (status !== "APPROVED" && status !== "REJECTED")
      return NextResponse.json(
        { error: "status must be APPROVED or REJECTED" },
        { status: 400 }
      );

    const shopkeeper = await prisma.user.findUnique({ where: { id } });
    if (!shopkeeper || shopkeeper.role !== "SHOPKEEPER")
      return NextResponse.json({ error: "Shopkeeper not found" }, { status: 404 });

    const updated = await prisma.user.update({ where: { id }, data: { status } });
    return NextResponse.json({
      id: updated.id,
      name: updated.name,
      email: updated.email,
      status: updated.status,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Something went wrong." },
      { status: 500 }
    );
  }
}
