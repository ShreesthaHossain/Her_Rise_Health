"use client";

import { useLocale } from "@/components/providers";
import { trackingCopy } from "@/lib/tracking-copy";

export function useTrackingCopy() {
  const { locale } = useLocale();
  return trackingCopy[locale];
}

export const fieldClass = "h-11 w-full rounded-2xl border border-line bg-ivory/80 px-3 text-sm outline-none";

export function PageHeading({ title, lede }: { title: string; lede?: string }) {
  return (
    <div>
      <p className="eyebrow">HerRise</p>
      <h1 className="mt-2 text-3xl tracking-tight text-ink md:text-4xl">{title}</h1>
      {lede && <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">{lede}</p>}
    </div>
  );
}

export function MetricStrip({ items }: { items: { label: string; value: string | number }[] }) {
  return (
    <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="rounded-[1.4rem] bg-surface px-4 py-4 ring-1 ring-line">
          <dt className="text-xs text-muted">{item.label}</dt>
          <dd className="mt-2 text-2xl tracking-tight text-plum">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Panel({ title, tone = "plain", children }: { title: string; tone?: "plain" | "gradient"; children: React.ReactNode }) {
  const skin = tone === "gradient"
    ? "bg-secondary text-ink ring-1 ring-line"
    : "bg-surface ring-1 ring-line";
  return (
    <section className={`rounded-[1.6rem] p-5 ${skin}`}>
      <h2 className="text-base font-medium">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function Notice({ children }: { children: React.ReactNode }) {
  return <p className="rounded-2xl bg-ivory px-4 py-3 text-sm leading-relaxed text-ink">{children}</p>;
}

export function LoadingNote({ text }: { text: string }) {
  return <p className="text-sm text-muted">{text}</p>;
}

export function EmptyNote({ text }: { text: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-line px-4 py-6 text-sm text-muted">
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
