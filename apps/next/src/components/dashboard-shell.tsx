"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Bell, BookOpen, Bot, FileText, CalendarDays, Moon, Plus, Search, Sparkles, Stethoscope, Sun, UserRound } from "lucide-react";
import { useCopy, useLocale, useTheme } from "@/components/providers";
import { BrandLogo } from "@/components/ui";
import { accountFetch, type AccountProfile } from "@/lib/api/account";
import { trackingCopy } from "@/lib/tracking-copy";
import { createClient, supabaseConfigured } from "@/lib/supabase/client";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const t = useCopy();
  const { locale, setLocale } = useLocale();
  const labels = trackingCopy[locale];
  const items = [
    { href: "/dashboard", label: labels.navToday, icon: Sparkles, exact: true, center: false },
    { href: "/dashboard/period-tracker", label: labels.navCalendar, icon: CalendarDays, exact: false, center: false },
    { href: "/dashboard/ai-assistant", label: labels.navAssistant, icon: Bot, exact: false, center: false },
    { href: "/dashboard/report-analyzer", label: labels.navAnalyzer, icon: FileText, exact: false, center: false },
    { href: "/dashboard/symptoms", label: labels.navTrack, icon: Plus, exact: false, center: true },
    { href: "/dashboard/health-library", label: labels.navLibrary, icon: BookOpen, exact: false, center: false },
    { href: "/dashboard/doctors", label: labels.navDoctors, icon: Stethoscope, exact: false, center: false },
    { href: "/dashboard/profile", label: labels.navMine, icon: UserRound, exact: false, center: false },
  ];
  const more = [
    ["/dashboard/mental-wellness", labels.navWellness],
    ["/dashboard/health-reports", labels.navReports],
    ["/dashboard/report-analyzer", labels.navAnalyzer],
    ["/dashboard/reminders", labels.navReminders],
    ["/dashboard/settings", labels.navSettings],
    ["/dashboard/privacy", t.privacy],
  ] as const;
  const { theme, setTheme } = useTheme();
  const router = useRouter();
  const [name, setName] = useState("");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    let active = true;
    accountFetch<AccountProfile>("/users/me")
      .then((profile) => {
        if (active) setName(profile.display_name);
      })
      .catch(() => {
        if (active) setName("");
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function searchSymptoms(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const q = String(new FormData(event.currentTarget).get("q") ?? "").trim();
    router.push(q ? `/dashboard/symptoms?q=${encodeURIComponent(q)}` : "/dashboard/symptoms");
  }

  async function signOut() {
    if (!supabaseConfigured()) return;
    await createClient().auth.signOut();
    router.push("/login");
    router.refresh();
  }

  const initial = (name.trim().charAt(0) || "H").toUpperCase();

  return (
    <div className="dashboard-canvas min-h-screen">
      <div className="dashboard-shell mx-auto flex min-h-screen w-full min-w-0 max-w-[1440px] flex-col text-card-foreground">
        <header className={`hr-header print:hidden sticky top-0 z-20 border-b pt-[env(safe-area-inset-top)] ${scrolled ? "is-scrolled" : ""}`}>
          <div className="flex min-h-[4.5rem] items-center gap-1 px-4 py-2 sm:gap-2 sm:px-6 md:px-8 lg:px-10">
            <Link href="/dashboard" className="hr-nav-link min-w-0 px-1.5 py-1" aria-label="HerRise Health">
              <BrandLogo size="sm" compact />
            </Link>
            <nav className="hidden min-w-0 items-center gap-0.5 xl:flex" aria-label={labels.navHome}>
              {items.map((item) => {
                const active = item.exact ? path === item.href : path.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className="hr-nav-link h-10 px-3.5 text-sm"
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <form className="relative ml-auto hidden min-w-0 lg:block lg:w-44 xl:w-52" onSubmit={searchSymptoms}>
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
              <input
                name="q"
                aria-label={labels.search}
                placeholder={labels.search}
                className="h-10 w-full rounded-full border border-line bg-surface pr-3 pl-9 text-sm outline-none transition focus:border-plum/30"
              />
            </form>
            <div className="ml-auto flex shrink-0 items-center gap-0.5 lg:ml-1">
              <button
                type="button"
                className="hr-nav-link h-10 px-2 text-xs sm:px-3 sm:text-sm"
                onClick={() => {
                  const next = locale === "bn" ? "en" : "bn";
                  setLocale(next);
                  void accountFetch("/users/me", {
                    method: "PATCH",
                    body: JSON.stringify({ preferred_language: next }),
                  }).catch(() => undefined);
                }}
              >
                {t.language}
              </button>
              <button type="button" aria-label={t.theme} className="hr-nav-icon size-10" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
                {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
              </button>
              <Link href="/dashboard/reminders" aria-label={labels.navReminders} className="hr-nav-icon size-10">
                <Bell className="size-4" />
              </Link>
              <details className="relative">
                <summary className="hr-nav-icon size-10 cursor-pointer list-none bg-plum text-sm text-white hover:bg-plum hover:text-white [&::-webkit-details-marker]:hidden">{initial}</summary>
                <div className="absolute right-0 z-20 mt-2 grid w-[min(13rem,calc(100vw-2rem))] gap-1 rounded-2xl border border-line bg-surface p-2 text-sm shadow-lg">
                  <p className="px-3 pt-1 text-xs text-muted">{name || labels.more}</p>
                  {more.map(([href, label]) => (
                    <Link key={href} href={href} className="hr-nav-link justify-start px-3 py-2">{label}</Link>
                  ))}
                  <button type="button" className="hr-nav-link justify-start px-3 py-2 text-left" onClick={() => void signOut()}>{labels.signOut}</button>
                </div>
              </details>
            </div>
          </div>
        </header>
        <div className="min-w-0 overflow-x-clip px-4 pt-6 pb-28 sm:px-6 md:px-8 lg:px-10 xl:pb-12">{children}</div>
      </div>
      <nav className="print:hidden fixed inset-x-2 bottom-2 z-30 mx-auto grid max-w-xl grid-cols-7 rounded-[1.5rem] border border-line bg-surface/95 px-0.5 pt-2 pb-[max(0.45rem,env(safe-area-inset-bottom))] text-ink backdrop-blur-xl sm:inset-x-3 sm:bottom-3 sm:max-w-2xl xl:hidden" aria-label={labels.navToday}>
        {items.filter((item) => item.href !== "/dashboard/report-analyzer").map((item) => {
          const active = item.exact ? path === item.href : path.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`hr-nav-link flex min-h-12 min-w-0 flex-col justify-end gap-0.5 px-0.5 pb-1 text-[10px] leading-tight sm:text-[11px] ${active ? "is-active" : ""}`}
            >
              {item.center ? (
                <span className="grid size-11 -mt-4 place-items-center rounded-full bg-plum text-primary-foreground sm:size-12 sm:-mt-5">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
              ) : (
                <Icon className="size-5" aria-hidden="true" />
              )}
              <span className="line-clamp-2 w-full text-center">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
