import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function GET() {
  let count = 0;
  const session = await auth();
  if (session?.user?.id) {
    const cart = await db.cart.findUnique({
      where: { userId: parseInt(session.user.id, 10) },
      include: { items: { select: { qty: true } } },
    });
    count = cart?.items.reduce((s, i) => s + i.qty, 0) ?? 0;
  } else {
    const jar = await cookies();
    const cartId = jar.get("cartId")?.value;
    if (cartId) {
      const cart = await db.cart.findUnique({
        where: { id: cartId },
        include: { items: { select: { qty: true } } },
      });
      count = cart?.items.reduce((s, i) => s + i.qty, 0) ?? 0;
    }
  }
  return NextResponse.json({ count });
}
