"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";

export default function StatusButtons({
  id,
  action,
  statuses,
  current,
}: {
  id: number;
  action: (id: number, status: string) => Promise<{ ok: boolean; message: string }>;
  statuses: Record<string, string>;
  current: string;
}) {
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <div className="flex flex-wrap gap-1.5">
      {Object.entries(statuses).map(([key, label]) => (
        <button
          key={key}
          type="button"
          disabled={pending || key === current}
          onClick={() =>
            startTransition(async () => {
              await action(id, key);
              router.refresh();
            })
          }
          className={`rounded-full border px-3 py-1 text-[11px] font-bold transition-colors ${
            key === current
              ? "border-accent bg-accent text-white"
              : "border-border bg-surface text-muted hover:border-accent hover:text-accent"
          } disabled:cursor-default`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
