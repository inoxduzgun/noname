import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";

const CART_COOKIE = "cartId";

/**
 * Aktif sepeti getirir (yoksa oluşturur).
 * - Girişli kullanıcı: kullanıcıya bağlı sepet; cookie sepeti varsa birleştirilir.
 * - Misafir: cookie'deki sepet.
 */
export async function getOrCreateCart() {
  const session = await auth();
  const jar = await cookies();
  const cookieCartId = jar.get(CART_COOKIE)?.value;

  if (session?.user?.id) {
    const userId = parseInt(session.user.id, 10);
    let userCart = await db.cart.findUnique({ where: { userId } });
    if (!userCart) {
      userCart = await db.cart.create({ data: { userId } });
    }
    // Misafir sepetini birleştir
    if (cookieCartId && cookieCartId !== userCart.id) {
      const guest = await db.cart.findUnique({
        where: { id: cookieCartId },
        include: { items: true },
      });
      if (guest && guest.userId == null) {
        for (const item of guest.items) {
          await db.cartItem.upsert({
            where: {
              cartId_variantId: { cartId: userCart.id, variantId: item.variantId },
            },
            update: { qty: { increment: item.qty } },
            create: { cartId: userCart.id, variantId: item.variantId, qty: item.qty },
          });
        }
        await db.cart.delete({ where: { id: guest.id } });
      }
    }
    return userCart;
  }

  // Misafir
  if (cookieCartId) {
    const cart = await db.cart.findUnique({ where: { id: cookieCartId } });
    if (cart) return cart;
  }
  return db.cart.create({ data: {} });
}

/** Cookie'ye sepet id yazılması gereken durumlar için */
export async function ensureCartCookie(cartId: string) {
  const jar = await cookies();
  if (jar.get(CART_COOKIE)?.value !== cartId) {
    jar.set(CART_COOKIE, cartId, {
      httpOnly: true,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 90,
      path: "/",
    });
  }
}

/** Sepet içeriği (ürün/varyant detaylarıyla) */
export async function getCartDetails() {
  const cart = await getOrCreateCart();
  const items = await db.cartItem.findMany({
    where: { cartId: cart.id },
    include: {
      variant: {
        include: {
          product: {
            select: {
              name: true,
              slug: true,
              images: { orderBy: { sortOrder: "asc" }, take: 1 },
            },
          },
        },
      },
    },
    orderBy: { id: "asc" },
  });

  const lines = items.map((i) => ({
    id: i.id,
    qty: i.qty,
    variantId: i.variantId,
    sku: i.variant.sku,
    sizeLabel: i.variant.sizeLabel,
    price: i.variant.price,
    stock: i.variant.stock,
    minOrderQty: i.variant.minOrderQty,
    productName: i.variant.product.name,
    productSlug: i.variant.product.slug,
    image: i.variant.product.images[0]?.url ?? null,
    lineTotal: (i.variant.price ?? 0) * i.qty,
  }));

  const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
  return { cart, lines, subtotal };
}
