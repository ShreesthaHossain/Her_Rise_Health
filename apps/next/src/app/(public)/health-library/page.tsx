"use client";

import { Suspense } from "react";
import { LibraryBrowser } from "@/components/education/library";

export default function LibraryPage() {
  return (
    <section className="min-w-0 px-4 py-10 sm:py-16 md:px-8">
      <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
        <LibraryBrowser detailBase="/health-library" />
      </Suspense>
    </section>
  );
}
