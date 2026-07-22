import Link from "next/link";
import { siteConfig } from "../../../site.config";
import ThemeToggle from "./ThemeToggle";
import SearchBox from "./SearchBox";
import CartBadge from "./CartBadge";

export default function Header() {
  return (
    <header className="border-b border-border bg-header">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-4">
        {/* Logo */}
        <Link href="/" className="flex shrink-0 items-center gap-2" title={siteConfig.name}>
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-steel-strong text-lg font-black text-white dark:bg-accent">
            {siteConfig.name.charAt(0)}
          </span>
          <span className="hidden flex-col sm:flex">
            <span className="text-xl font-extrabold tracking-tight text-foreground">
              {siteConfig.name}
            </span>
            <span className="text-[10px] font-medium uppercase tracking-widest text-muted">
              Paslanmaz Bağlantı Elemanları
            </span>
          </span>
        </Link>

        {/* Akıllı arama */}
        <div className="flex-1">
          <SearchBox />
        </div>

        {/* Sağ aksiyonlar */}
        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />
          <Link
            href="/giris"
            className="flex items-center gap-1.5 rounded-lg border border-border bg-surface px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface-2"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="12" cy="8" r="4" />
              <path d="M4 21c0-4 3.6-6 8-6s8 2 8 6" />
            </svg>
            <span className="hidden md:inline">Üyelik</span>
          </Link>
          <Link
            href="/sepet"
            className="relative flex items-center gap-1.5 rounded-lg bg-accent px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
          >
            <CartBadge />
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="9" cy="21" r="1.5" />
              <circle cx="19" cy="21" r="1.5" />
              <path d="M2 3h3l2.7 12.4a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L23 7H6" />
            </svg>
            <span className="hidden md:inline">Sepetim</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
