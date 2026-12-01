"use client";

import Link from "next/link";
import { useCopy } from "@/components/providers";
import {
  EditorialHeading,
  HerRiseCTASection,
  HerRisePageHero,
  HerRiseSectionLabel,
  OrganicSectionBackground,
  PetalDivider,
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
        <ul className="mx-auto grid max-w-6xl gap-px bg-line px-5 py-8 sm:grid-cols-2 lg:grid-cols-4 md:px-8">
          {t.trustStrip.map((label) => (
            <li key={label} className="bg-surface px-4 py-5 text-sm text-ink">
              {label}
            </li>
          ))}
        </ul>
      </OrganicSectionBackground>

      <section className="mx-auto max-w-6xl px-5 py-20 md:px-8" id="benefits">
        <HerRiseSectionLabel index="01">{t.features}</HerRiseSectionLabel>
        <EditorialHeading className="mt-4 max-w-xl">{t.featureTitle}</EditorialHeading>
        <p className="mt-4 max-w-xl text-muted leading-relaxed">{t.featureText}</p>
        <ol className="mt-12 grid gap-5">
          {t.benefits.map(([title, text, href], index) => (
            <li key={title} className={index % 2 === 1 ? "lg:ml-[14%]" : "lg:mr-[14%]"}>
              <Link
                href={href}
                className={`grid gap-4 rounded-[1.75rem] border p-7 transition duration-200 md:grid-cols-[5rem_1fr] md:p-9 ${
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
          ))}
        </ol>
      </section>

      <PetalDivider />

      <section className="mx-auto max-w-6xl px-5 py-16 md:px-8">
        <HerRiseSectionLabel index="02">{t.topicsTitle}</HerRiseSectionLabel>
        <EditorialHeading className="mt-4">{t.topicsTitle}</EditorialHeading>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">{t.topicsNote}</p>
        <div className="mt-8 grid md:grid-cols-2 md:gap-x-16">
          {t.topics.map((topic, index) => (
            <WellnessTopicCard key={topic} href="/health-library" index={`0${index + 1}`}>
              {topic}
            </WellnessTopicCard>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16 md:px-8">
        <HerRiseSectionLabel index="03">{t.howTitle}</HerRiseSectionLabel>
        <EditorialHeading className="mt-4">{t.howTitle}</EditorialHeading>
        <ol className="mt-12 grid gap-10 md:grid-cols-3">
          {t.journey.map(([title, text], index) => (
            <li key={title}>
              <p className="editorial text-5xl text-lilac">0{index + 1}</p>
              <h3 className="mt-4 text-xl">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-sage/45">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-20 md:px-8 lg:grid-cols-[1.05fr_0.95fr]">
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

      <section className="mx-auto max-w-6xl px-5 py-16 md:px-8">
        <HerRiseSectionLabel index="05">{t.support}</HerRiseSectionLabel>
        <EditorialHeading className="mt-4 max-w-xl">{t.supportHeading}</EditorialHeading>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted">{t.supportText}</p>
        <Link href="/support" className="mt-5 inline-flex h-11 items-center text-sm font-medium text-plum">{t.support}</Link>
      </section>

      <HerRiseCTASection title={t.ctaTitle} text={t.ctaText} href="/register" action={t.ctaAction} />
    </div>
  );
}
