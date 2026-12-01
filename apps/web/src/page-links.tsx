import { Link, NavLink } from "react-router-dom";
import { BookOpen, CalendarDays, House, MapPin, MessageCircle, UserRound, type LucideIcon } from "lucide-react";
import { text, type Locale } from "./i18n";

const pages: { to: string; key: "home" | "library" | "tracker" | "care" | "ask" | "account"; icon: LucideIcon }[] = [
  { to: "/", key: "home", icon: House },
  { to: "/articles", key: "library", icon: BookOpen },
  { to: "/tracker", key: "tracker", icon: CalendarDays },
  { to: "/facilities", key: "care", icon: MapPin },
  { to: "/chat", key: "ask", icon: MessageCircle },
  { to: "/account", key: "account", icon: UserRound },
];

export function PageLinks({ locale }: { locale: Locale }) {
  return (
    <nav className="flex gap-2 overflow-x-auto pb-1" aria-label={locale === "bn" ? "পৃষ্ঠা" : "Pages"}>
      {pages.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === "/"}
          className={({ isActive }) =>
            `inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm ${isActive ? "bg-primary text-primary-foreground" : "bg-white text-primary ring-1 ring-[#d5e7f2]"}`
          }
        >
          <item.icon className="size-3.5" />
          {text(locale, item.key)}
        </NavLink>
      ))}
    </nav>
  );
}

export function NextSteps({ locale, items }: { locale: Locale; items: { to: string; label: string }[] }) {
  return (
    <nav className="flex flex-wrap gap-2" aria-label={locale === "bn" ? "পরের পাতা" : "Continue"}>
      {items.map((item) => (
        <Link
          key={item.to}
          to={item.to}
          className="inline-flex h-10 items-center rounded-full bg-white px-4 text-sm font-medium text-primary ring-1 ring-[#91b7d9]"
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
