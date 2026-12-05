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

const benefitTones = ["benefit-tone-rose", "benefit-tone-mint", "benefit-tone-blush", "benefit-tone-soft"] as const;

const benefitDoodles = ["note", "calendar", "bloom", "leaf"] as const;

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
        <div className="max-w-xl">
          <HerRiseSectionLabel>{t.features}</HerRiseSectionLabel>
          <EditorialHeading className="mt-4">{t.featureTitle}</EditorialHeading>
          <p className="mt-3 text-muted">{t.featureText}</p>
        </div>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 sm:gap-5">
          {t.benefits.map(([title, text, href], index) => {
            const tone = benefitTones[index % benefitTones.length];
            const doodle = benefitDoodles[index % benefitDoodles.length];
            return (
              <li key={title} className="benefit-tile" style={{ animationDelay: `${80 + index * 70}ms` }}>
                <Link href={href} className={`benefit-card group ${tone}`}>
                  <MiniDoodle
                    kind={doodle}
                    className="pointer-events-none absolute -right-1 -bottom-1 w-16 opacity-40 transition duration-300 group-hover:translate-x-[-4px] group-hover:translate-y-[-6px] group-hover:opacity-70 sm:w-[4.5rem]"
                  />
                  <div className="relative z-[1] flex items-start justify-between gap-3">
                    <span className="editorial text-[1.85rem] leading-none text-plum/40">0{index + 1}</span>
                    <span
                      className="grid size-9 place-items-center rounded-full border border-line/80 bg-surface/70 text-sm text-plum opacity-70 transition duration-300 group-hover:translate-x-0.5 group-hover:bg-plum group-hover:text-primary-foreground group-hover:opacity-100"
                      aria-hidden
                    >
                      →
                    </span>
                  </div>
                  <div className="relative z-[1] mt-auto pt-8">
                    <h3 className="text-xl tracking-tight text-ink transition group-hover:text-plum">{title}</h3>
                    <p className="mt-2 max-w-[18rem] text-sm leading-relaxed text-muted">{text}</p>
                    <span className="mt-4 inline-flex text-sm font-medium text-plum underline-offset-4 group-hover:underline">
                      {t.openBenefit}
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <PetalDivider />

      <section className="mx-auto max-w-6xl px-4 section-space sm:px-5 md:px-8">
        <HerRiseSectionLabel>{t.howTitle}</HerRiseSectionLabel>
        <EditorialHeading className="mt-4">{t.howTitle}</EditorialHeading>
        <ol className="relative mt-10 grid gap-4 sm:grid-cols-3 sm:gap-5">
          <MiniDoodle kind="leaf" className="pointer-events-none absolute -top-8 left-1/3 hidden w-9 -translate-x-1/2 -rotate-12 lg:block" />
          {t.journey.map(([title], index) => {
            const tone = benefitTones[index % benefitTones.length];
            const doodle = (["leaf", "calendar", "bloom"] as const)[index % 3];
            return (
              <li key={title} className={`benefit-card group relative min-h-[8.5rem] ${tone}`}>
                <MiniDoodle
                  kind={doodle}
                  className="pointer-events-none absolute top-4 right-3 w-11 rotate-6 opacity-70 transition duration-300 group-hover:translate-y-[-3px] group-hover:rotate-3 group-hover:opacity-95 sm:w-12"
                />
                <p className="editorial text-4xl text-lilac">0{index + 1}</p>
                <h3 className="mt-auto pt-6 text-lg tracking-tight text-ink">{title}</h3>
              </li>
            );
          })}
        </ol>
      </section>

      <HerRiseCTASection title={t.ctaTitle} text={t.ctaText} href="/register" action={t.ctaAction} />
    </div>
  );
}
