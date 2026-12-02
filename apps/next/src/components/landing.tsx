"use client";

import Link from "next/link";
import { Fragment } from "react";
import { useCopy } from "@/components/providers";
import {
  CardGapDoodle,
  EditorialHeading,
  HerRiseCTASection,
  HerRisePageHero,
  HerRiseSectionLabel,
  MiniDoodle,
  OrganicSectionBackground,
  PetalDivider,
  StaggerDoodle,
  WellnessTopicCard,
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
        captionKicker={t.previewKicker}
        captionTitle={t.previewTitle}
        captionBody={t.previewBody}
      />

      <OrganicSectionBackground>
        <ul className="mx-auto grid max-w-6xl gap-px bg-line px-4 py-6 sm:grid-cols-2 sm:px-5 sm:py-8 lg:grid-cols-4 md:px-8">
          {t.trustStrip.map((label) => (
            <li key={label} className="bg-surface px-4 py-5 text-sm text-ink">
              {label}
            </li>
          ))}
        </ul>
      </OrganicSectionBackground>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-5 sm:py-20 md:px-8" id="benefits">
        <HerRiseSectionLabel index="01">{t.features}</HerRiseSectionLabel>
        <EditorialHeading className="mt-4 max-w-xl">{t.featureTitle}</EditorialHeading>
        <p className="mt-4 max-w-xl text-muted leading-relaxed">{t.featureText}</p>
        <ol className="mt-12 grid gap-5">
          {t.benefits.map(([title, text, href], index) => (
            <Fragment key={title}>
              <li className={`relative ${index % 2 === 1 ? "lg:ml-[14%]" : "lg:mr-[14%]"}`}>
                <StaggerDoodle index={index} />
                <Link
                  href={href}
                  className={`grid gap-4 rounded-[1.75rem] border p-5 transition duration-200 sm:p-7 md:grid-cols-[5rem_1fr] md:p-9 ${
                    index % 2 === 1 ? "border-transparent bg-rose/45" : "border-line bg-surface hover:border-plum/25"
                  }`}
                >
                  <span className="editorial text-4xl text-plum/70">0{index + 1}</span>
                  <div>
                    <h3 className="text-2xl tracking-tight">{title}</h3>
                    <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">{text}</p>
                    <p className="mt-5 text-sm font-medium text-plum">{t.openBenefit}</p>
                  </div>
                </Link>
              </li>
              {index < t.benefits.length - 1 ? (
                <li>
                  <CardGapDoodle index={index} />
                </li>
              ) : null}
            </Fragment>
          ))}
        </ol>
      </section>

      <PetalDivider />

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-5 sm:py-16 md:px-8">
        <HerRiseSectionLabel index="02">{t.topicsTitle}</HerRiseSectionLabel>
        <EditorialHeading className="mt-4">{t.topicsTitle}</EditorialHeading>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">{t.topicsNote}</p>
        <div className="mt-8 grid md:grid-cols-2 md:gap-x-16">
          {t.topics.map((topic, index) => {
            const centered = Math.floor(index / 2) % 2 === 0;
            return (
            <Fragment key={topic}>
              <WellnessTopicCard href="/health-library" index={`0${index + 1}`}>
                {topic}
              </WellnessTopicCard>
              {index < t.topics.length - 1 && (index + 1) % 2 === 0 ? (
                <div className={`col-span-full flex py-2 ${centered ? "justify-center" : "justify-end pr-[8%] md:pr-[18%]"}`} aria-hidden>
                  <MiniDoodle kind={centered ? "flower" : "leaf"} className={`w-11 opacity-90 ${centered ? "rotate-6" : "-rotate-12"}`} />
                </div>
              ) : null}
            </Fragment>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-5 sm:py-16 md:px-8">
        <HerRiseSectionLabel index="03">{t.howTitle}</HerRiseSectionLabel>
        <EditorialHeading className="mt-4">{t.howTitle}</EditorialHeading>
        <div className="relative mt-12">
          <MiniDoodle kind="leaf" className="pointer-events-none absolute -top-11 left-1/3 z-10 hidden w-10 -translate-x-1/2 -rotate-12 md:block" />
          <MiniDoodle kind="sun" className="pointer-events-none absolute -top-11 left-2/3 z-10 hidden w-10 -translate-x-1/2 rotate-6 md:block" />
          <ol className="grid gap-10 md:grid-cols-3">
          {t.journey.map(([title, text], index) => (
            <li key={title}>
              <p className="editorial text-5xl text-lilac">0{index + 1}</p>
              <h3 className="mt-4 text-xl">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
            </li>
          ))}
          </ol>
        </div>
      </section>

      <section className="bg-sage/45">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-12 sm:gap-12 sm:px-5 sm:py-20 md:px-8 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <HerRiseSectionLabel index="04">{t.assistantKicker}</HerRiseSectionLabel>
            <EditorialHeading className="mt-4">{t.assistantTitle}</EditorialHeading>
            <p className="mt-4 max-w-xl leading-relaxed text-muted">{t.assistantText}</p>
            <Link href="/register" className="mt-8 inline-flex h-12 items-center rounded-xl bg-plum px-6 text-sm font-medium text-primary-foreground">
              {t.start}
            </Link>
          </div>
          <div className="rounded-[1.75rem] border border-line bg-surface p-5 shadow-[0_18px_50px_-40px_rgb(67_38_63/0.5)]" role="region" aria-label={t.assistantPreviewLabel}>
            <p className="text-xs font-medium tracking-[0.14em] text-muted uppercase">{t.assistantPreviewLabel}</p>
            <p className="mt-4 rounded-2xl bg-ivory px-4 py-3 text-sm">{t.assistantPreviewPrompt}</p>
            <div className="mt-3 rounded-2xl border border-line px-4 py-4 text-sm leading-relaxed">
              <p>{t.assistantPreviewBody}</p>
              <p className="mt-3 text-xs text-plum">{t.assistantPreviewSource}</p>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-muted">{t.assistantDisclaimer}</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-5 sm:py-16 md:px-8">
        <HerRiseSectionLabel index="05">{t.support}</HerRiseSectionLabel>
        <EditorialHeading className="mt-4 max-w-xl">{t.supportHeading}</EditorialHeading>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">{t.supportText}</p>
        <Link href="/support" className="mt-5 inline-flex h-11 items-center text-sm font-medium text-plum">{t.support}</Link>
      </section>

      <HerRiseCTASection title={t.ctaTitle} text={t.ctaText} href="/register" action={t.ctaAction} />
    </div>
  );
}
