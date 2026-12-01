"use client";

import { Suspense } from "react";
import { LibraryBrowser } from "@/components/education/library";

export default function LibraryPage() {
  return (
    <section className="px-4 py-16 md:px-8">
      <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
        <LibraryBrowser detailBase="/health-library" />
      </Suspense>
    </section>
  );
}
