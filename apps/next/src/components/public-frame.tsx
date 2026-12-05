"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Menu, Moon, Sun, X } from "lucide-react";
import { HerRiseBrandMark } from "@/components/brand";
import { useCopy, useLocale, useTheme } from "@/components/providers";

const links = [
  ["/", "home"],
  ["/features", "features"],
  ["/health-library", "library"],
  ["/doctors", "care"],
  ["/about", "about"],
] as const;

export function PublicFrame({ children }: { children: React.ReactNode }) {
  const t = useCopy();
  const { locale, setLocale } = useLocale();
  const { theme, setTheme } = useTheme();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const panelRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    panelRef.current?.querySelector<HTMLElement>("a, button")?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-plum focus:px-4 focus:py-2 focus:text-sm focus:text-primary-foreground">
        Skip to content
      </a>
      <header className={`hr-header sticky top-0 z-40 border-b pt-[env(safe-area-inset-top)] ${scrolled ? "is-scrolled" : ""}`}>
        <div className="mx-auto flex min-h-[3.75rem] max-w-6xl items-center justify-between gap-2 px-3 sm:px-4 md:px-8">
          <Link href="/" className="hr-nav-link min-w-0 shrink px-2 py-1.5" aria-label={t.brand}>
            <HerRiseBrandMark compact />
          </Link>
          <nav className="hidden min-w-0 items-center gap-1 text-sm xl:flex" aria-label={t.home}>
            {links.map(([href, key]) => (
              <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} className="hr-nav-link px-3.5 py-2">
                {t[key]}
              </Link>
            ))}
          </nav>
          <div className="flex h-10 items-center gap-1">
            <button type="button" className="hr-nav-link hidden h-10 px-3 text-sm leading-none sm:inline-flex" onClick={() => setLocale(locale === "bn" ? "en" : "bn")}>
              {t.language}
            </button>
            <button
              type="button"
              aria-label={t.theme}
              className="hr-nav-icon hidden size-10 sm:grid"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
              {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>
            <Link href="/login" className="hr-nav-link hidden h-10 px-3 text-sm leading-none md:inline-flex">
              {t.signIn}
            </Link>
            <Link href="/register" className="hr-cta hr-cta-primary px-3 text-xs sm:px-4 sm:text-sm">
              {t.getStarted}
            </Link>
            <button type="button" className="hr-nav-icon size-10 shrink-0 xl:hidden" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-controls="public-menu" aria-label={open ? t.closeMenu : t.menu}>
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
      </header>
      {open && (
        <div className="fixed inset-0 z-30 xl:hidden">
          <button type="button" className="absolute inset-0 bg-ink/30" aria-label={t.closeMenu} onClick={() => setOpen(false)} />
          <nav ref={panelRef} id="public-menu" className="absolute top-[calc(4rem+env(safe-area-inset-top))] right-0 bottom-0 flex w-[min(100%,22rem)] flex-col gap-1 overflow-y-auto border-l border-line bg-ivory px-4 py-4 md:inset-x-0 md:bottom-auto md:grid md:max-h-[min(70dvh,32rem)] md:w-full md:grid-cols-2 md:border-x-0 md:border-b md:border-l-0 lg:grid-cols-3" aria-label={t.home}>
            {links.map(([href, key]) => (
              <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} className="hr-nav-link min-h-12 justify-start px-3 text-sm" onClick={() => setOpen(false)}>
                {t[key]}
              </Link>
            ))}
            <button type="button" className="hr-nav-link min-h-12 justify-start px-3 text-left text-sm" onClick={() => setLocale(locale === "bn" ? "en" : "bn")}>
              {t.language}
            </button>
            <button type="button" className="hr-nav-link min-h-12 justify-start px-3 text-left text-sm" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
              {t.theme}
            </button>
            <Link href="/login" className="hr-nav-link min-h-12 justify-start px-3 text-sm" onClick={() => setOpen(false)}>
              {t.signIn}
            </Link>
          </nav>
        </div>
      )}
      <main id="content" className="min-w-0 flex-1">{children}</main>
      <footer className="border-t border-line/80 bg-surface/90">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-5 md:flex-row md:items-start md:justify-between md:px-8">
          <div>
            <HerRiseBrandMark />
            <p className="mt-2 text-sm text-muted">{t.footerNote}</p>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
            <Link href="/features">{t.features}</Link>
            <Link href="/health-library">{t.library}</Link>
            <Link href="/doctors">{t.care}</Link>
            <Link href="/support">{t.support}</Link>
            <Link href="/privacy">{t.privacy}</Link>
            <Link href="/contact">{t.contact}</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
