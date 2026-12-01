"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Bell, BookOpen, CalendarDays, Moon, Plus, Search, Sparkles, Stethoscope, Sun, UserRound } from "lucide-react";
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
    { href: "/dashboard", label: labels.navToday, icon: Sparkles, exact: true, center: false },
    { href: "/dashboard/period-tracker", label: labels.navCalendar, icon: CalendarDays, exact: false, center: false },
    { href: "/dashboard/symptoms", label: labels.navTrack, icon: Plus, exact: false, center: true },
    { href: "/dashboard/health-library", label: labels.navLibrary, icon: BookOpen, exact: false, center: false },
    { href: "/dashboard/doctors", label: labels.navDoctors, icon: Stethoscope, exact: false, center: false },
    { href: "/dashboard/profile", label: labels.navMine, icon: UserRound, exact: false, center: false },
  ];
  const more = [
    ["/dashboard/mental-wellness", labels.navWellness],
    ["/dashboard/health-library", labels.navLearn],
    ["/dashboard/ai-assistant", labels.navAssistant],
    ["/dashboard/health-reports", labels.navReports],
    ["/dashboard/reminders", labels.navReminders],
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

  return (
    <div className="dashboard-canvas min-h-screen">
      <div className="mx-auto flex min-h-screen max-w-[1440px] flex-col text-card-foreground lg:my-4 lg:min-h-[calc(100vh-2rem)]">
        <header className="sticky top-0 z-20 flex flex-wrap items-center gap-x-2 gap-y-2 border-b border-line bg-card/80 px-3 py-2 backdrop-blur-md sm:px-4 md:px-8">
          <Link href="/dashboard" className="flex min-w-0 items-center gap-2 text-plum">
            <Mark className="size-8 shrink-0" />
            <span className="hidden truncate text-base font-medium tracking-tight sm:inline">{t.brand}</span>
          </Link>
          <nav className="hidden min-w-0 items-center lg:flex" aria-label={labels.navHome}>
            {items.map((item) => {
              const active = item.exact ? path === item.href : path.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex h-11 items-center border-b-2 px-2 text-sm xl:px-3 ${active ? "border-plum text-plum" : "border-transparent text-muted hover:text-ink"}`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <form
            className="relative hidden min-w-0 md:order-none md:ml-auto md:block md:w-44 lg:w-56"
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
              className="h-11 w-full rounded-xl border border-line bg-ivory pr-3 pl-9 text-sm outline-none"
            />
          </form>
          <div className="ml-auto flex shrink-0 items-center">
            <button
              type="button"
              className="inline-flex h-11 items-center rounded-full px-2 text-sm text-plum sm:px-3"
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
        <div className="px-4 pt-6 pb-32 md:px-8">{children}</div>
      </div>
      <nav className="fixed inset-x-3 bottom-3 z-30 mx-auto grid max-w-lg grid-cols-6 rounded-[2rem] border border-line bg-card px-1 pt-2 pb-[max(0.55rem,env(safe-area-inset-bottom))] text-ink shadow-[0_16px_40px_-24px_rgba(67,38,63,0.45)]" aria-label={labels.navToday}>
        {items.map((item) => {
          const active = item.exact ? path === item.href : path.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-12 flex-col items-center justify-end gap-0.5 rounded-full px-1 pb-1 text-[10px] leading-tight ${active ? "text-plum" : "text-muted"}`}
            >
              {item.center ? (
                <span className="grid size-12 -mt-5 place-items-center rounded-full bg-plum text-primary-foreground">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
              ) : (
                <Icon className="size-5" aria-hidden="true" />
              )}
              <span className="max-w-full truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
