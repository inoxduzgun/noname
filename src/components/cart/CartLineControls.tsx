"use client";

import { useTransition } from "react";
import { updateCartItem, removeCartItem } from "@/actions/cart";

export default function CartLineControls({
  itemId,
  qty,
  minQty,
}: {
  itemId: number;
  qty: number;
  minQty: number;
}) {
  const [pending, startTransition] = useTransition();

  function setQty(next: number) {
    startTransition(async () => {
      await updateCartItem(itemId, next);
    });
  }

  return (
    <div className="flex shrink-0 items-center gap-2">
      <div className="flex items-center rounded-lg border border-border">
        <button
          type="button"
          aria-label="Azalt"
          disabled={pending}
          onClick={() => setQty(Math.max(minQty, qty - 1))}
          className="px-2.5 py-1.5 text-muted hover:text-accent disabled:opacity-40"
        >
          −
        </button>
        <span className="w-10 text-center text-sm font-semibold text-foreground">
          {qty}
        </span>
        <button
          type="button"
          aria-label="Arttır"
          disabled={pending}
          onClick={() => setQty(qty + 1)}
          className="px-2.5 py-1.5 text-muted hover:text-accent disabled:opacity-40"
        >
          +
        </button>
      </div>
      <button
        type="button"
        aria-label="Sepetten çıkar"
        disabled={pending}
        onClick={() => startTransition(async () => void (await removeCartItem(itemId)))}
        className="p-1.5 text-muted transition-colors hover:text-danger disabled:opacity-40"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
        </svg>
      </button>
    </div>
  );
}
