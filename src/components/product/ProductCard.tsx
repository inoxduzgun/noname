import Link from "next/link";
import Image from "next/image";
import { formatPrice, type ProductCardData } from "@/lib/catalog";

export default function ProductCard({ product }: { product: ProductCardData }) {
  return (
    <Link
      href={`/urun/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-all hover:-translate-y-0.5 hover:border-accent hover:shadow-md"
    >
      <div className="relative flex aspect-square items-center justify-center bg-surface p-4">
        {product.image ? (
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            className="object-contain p-3 transition-transform group-hover:scale-105 dark:mix-blend-lighten"
          />
        ) : (
          /* Görsel yoksa şematik cıvata ikonu */
          <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" className="text-steel">
            <path d="M8 3h8l2 3H6l2-3ZM7 6h10v3H7zM9 9h6v12l-3 1.5L9 21V9Z" />
            <path d="M9 12h6M9 15h6M9 18h6" />
          </svg>
        )}
        {product.inStock && (
          <span className="absolute left-2 top-2 rounded-full bg-success px-2 py-0.5 text-[10px] font-bold text-white">
            Aynı Gün Kargo
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col justify-between gap-2 p-3">
        <p className="line-clamp-2 text-xs font-semibold text-foreground">{product.name}</p>
        <p
          className={`text-sm font-bold ${product.minPrice != null ? "text-accent" : "text-muted"}`}
        >
          {product.minPrice != null
            ? `${formatPrice(product.minPrice)}'den başlayan`
            : "Fiyat Sorunuz"}
        </p>
      </div>
    </Link>
  );
}
