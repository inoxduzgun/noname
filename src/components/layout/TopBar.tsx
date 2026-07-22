import Link from "next/link";
import { siteConfig } from "../../../site.config";

const topLinks = [
  { label: "Hakkımızda", href: "/hakkimizda" },
  { label: "Fiyat Teklifi Al", href: "/fiyat-teklifi" },
  { label: "Havale Bildirim Formu", href: "/havale-bildirim" },
  { label: "Kargo Takibi", href: "/kargo-takibi" },
  { label: "İletişim", href: "/iletisim" },
];

export default function TopBar() {
  return (
    <div className="bg-steel-strong text-white dark:bg-surface-2 dark:text-foreground">
      {/* Duyuru şeridi */}
      <div className="bg-accent py-1.5 text-center text-xs font-semibold tracking-wide text-white">
        {siteConfig.announcement}
      </div>
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 text-xs">
        <a
          href={siteConfig.phoneHref}
          className="flex items-center gap-1.5 font-medium hover:underline"
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
            <path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.02-.24 11.4 11.4 0 0 0 3.57.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1 11.4 11.4 0 0 0 .57 3.57 1 1 0 0 1-.25 1.02l-2.2 2.2Z" />
          </svg>
          {siteConfig.phone}
        </a>
        <ul className="hidden items-center gap-4 md:flex">
          {topLinks.map((l) => (
            <li key={l.href}>
              <Link href={l.href} className="hover:underline">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
