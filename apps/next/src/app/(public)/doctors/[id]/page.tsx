"use client";

import { use } from "react";
import { ProviderDetail } from "@/components/education/providers";

export default function DoctorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return (
    <section className="mx-auto min-w-0 max-w-3xl px-3 py-8 sm:px-4 sm:py-10 md:py-14">
      <ProviderDetail id={id} />
    </section>
  );
}
