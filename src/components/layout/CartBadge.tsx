"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

/** Header'daki sepet ürün adedi rozeti */
export default function CartBadge() {
  const [count, setCount] = useState(0);
  const pathname = usePathname();

  useEffect(() => {
    let alive = true;
    fetch("/api/cart")
      .then((r) => r.json())
      .then((d: { count: number }) => {
        if (alive) setCount(d.count);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [pathname]);

  if (count === 0) return null;
  return (
    <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-white">
      {count > 99 ? "99+" : count}
    </span>
  );
}
