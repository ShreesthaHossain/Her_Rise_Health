import Image from "next/image";
import type { ReactNode } from "react";

const MARK_SRC = "/brand/herrise-mark.png";

/** Brand lockup: circular icon + HerRise Health text. Header/auth only. */
export function BrandLogo({
  size = "md",
  showWordmark = true,
  compact = false,
}: {
  size?: "sm" | "md" | "lg";
  showWordmark?: boolean;
  compact?: boolean;
}) {
  const markPx = size === "lg" ? 48 : size === "sm" ? 32 : 38;
  return (
    <span className={`hr-brand is-${size}`}>
      <span className={`hr-brand-mark is-${size}`} aria-hidden={!showWordmark}>
        <Image
          src={MARK_SRC}
          alt={showWordmark ? "" : "HerRise Health"}
          width={markPx}
          height={markPx}
          className="hr-brand-mark-img"
          draggable={false}
        />
      </span>
      {showWordmark ? (
        <span className="hr-wordmark">
          HerRise
          {compact ? (
            <span className="hr-wordmark-sub hidden sm:inline"> Health</span>
          ) : (
            <span className="hr-wordmark-sub"> Health</span>
          )}
        </span>
      ) : null}
    </span>
  );
}

/** Small decorative mark used in dividers and accents — not the full logo. */
export function Mark({ className = "size-10" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <circle cx="24" cy="24" r="22" fill="none" stroke="currentColor" strokeWidth="1.15" />
      <path d="M24 8.5c2.4 4 2.4 7.2 0 10.4-2.4-3.2-2.4-6.4 0-10.4Z" fill="none" stroke="currentColor" strokeWidth="1.15" />
      <path d="M24 29.1c2.4 4 2.4 7.2 0 10.4-2.4-3.2-2.4-6.4 0-10.4Z" fill="none" stroke="currentColor" strokeWidth="1.15" />
      <path d="M8.5 24c4-2.4 7.2-2.4 10.4 0-3.2 2.4-6.4 2.4-10.4 0Z" fill="none" stroke="currentColor" strokeWidth="1.15" />
      <path d="M29.1 24c4-2.4 7.2-2.4 10.4 0-3.2 2.4-6.4 2.4-10.4 0Z" fill="none" stroke="currentColor" strokeWidth="1.15" />
      <circle cx="24" cy="24" r="1.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="eyebrow">{children}</p>;
}

export function Panel({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <section className={`rounded-3xl border border-line bg-surface p-6 shadow-[0_1px_0_rgb(36_27_53/0.04)] ${className}`}>{children}</section>;
}

const tones = {
  empty: "border-line bg-ivory text-ink",
  info: "border-line bg-surface text-ink",
  loading: "border-line bg-surface text-ink",
  success: "border-[#cfe4d0] bg-mint text-[#1a4a40]",
  error: "border-[#e0c0c8] bg-[#f6e6eb] text-[#6a2838]",
};

export function Status({
  tone,
  title,
  children,
}: {
  tone: keyof typeof tones;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`rounded-2xl border px-4 py-4 ${tones[tone]}`}>
      <p className="text-sm font-medium">{title}</p>
      {children && <div className="mt-1 text-sm leading-relaxed opacity-90">{children}</div>}
    </div>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-2xl bg-line/80 ${className}`} />;
}

export function PageSkeleton() {
  return (
    <div className="mx-auto grid max-w-5xl gap-4 px-4 py-16 md:px-8" aria-hidden>
      <Skeleton className="h-4 w-28" />
      <Skeleton className="h-12 w-2/3" />
      <Skeleton className="h-24" />
      <div className="grid gap-4 md:grid-cols-2">
        <Skeleton className="h-40" />
        <Skeleton className="h-40" />
      </div>
    </div>
  );
}
