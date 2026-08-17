import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createSessionCookie } from "@/lib/session";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");

    if (!email || !password)
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user)
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches)
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });

    if (user.status === "PENDING")
      return NextResponse.json(
        { error: "Your account is pending admin approval" },
        { status: 403 }
      );
    if (user.status === "REJECTED")
      return NextResponse.json(
        { error: "Your account request was rejected" },
        { status: 403 }
      );

    await createSessionCookie({
      sub: user.id,
      role: user.role,
      status: user.status,
      name: user.name,
      email: user.email,
    });

    return NextResponse.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Something went wrong." },
      { status: 500 }
    );
  }
}
