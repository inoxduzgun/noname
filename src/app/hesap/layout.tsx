import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, signOut } from "@/lib/auth";

const navLinks = [
  { href: "/hesap", label: "Hesabım" },
  { href: "/hesap/siparisler", label: "Siparişlerim" },
  { href: "/hesap/bilgilerim", label: "Üyelik Bilgilerim" },
];

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) redirect("/giris");

  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <div className="grid gap-6 lg:grid-cols-4">
        <aside>
          <div className="rounded-xl border border-border bg-card p-4">
            <p className="mb-1 truncate text-sm font-bold text-foreground">
              {session.user.name}
            </p>
            <p className="mb-4 truncate text-xs text-muted">{session.user.email}</p>
            <nav className="space-y-1">
              {navLinks.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className="block rounded-lg px-3 py-2 text-sm text-muted hover:bg-surface hover:text-accent"
                >
                  {l.label}
                </Link>
              ))}
              <form
                action={async () => {
                  "use server";
                  await signOut({ redirectTo: "/" });
                }}
              >
                <button
                  type="submit"
                  className="block w-full rounded-lg px-3 py-2 text-left text-sm text-danger hover:bg-surface"
                >
                  Çıkış Yap
                </button>
              </form>
            </nav>
          </div>
        </aside>
        <div className="lg:col-span-3">{children}</div>
      </div>
    </div>
  );
}
