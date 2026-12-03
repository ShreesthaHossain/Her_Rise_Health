"use client";

import { useLocale } from "@/components/providers";
import { trackingCopy } from "@/lib/tracking-copy";

export function useTrackingCopy() {
  const { locale } = useLocale();
  return trackingCopy[locale];
}

export const fieldClass = "h-11 w-full rounded-2xl border border-line bg-ivory/70 px-3.5 text-sm outline-none transition focus:border-plum/35 focus:bg-surface";

export function PageHeading({ title, lede }: { title: string; lede?: string }) {
  return (
    <div className="min-w-0">
      <h1 className="text-[clamp(1.7rem,4.5vw,2.2rem)] tracking-tight text-ink">{title}</h1>
      {lede && <p className="mt-2 max-w-xl text-sm text-muted">{lede}</p>}
    </div>
  );
}

export function MetricStrip({ items }: { items: { label: string; value: string | number }[] }) {
  return (
    <dl className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 @min-[46rem]:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="hr-surface rounded-[1.35rem] px-4 py-4">
          <dt className="text-[0.7rem] tracking-[0.08em] text-muted uppercase">{item.label}</dt>
          <dd className="mt-2 text-2xl tracking-tight text-plum">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Panel({ title, tone = "plain", children }: { title: string; tone?: "plain" | "gradient"; children: React.ReactNode }) {
  const skin = tone === "gradient" ? "hr-surface-soft text-ink" : "hr-surface";
  return (
    <section className={`min-w-0 rounded-[1.7rem] p-4 sm:p-6 ${skin}`}>
      <h2 className="text-[0.95rem] font-medium tracking-tight text-ink">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function Notice({ children }: { children: React.ReactNode }) {
  return <p className="min-w-0 rounded-2xl border border-line/80 bg-ivory/80 px-4 py-3.5 text-sm leading-relaxed break-words text-ink">{children}</p>;
}

export function LoadingNote({ text }: { text: string }) {
  return <p className="text-sm text-muted">{text}</p>;
}

export function EmptyNote({ text }: { text: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-line px-4 py-7 text-sm text-muted">
      <p>{text}</p>
    </div>
  );
}

export function ExampleFrame({ text }: { text: string }) {
  return (
    <div className="mt-3 rounded-2xl border border-dashed border-rose/70 bg-ivory/70 px-4 py-5" aria-hidden="true">
      <p className="text-xs text-plum">{text}</p>
      <div className="mt-3 grid grid-cols-7 gap-1">
        {Array.from({ length: 14 }, (_, index) => (
          <span key={index} className="h-6 rounded-md bg-rose/30" />
        ))}
      </div>
    </div>
  );
}

export function SaveError({ message }: { message: string }) {
  if (!message) return null;
  return <p className="text-sm text-[#6e2e3c]" role="alert">{message}</p>;
}
