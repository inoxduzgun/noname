import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Üyelik Bilgilerim" };

export default async function ProfilePage() {
  const session = await auth();
  const user = await db.user.findUnique({
    where: { id: parseInt(session!.user.id, 10) },
  });

  return (
    <div>
      <h1 className="mb-4 text-xl font-extrabold text-foreground">Üyelik Bilgilerim</h1>
      <div className="rounded-xl border border-border bg-card p-5">
        <dl className="space-y-3 text-sm">
          <div>
            <dt className="text-xs text-muted">Ad Soyad</dt>
            <dd className="font-semibold text-foreground">{user?.name}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">E-posta</dt>
            <dd className="font-semibold text-foreground">{user?.email}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Telefon</dt>
            <dd className="font-semibold text-foreground">{user?.phone ?? "—"}</dd>
          </div>
          <div>
            <dt className="text-xs text-muted">Üyelik Tarihi</dt>
            <dd className="font-semibold text-foreground">
              {user?.createdAt.toLocaleDateString("tr-TR")}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}
