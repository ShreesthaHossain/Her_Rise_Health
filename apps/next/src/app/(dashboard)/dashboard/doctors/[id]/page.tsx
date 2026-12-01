"use client";

import { use } from "react";
import { ProviderDetail } from "@/components/education/providers";

export default function DashboardProviderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <ProviderDetail id={id} />;
}
