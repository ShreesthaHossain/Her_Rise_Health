"use client";

import { use } from "react";
import { ProviderDetail } from "@/components/education/providers";

export default function DoctorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <section className="mx-auto max-w-3xl px-4 py-16">
      <ProviderDetail id={id} />
    </section>
  );
}
