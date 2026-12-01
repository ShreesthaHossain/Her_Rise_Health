"use client";

import { Suspense } from "react";
import { LibraryBrowser } from "@/components/education/library";

export default function DashboardLibraryPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading…</p>}>
      <LibraryBrowser detailBase="/health-library" />
    </Suspense>
  );
}
