"use client";

import { LibraryBrowser } from "@/components/education/library";

export default function LibraryPage() {
  return (
    <section className="mx-auto max-w-[1440px] px-4 py-16 md:px-8">
      <LibraryBrowser detailBase="/health-library" />
    </section>
  );
}
