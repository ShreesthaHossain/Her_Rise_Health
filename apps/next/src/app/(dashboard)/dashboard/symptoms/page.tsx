"use client";

import { Suspense } from "react";
import { SymptomJournal } from "@/components/tracking/symptoms";

export default function SymptomsPage() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading your records…</p>}>
      <SymptomJournal />
    </Suspense>
  );
}
