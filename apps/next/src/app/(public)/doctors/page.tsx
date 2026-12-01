"use client";

import { ProviderDirectory } from "@/components/education/providers";

export default function DoctorsPage() {
  return (
    <section className="mx-auto max-w-[1440px] px-4 py-16 md:px-8">
      <ProviderDirectory detailBase="/doctors" />
    </section>
  );
}
