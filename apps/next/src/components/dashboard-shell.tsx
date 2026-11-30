"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Bell, BookOpen, CalendarDays, Home, MessageCircle, Moon, Search, Sun, UserRound } from "lucide-react";
import { useCopy, useLocale, useTheme } from "@/components/providers";
import { Mark } from "@/components/ui";
import { accountFetch, type AccountProfile } from "@/lib/api/account";
import { trackingCopy } from "@/lib/tracking-copy";
import { createClient, supabaseConfigured } from "@/lib/supabase/client";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const t = useCopy();
  const { locale, setLocale } = useLocale();
  const labels = trackingCopy[locale];
  const items = [
    { href: "/dashboard", label: labels.navHome, icon: Home, exact: true },
    { href: "/dashboard/period-tracker", label: labels.navCycle, icon: CalendarDays, exact: false },
    { href: "/dashboard/ai-assistant", label: labels.navAssistant, icon: MessageCircle, exact: false },
    { href: "/dashboard/health-library", label: labels.navLearn, icon: BookOpen, exact: false },
    { href: "/dashboard/profile", label: labels.navProfile, icon: UserRound, exact: false },
  ];
  const more = [
    ["/dashboard/symptoms", labels.navSymptoms],
    ["/dashboard/mental-wellness", labels.navWellness],
    ["/dashboard/health-reports", labels.navReports],
    ["/dashboard/reminders", labels.navReminders],
    ["/dashboard/doctors", labels.findCare],
    ["/dashboard/settings", labels.navSettings],
    ["/dashboard/privacy", t.privacy],
  ] as const;
  const { theme, setTheme } = useTheme();
  const router = useRouter();
  const [name, setName] = useState("");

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

  async function signOut() {
    if (!supabaseConfigured()) return;
    await createClient().auth.signOut();
    router.push("/login");
    router.refresh();
  }

  const initial = (name.trim().charAt(0) || "H").toUpperCase();
  const activeIndex = items.findIndex((item) => (item.exact ? path === item.href : path.startsWith(item.href)));

  return (
    <div className="dashboard-canvas min-h-screen p-3 md:p-6">
      <div className="mx-auto flex min-h-[calc(100vh-2.5rem)] max-w-[1500px] flex-col rounded-[2rem] bg-card text-card-foreground shadow-[0_24px_60px_-36px_rgba(139,49,153,0.35)] ring-1 ring-white/80">
        <header className="flex flex-wrap items-center gap-3 px-4 py-4 md:px-6">
          <Link href="/dashboard" className="flex items-center gap-2 text-plum">
            <Mark className="size-9" />
            <span className="font-heading text-lg">{t.brand}</span>
          </Link>
          <nav className="hidden items-center gap-1 lg:flex" aria-label={labels.navHome}>
            {items.map((item) => {
              const active = item.exact ? path === item.href : path.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex h-11 items-center rounded-full px-4 text-sm ${active ? "bg-plum text-white" : "text-muted hover:bg-ivory"}`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <form
            className="relative hidden w-full md:order-none md:ml-auto md:block md:w-56"
            onSubmit={(event) => {
              event.preventDefault();
              const q = String(new FormData(event.currentTarget).get("q") ?? "").trim();
              router.push(q ? `/dashboard/symptoms?q=${encodeURIComponent(q)}` : "/dashboard/symptoms");
            }}
          >
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
            <input
              name="q"
              aria-label={labels.search}
              placeholder={labels.search}
              className="h-11 w-full rounded-full border border-line bg-ivory/80 pr-3 pl-9 text-sm outline-none"
            />
          </form>
          <div className="ml-auto flex items-center gap-1 md:ml-0">
            <button
              type="button"
              className="inline-flex h-11 items-center rounded-full px-3 text-sm text-plum"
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
            <button type="button" aria-label={t.theme} className="grid size-11 place-items-center rounded-full text-ink" onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
              {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>
            <Link href="/dashboard/reminders" aria-label={labels.navReminders} className="grid size-11 place-items-center rounded-full text-ink hover:bg-ivory">
              <Bell className="size-4" />
            </Link>
            <details className="relative">
              <summary className="grid size-11 cursor-pointer list-none place-items-center rounded-full bg-plum text-sm text-white [&::-webkit-details-marker]:hidden">{initial}</summary>
              <div className="absolute right-0 z-20 mt-2 grid w-52 gap-1 rounded-2xl bg-surface p-2 text-sm shadow-lg ring-1 ring-line">
                <p className="px-3 pt-1 text-xs text-muted">{labels.more}</p>
                {more.map(([href, label]) => (
                  <Link key={href} href={href} className="rounded-xl px-3 py-2 hover:bg-ivory">{label}</Link>
                ))}
                <button type="button" className="rounded-xl px-3 py-2 text-left hover:bg-ivory" onClick={() => void signOut()}>{labels.signOut}</button>
              </div>
            </details>
          </div>
        </header>
        <div className="px-4 pt-2 pb-28 md:px-6 md:pb-8">{children}</div>
      </div>
      <nav className="fixed inset-x-3 bottom-3 z-30 grid grid-cols-5 gap-1 rounded-[1.4rem] bg-card p-1 shadow-[0_18px_40px_-24px_rgba(36,27,53,0.45)] ring-1 ring-line lg:hidden" aria-label={labels.navHome}>
        {activeIndex >= 0 && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1 bottom-1 left-1 rounded-2xl bg-plum motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{
              width: "calc((100% - 1.5rem) / 5)",
              transform: `translateX(calc(${activeIndex} * (100% + 0.25rem)))`,
            }}
          />
        )}
        {items.map((item) => {
          const active = item.exact ? path === item.href : path.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`relative z-10 flex min-h-11 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 text-[11px] leading-tight motion-safe:transition-colors motion-safe:duration-300 ${active ? "text-white" : "text-muted"}`}
            >
              <Icon className="size-5" aria-hidden="true" />
              <span className="max-w-full truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
