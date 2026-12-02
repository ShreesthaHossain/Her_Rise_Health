import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { Mark } from "@/components/ui";

export function HerRiseBrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 text-plum">
      <Mark className="size-8 shrink-0" />
      <span className="font-heading text-lg tracking-tight">
        HerRise
        {compact ? <span className="hidden sm:inline"> Health</span> : " Health"}
      </span>
    </span>
  );
}

export function HerRiseSectionLabel({ index, children }: { index?: string; children: ReactNode }) {
  return (
    <p className="eyebrow flex items-center gap-3">
      {index ? <span>{index}</span> : null}
      {index ? <span className="h-px w-8 bg-lilac" aria-hidden /> : null}
      <span>{children}</span>
    </p>
  );
}

export function EditorialHeading({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <h2 className={`editorial text-[clamp(2rem,4vw,3.5rem)] text-ink ${className}`}>{children}</h2>;
}

export function PetalDivider() {
  return (
    <div className="mx-auto flex max-w-6xl items-center gap-4 px-5 py-2 text-lilac md:px-8" aria-hidden>
      <span className="h-px flex-1 bg-line" />
      <Mark className="size-7" />
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}

export function OrganicSectionBackground({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-t-[2.5rem] bg-surface ${className}`}>{children}</div>;
}

export function SignatureFeatureCard({ kicker, title, children }: { kicker: string; title: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-5 shadow-[0_18px_50px_-36px_rgb(67_38_63/0.45)]">
      <p className="text-xs font-medium tracking-[0.14em] text-plum uppercase">{kicker}</p>
      <p className="mt-2 font-heading text-lg text-ink">{title}</p>
      <div className="mt-2 text-sm leading-relaxed text-muted">{children}</div>
    </div>
  );
}

export function WellnessTopicCard({ index, href, children }: { index: string; href: string; children: ReactNode }) {
  return (
    <Link href={href} className="group flex min-h-12 items-center gap-4 border-b border-line py-4 transition duration-200 hover:text-plum">
      <span className="w-8 text-xs tracking-[0.16em] text-lilac">{index}</span>
      <span className="flex-1 text-lg">{children}</span>
      <ArrowUpRight className="size-4 text-plum opacity-0 transition duration-200 group-hover:opacity-100" aria-hidden />
    </Link>
  );
}

export function EditorialArticleCard({
  href,
  kicker,
  title,
  children,
}: {
  href: string;
  kicker: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className="group block overflow-hidden rounded-[1.75rem] border border-line bg-surface transition duration-200 hover:border-plum/30">
      <div className="aspect-[16/10] bg-sage/50" />
      <div className="p-6">
        <p className="text-xs tracking-[0.14em] text-plum uppercase">{kicker}</p>
        <h3 className="mt-3 text-2xl tracking-tight group-hover:text-plum">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted">{children}</p>
      </div>
    </Link>
  );
}

export function CareServiceCard({
  href,
  name,
  detail,
  action,
}: {
  href: string;
  name: string;
  detail: string;
  action: string;
}) {
  return (
    <article className="rounded-[1.75rem] border border-line bg-surface p-6">
      <p className="text-xs tracking-[0.14em] text-plum uppercase">{action}</p>
      <h3 className="mt-3 text-2xl tracking-tight">{name}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted">{detail}</p>
      <Link href={href} className="mt-5 inline-flex h-11 items-center text-sm font-medium text-plum">
        {action}
      </Link>
    </article>
  );
}

export function HerRiseEmptyState({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-[1.75rem] border border-dashed border-line bg-surface px-6 py-12 text-center">
      <Mark className="mx-auto size-10 text-lilac" />
      <h2 className="mt-4 text-xl">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">{children}</p>
    </div>
  );
}

export function HerRiseCTASection({
  title,
  text,
  href,
  action,
}: {
  title: string;
  text: string;
  href: string;
  action: string;
}) {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-5 sm:py-20 md:px-8">
      <div className="relative overflow-hidden rounded-[2rem] bg-panel px-5 py-12 text-panel-foreground sm:px-7 md:px-14 md:py-16">
        <Mark className="pointer-events-none absolute -top-8 -right-4 size-36 text-white/10" />
        <h2 className="editorial relative max-w-xl text-[clamp(2.2rem,4vw,3.6rem)] text-panel-foreground">{title}</h2>
        <p className="relative mt-4 max-w-lg text-panel-foreground/80">{text}</p>
        <Link href={href} className="relative mt-8 inline-flex h-12 items-center rounded-full bg-paper px-6 text-sm font-medium text-paper-ink">
          {action}
        </Link>
      </div>
    </section>
  );
}

export function HeroDoodles({ decorative = false }: { decorative?: boolean }) {
  return (
    <svg viewBox="0 0 460 420" className="h-auto w-full text-ink" role={decorative ? "presentation" : "img"} aria-hidden={decorative || undefined} aria-label={decorative ? undefined : "Doodles of women, a sun, flowers, leaves, notes, and a calendar."}>
      <g fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="78" cy="72" r="26" fill="var(--doodle-sun)" />
        <path d="M78 28v14M78 102v14M34 72h14M108 72h14M46 40l10 10M110 104l-10-10M46 104l10-10M110 40l-10 10" />
        <g>
          <rect x="188" y="28" width="156" height="132" rx="18" fill="var(--doodle-calendar)" />
          <path d="M188 62h156" />
          <circle cx="214" cy="28" r="5" fill="var(--doodle-calendar)" />
          <circle cx="318" cy="28" r="5" fill="var(--doodle-calendar)" />
          {[0, 1, 2, 3, 4].map((col) =>
            [0, 1, 2].map((row) => (
              <rect key={`${col}-${row}`} x={204 + col * 26} y={76 + row * 24} width="16" height="16" rx="4" fill={col === 3 && row === 1 ? "var(--doodle-mark)" : "none"} />
            )),
          )}
        </g>
        <g transform="rotate(-7 348 214)">
          <rect x="268" y="150" width="160" height="128" rx="16" fill="var(--doodle-note)" />
          <path d="M292 190h112M292 214h84M292 238h100" />
          <path d="M404 150v22h22" fill="var(--doodle-fold)" />
        </g>
        <g transform="translate(18 168)">
          <path d="M46 8c2-16 28-16 30 2 10-8 22 2 16 14-8 4-14 4-18 2" fill="currentColor" stroke="none" />
          <circle cx="58" cy="36" r="16" fill="var(--doodle-skin)" />
          <path d="M51 35h.1M65 35h.1M52 42c3 3 8 3 11 0" />
          <path d="M58 52v10" />
          <path d="M34 78c8-16 16-20 24-20s16 4 24 20l12 62c-14 10-46 10-72 0z" fill="var(--doodle-dress)" />
          <path d="M40 84c-16 8-22 22-12 30" />
          <path d="M76 84c14 6 24 8 30 20" />
        </g>
        <g transform="translate(132 248)">
          <circle cx="36" cy="36" r="14" fill="var(--doodle-dress)" />
          <circle cx="20" cy="20" r="11" fill="var(--doodle-petal)" />
          <circle cx="52" cy="18" r="11" fill="var(--doodle-petal-deep)" />
          <circle cx="18" cy="48" r="10" fill="var(--doodle-fold)" />
          <circle cx="54" cy="48" r="10" fill="var(--doodle-sun)" />
          <circle cx="36" cy="36" r="5" fill="var(--doodle-sun)" />
          <path d="M36 52v46" />
          <path d="M36 74c-16 6-26 2-32-8 14 0 22 5 32 10z" fill="var(--doodle-leaf)" />
          <path d="M36 92c14 5 26 1 32-10-12 2-22 5-32 11z" fill="var(--doodle-leaf-soft)" />
        </g>
        <g transform="translate(300 292)">
          <path d="M34 4c0-12 20-12 22 2 8-6 16 2 12 12" fill="currentColor" stroke="none" />
          <circle cx="44" cy="26" r="13" fill="var(--doodle-skin)" />
          <path d="M38 25h.1M50 25h.1M39 31c2.5 2.5 7 2.5 10 0" />
          <path d="M44 39v8" />
          <path d="M26 58c6-12 12-16 18-16s12 4 18 16l8 48c-10 8-34 8-52 0z" fill="var(--doodle-sage)" />
          <path d="M30 64c-12 6-16 16-8 22" />
          <path d="M58 64c10 4 16 8 14 18" />
        </g>
        <path d="M214 330c16-22 42-20 54 4-16 2-28 10-36 22-6-14-14-20-18-26z" fill="var(--doodle-leaf)" />
        <path d="M248 312c16-4 28 10 18 24" fill="var(--doodle-leaf-soft)" />
      </g>
    </svg>
  );
}

function doodleFrame(className: string, children: ReactNode) {
  return (
    <svg viewBox="0 0 80 80" className={`text-ink ${className}`} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
}

type DoodleKind = "sun" | "note" | "flower" | "leaf" | "calendar" | "bloom";

const gapKinds: DoodleKind[] = ["flower", "sun", "leaf", "note", "bloom", "calendar"];

function doodleArt(kind: DoodleKind) {
  switch (kind) {
    case "sun":
      return (
        <>
          <circle cx="40" cy="40" r="14" fill="var(--doodle-sun)" />
          <path d="M40 12v8M40 60v8M12 40h8M60 40h8M22 22l6 6M58 58l-6-6M22 58l6-6M58 22l-6 6" />
        </>
      );
    case "note":
      return (
        <>
          <rect x="10" y="16" width="52" height="44" rx="10" fill="var(--doodle-note)" />
          <path d="M20 32h32M20 42h22" />
          <path d="M50 16v10h10" fill="var(--doodle-fold)" />
        </>
      );
    case "flower":
      return (
        <>
          <circle cx="40" cy="34" r="8" fill="var(--doodle-dress)" />
          <circle cx="30" cy="24" r="6" fill="var(--doodle-petal)" />
          <circle cx="50" cy="23" r="6" fill="var(--doodle-petal-deep)" />
          <circle cx="29" cy="42" r="5" fill="var(--doodle-fold)" />
          <circle cx="51" cy="41" r="5" fill="var(--doodle-sun)" />
          <path d="M40 44v18" />
          <path d="M40 54c-10 4-16 1-20-5 8 0 13 3 20 6z" fill="var(--doodle-leaf)" />
        </>
      );
    case "leaf":
      return (
        <>
          <path d="M40 18c-12 4-18 2-24-6 10 0 16 4 24 8z" fill="var(--doodle-leaf)" />
          <path d="M40 28c10 3 18 1 22-7-8 2-14 4-22 8z" fill="var(--doodle-leaf-soft)" />
          <path d="M40 14v40" />
        </>
      );
    case "calendar":
      return (
        <>
          <rect x="16" y="18" width="48" height="40" rx="8" fill="var(--doodle-calendar)" />
          <path d="M16 30h48" />
          <circle cx="28" cy="18" r="3" fill="var(--doodle-calendar)" />
          <circle cx="52" cy="18" r="3" fill="var(--doodle-calendar)" />
        </>
      );
    case "bloom":
      return (
        <>
          <circle cx="40" cy="36" r="7" fill="var(--doodle-dress)" />
          <circle cx="31" cy="27" r="5" fill="var(--doodle-petal)" />
          <circle cx="49" cy="26" r="5" fill="var(--doodle-petal-deep)" />
          <circle cx="40" cy="36" r="3" fill="var(--doodle-sun)" />
          <path d="M40 44v16" />
        </>
      );
  }
}

export function MiniDoodle({ kind, className = "" }: { kind: DoodleKind; className?: string }) {
  return doodleFrame(className, doodleArt(kind));
}

export function CardGapDoodle({ index }: { index: number }) {
  return (
    <div className="pointer-events-none flex justify-center py-1 sm:py-2" aria-hidden>
      <MiniDoodle kind={gapKinds[index % gapKinds.length]} className={`w-12 opacity-90 sm:w-16 ${index % 2 === 0 ? "rotate-6" : "-rotate-12"}`} />
    </div>
  );
}

export function DoodleBreak({ index, className = "" }: { index: number; className?: string }) {
  const slot = index % 3;
  const align = slot === 0 ? "justify-start pl-[10%] sm:pl-[22%]" : slot === 1 ? "justify-center" : "justify-end pr-[10%] sm:pr-[22%]";
  return (
    <div className={`pointer-events-none flex py-2 ${align} ${className}`} aria-hidden>
      <MiniDoodle kind={gapKinds[index % gapKinds.length]} className={`w-12 opacity-90 sm:w-14 ${slot === 1 ? "-rotate-6" : "rotate-6"}`} />
    </div>
  );
}

export function StaggerDoodle({ index }: { index: number }) {
  const openRight = index % 2 === 0;
  return (
    <MiniDoodle
      kind={gapKinds[(index + 2) % gapKinds.length]}
      className={`pointer-events-none absolute top-1/2 z-10 hidden w-12 -translate-y-1/2 opacity-80 lg:block ${openRight ? "right-0 translate-x-[120%] rotate-6" : "left-0 -translate-x-[120%] -rotate-6"}`}
    />
  );
}

export function CornerDoodles() {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none print:hidden" aria-hidden>
      {doodleFrame("absolute top-16 right-3 w-14 opacity-80 sm:top-20 sm:right-6 sm:w-16", (
        <>
          <circle cx="40" cy="40" r="14" fill="var(--doodle-sun)" />
          <path d="M40 12v8M40 60v8M12 40h8M60 40h8M22 22l6 6M58 58l-6-6M22 58l6-6M58 22l-6 6" />
        </>
      ))}
      {doodleFrame("absolute top-36 right-8 hidden w-12 -rotate-6 opacity-70 sm:block", (
        <>
          <rect x="10" y="16" width="52" height="44" rx="10" fill="var(--doodle-note)" />
          <path d="M20 32h32M20 42h22" />
          <path d="M50 16v10h10" fill="var(--doodle-fold)" />
        </>
      ))}
      {doodleFrame("absolute top-[18%] left-2 w-12 opacity-45 sm:left-6 sm:w-14", (
        <>
          <circle cx="40" cy="34" r="8" fill="var(--doodle-dress)" />
          <circle cx="30" cy="24" r="6" fill="var(--doodle-petal)" />
          <circle cx="50" cy="23" r="6" fill="var(--doodle-petal-deep)" />
          <circle cx="29" cy="42" r="5" fill="var(--doodle-fold)" />
          <circle cx="51" cy="41" r="5" fill="var(--doodle-sun)" />
          <path d="M40 44v18" />
          <path d="M40 54c-10 4-16 1-20-5 8 0 13 3 20 6z" fill="var(--doodle-leaf)" />
        </>
      ))}
      {doodleFrame("absolute top-[58%] left-[4%] hidden w-11 rotate-12 opacity-40 md:block", (
        <>
          <circle cx="40" cy="40" r="12" fill="var(--doodle-sun)" />
          <path d="M40 16v6M40 58v6M16 40h6M58 40h6" />
        </>
      ))}
      {doodleFrame("absolute bottom-16 left-6 w-12 -rotate-12 opacity-40 sm:bottom-20 sm:w-14", (
        <>
          <path d="M40 18c-12 4-18 2-24-6 10 0 16 4 24 8z" fill="var(--doodle-leaf)" />
          <path d="M40 28c10 3 18 1 22-7-8 2-14 4-22 8z" fill="var(--doodle-leaf-soft)" />
          <path d="M40 14v40" />
        </>
      ))}
      {doodleFrame("absolute right-[18%] bottom-12 hidden w-12 opacity-40 lg:block", (
        <>
          <circle cx="40" cy="36" r="7" fill="var(--doodle-dress)" />
          <circle cx="31" cy="27" r="5" fill="var(--doodle-petal)" />
          <circle cx="49" cy="26" r="5" fill="var(--doodle-petal-deep)" />
          <circle cx="40" cy="36" r="3" fill="var(--doodle-sun)" />
          <path d="M40 44v16" />
        </>
      ))}
      {doodleFrame("absolute top-[42%] right-2 hidden w-10 rotate-6 opacity-35 xl:block", (
        <>
          <rect x="16" y="18" width="48" height="40" rx="8" fill="var(--doodle-calendar)" />
          <path d="M16 30h48" />
        </>
      ))}
    </div>
  );
}

export function HerRisePageHero({
  overline,
  title,
  text,
  primary,
  secondary,
  captionKicker,
  captionTitle,
  captionBody,
}: {
  overline: string;
  title: string;
  text: string;
  primary: { href: string; label: string };
  secondary: { href: string; label: string };
  captionKicker: string;
  captionTitle: string;
  captionBody: string;
}) {
  const lines = title.split(/(?<=[।.])\s+/).filter(Boolean);
  return (
    <section className="mx-auto grid max-w-6xl items-center gap-6 px-4 pt-8 pb-12 sm:px-5 sm:pt-10 sm:pb-16 md:grid-cols-[1.1fr_0.9fr] md:gap-10 md:px-8 md:pt-16">
      <div>
        <HerRiseSectionLabel>{overline}</HerRiseSectionLabel>
        <h1 className="editorial mt-5 text-[clamp(2.4rem,4.6vw,4.6rem)] text-ink">
          {lines.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </h1>
        <p className="mt-6 max-w-md text-lg leading-relaxed text-muted">{text}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href={primary.href} className="inline-flex h-12 items-center rounded-xl bg-plum px-6 text-sm font-medium text-primary-foreground transition duration-200 hover:bg-plum/90">
            {primary.label}
          </Link>
          <Link href={secondary.href} className="inline-flex h-12 items-center rounded-full border border-line bg-surface px-6 text-sm font-medium text-plum transition duration-200 hover:border-plum">
            {secondary.label}
          </Link>
        </div>
        <div className="mt-8 max-w-md">
          <SignatureFeatureCard kicker={captionKicker} title={captionTitle}>
            {captionBody}
          </SignatureFeatureCard>
        </div>
      </div>
      <div className="order-first md:order-none">
        <HeroDoodles />
      </div>
    </section>
  );
}
