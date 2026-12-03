"use client";

import Link from "next/link";
import { useCopy } from "@/components/providers";
import {
  EditorialHeading,
  HerRiseCTASection,
  HerRisePageHero,
  HerRiseSectionLabel,
  MiniDoodle,
  PetalDivider,
} from "@/components/brand";

export function Landing() {
  const t = useCopy();

  return (
    <div className="page-in">
      <HerRisePageHero
        overline={t.heroOverline}
        title={t.heroTitle}
        text={t.heroText}
        primary={{ href: "/register", label: t.start }}
        secondary={{ href: "/features", label: t.exploreHerRise }}
      />

      <section className="mx-auto max-w-6xl px-4 section-space sm:px-5 md:px-8" id="benefits">
        <HerRiseSectionLabel>{t.features}</HerRiseSectionLabel>
        <EditorialHeading className="mt-4 max-w-lg">{t.featureTitle}</EditorialHeading>
        <ul className="mt-10 grid gap-0 sm:grid-cols-2">
          {t.benefits.map(([title, , href], index) => (
            <li key={title}>
              <Link
                href={href}
                className="group flex min-h-14 items-center justify-between gap-4 border-b border-line py-4 transition hover:text-plum"
              >
                <span className="flex min-w-0 items-baseline gap-4">
                  <span className="w-7 shrink-0 text-xs tracking-[0.14em] text-lilac">0{index + 1}</span>
                  <span className="text-lg tracking-tight">{title}</span>
                </span>
                <span className="text-sm text-plum opacity-0 transition group-hover:opacity-100" aria-hidden>
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <PetalDivider />

      <section className="mx-auto max-w-6xl px-4 section-space sm:px-5 md:px-8">
        <HerRiseSectionLabel>{t.howTitle}</HerRiseSectionLabel>
        <EditorialHeading className="mt-4">{t.howTitle}</EditorialHeading>
        <ol className="relative mt-10 grid gap-8 sm:grid-cols-3">
          <MiniDoodle kind="leaf" className="pointer-events-none absolute -top-8 left-1/3 hidden w-9 -translate-x-1/2 -rotate-12 lg:block" />
          {t.journey.map(([title], index) => (
            <li key={title} className="min-w-0">
              <p className="editorial text-4xl text-lilac">0{index + 1}</p>
              <h3 className="mt-3 text-lg tracking-tight">{title}</h3>
            </li>
          ))}
        </ol>
      </section>

      <HerRiseCTASection title={t.ctaTitle} text={t.ctaText} href="/register" action={t.ctaAction} />
    </div>
  );
}
