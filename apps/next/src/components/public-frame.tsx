"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";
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

// usePathname() is request data on dynamic routes such as /doctors/[id].
// Keeping it inside <Suspense> lets those routes prerender their shell.
function WithPathname({ render }: { render: (pathname: string | null) => ReactNode }) {
  return render(usePathname());
}

function ActiveLinks({ render }: { render: (pathname: string | null) => ReactNode }) {
  return (
    <Suspense fallback={render(null)}>
      <WithPathname render={render} />
    </Suspense>
  );
}

export function PublicFrame({ children }: { children: React.ReactNode }) {
  const t = useCopy();
  const { locale, setLocale } = useLocale();
  const { theme, setTheme } = useTheme();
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
      <header className={`sticky top-0 z-40 border-b bg-card/75 backdrop-blur-md ${scrolled ? "border-line" : "border-transparent"}`}>
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 md:px-8">
          <Link href="/" className="min-w-0" aria-label={t.brand}>
            <HerRiseBrandMark compact />
          </Link>
          <nav className="hidden items-center gap-7 text-sm text-muted lg:flex" aria-label={t.home}>
            <ActiveLinks
              render={(pathname) =>
                links.map(([href, key]) => (
                  <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} className={`transition hover:text-plum ${pathname === href ? "text-plum" : ""}`}>
                    {t[key]}
                  </Link>
                ))
              }
            />
          </nav>
          <div className="flex h-10 items-center gap-1">
            <button type="button" className="hidden h-10 items-center justify-center rounded-full px-3 text-sm leading-none text-plum sm:inline-flex" onClick={() => setLocale(locale === "bn" ? "en" : "bn")}>
              {t.language}
            </button>
            <button
              type="button"
              aria-label={t.theme}
              className="hidden size-10 place-items-center rounded-full text-plum sm:grid"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
              {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>
            <Link href="/login" className="hidden h-10 items-center justify-center px-3 text-sm leading-none text-plum md:inline-flex">
              {t.signIn}
            </Link>
            <Link href="/register" className="inline-flex h-10 items-center justify-center rounded-full bg-plum px-4 text-sm leading-none text-primary-foreground">
              {t.getStarted}
            </Link>
            <button type="button" className="grid size-10 place-items-center lg:hidden" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-controls="public-menu" aria-label={open ? t.closeMenu : t.menu}>
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>
      </header>
      {open && (
        <div className="fixed inset-0 z-30 lg:hidden">
          <button type="button" className="absolute inset-0 bg-ink/30" aria-label={t.closeMenu} onClick={() => setOpen(false)} />
          <nav ref={panelRef} id="public-menu" className="absolute top-16 right-0 bottom-0 flex w-[min(100%,22rem)] flex-col gap-1 overflow-y-auto border-l border-line bg-ivory px-4 py-4" aria-label={t.home}>
            <ActiveLinks
              render={(pathname) =>
                links.map(([href, key]) => (
                  <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} className="flex min-h-12 items-center rounded-2xl px-3 text-sm" onClick={() => setOpen(false)}>
                    {t[key]}
                  </Link>
                ))
              }
            />
            <button type="button" className="flex min-h-12 items-center rounded-2xl px-3 text-left text-sm text-plum" onClick={() => setLocale(locale === "bn" ? "en" : "bn")}>
              {t.language}
            </button>
            <button type="button" className="flex min-h-12 items-center rounded-2xl px-3 text-left text-sm" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
              {t.theme}
            </button>
            <Link href="/login" className="flex min-h-12 items-center rounded-2xl px-3 text-sm" onClick={() => setOpen(false)}>
              {t.signIn}
            </Link>
          </nav>
        </div>
      )}
      <main id="content" className="flex-1">{children}</main>
      <footer className="border-t border-line bg-surface">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 md:grid-cols-4 md:px-8">
          <div>
            <HerRiseBrandMark />
            <p className="mt-2 text-sm text-muted">{t.tagline}</p>
            <p className="mt-4 text-sm text-muted">{t.footerNote}</p>
          </div>
          <div>
            <p className="text-sm font-medium">{t.resources}</p>
            <div className="mt-3 grid gap-2 text-sm text-muted">
              <Link href="/health-library">{t.library}</Link>
              <Link href="/features">{t.features}</Link>
              <Link href="/doctors">{t.care}</Link>
              <Link href="/about">{t.about}</Link>
              <Link href="/support">{t.support}</Link>
            </div>
          </div>
          <div>
            <p className="text-sm font-medium">{t.privacy}</p>
            <div className="mt-3 grid gap-2 text-sm text-muted">
              <Link href="/privacy">{t.privacy}</Link>
              <Link href="/terms">{t.terms}</Link>
              <Link href="/disclaimer">{t.disclaimer}</Link>
              <Link href="/contact">{t.contact}</Link>
            </div>
          </div>
          <p className="text-sm text-muted">{t.team}</p>
        </div>
      </footer>
    </div>
  );
}
