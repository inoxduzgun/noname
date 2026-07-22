import Link from "next/link";
import { siteConfig } from "../../../site.config";
import ThemeToggle from "./ThemeToggle";
import SearchBox from "./SearchBox";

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

        {/* Sağ aksiyonlar (demo) */}
        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />
          <span className="rounded-full border border-accent/40 bg-accent/10 px-3 py-1.5 text-xs font-bold text-accent">
            Tanıtım Sürümü
          </span>
        </div>
      </div>
    </header>
  );
}
