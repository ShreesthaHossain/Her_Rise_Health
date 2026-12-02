"use client";

import { ProviderDirectory } from "@/components/education/providers";

export default function DoctorsPage() {
  return (
    <section className="mx-auto min-w-0 max-w-[1440px] px-3 py-8 sm:px-4 sm:py-10 md:px-8 md:py-14">
      <ProviderDirectory detailBase="/doctors" />
    </section>
  );
}
