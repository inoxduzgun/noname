import type { Metadata } from "next";
import { Suspense } from "react";
import SearchResults from "@/components/search/SearchResults";

export const metadata: Metadata = { title: "Arama" };

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-6 text-sm text-muted">
          Arama yükleniyor...
        </div>
      }
    >
      <SearchResults />
    </Suspense>
  );
}
