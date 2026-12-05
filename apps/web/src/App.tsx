import { useState, type FormEvent } from "react";
import { Link, NavLink, Route, Routes, useLocation, useNavigate, useParams } from "react-router-dom";
import { BookOpen, CalendarDays, House, MapPin, MessageCircle, Search, UserRound, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { text, type Locale } from "./i18n";
import { useSession } from "./session";
import { PageLinks } from "./page-links";
import { AuthPage } from "./pages/AuthPage";
import { ArticlePage, ArticlesPage, HomePage } from "./pages/LibraryPages";
import { AccountPage, TrackerPage } from "./pages/RecordPages";
import { ChatPage, FacilitiesPage } from "./pages/CarePages";

const careLinks: { to: string; key: "home" | "library" | "tracker" | "care" | "ask"; icon: LucideIcon }[] = [
  { to: "/", key: "home", icon: House },
  { to: "/articles", key: "library", icon: BookOpen },
  { to: "/tracker", key: "tracker", icon: CalendarDays },
  { to: "/facilities", key: "care", icon: MapPin },
  { to: "/chat", key: "ask", icon: MessageCircle },
];

export default function App() {
  const { locale, user, setLocale, logout } = useSession();
  const nextLocale: Locale = locale === "bn" ? "en" : "bn";
  const location = useLocation();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const onHome = location.pathname === "/";
  const hello = greeting(locale, user?.display_name);

  function onSearch(event: FormEvent) {
    event.preventDefault();
    navigate(`/articles?q=${encodeURIComponent(query.trim())}`);
  }

  return (
    <div className="min-h-screen text-foreground">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-60 flex-col border-r border-[#e6eef3] bg-white px-4 py-6 md:flex">
        <Link to="/" className="mb-8 flex items-center px-2" aria-label="HerRise Health">
          <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
            <span
              style={{
                width: 36,
                height: 36,
                borderRadius: 999,
                overflow: "hidden",
                border: "1px solid #e0d0da",
                background: "#fff8fb",
                flex: "0 0 auto",
              }}
            >
              <img
                src="/brand/herrise-mark.png"
                alt=""
                width={36}
                height={36}
                style={{ display: "block", width: "100%", height: "100%", maxWidth: "none", objectFit: "cover" }}
                draggable={false}
              />
            </span>
            <span>
              <p className="font-heading text-lg leading-none text-primary">HerRise</p>
              <p className="mt-1 text-[11px] text-muted-foreground">{locale === "bn" ? "শান্ত তথ্য" : "Clear health notes"}</p>
            </span>
          </span>
        </Link>
        <nav className="grid gap-1">
          {careLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-2xl px-3 py-2.5 text-sm transition-colors ${isActive ? "bg-[#d5e7f2] font-medium text-primary" : "text-foreground/80 hover:bg-[#f4f8fb]"}`
              }
            >
              <item.icon className="size-4" />
              {text(locale, item.key)}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto grid gap-1 border-t border-[#e6eef3] pt-4">
          <NavLink
            to="/account"
            className={({ isActive }) =>
              `flex items-center gap-2.5 rounded-2xl px-3 py-2.5 text-sm ${isActive ? "bg-[#d5e7f2] font-medium text-primary" : "text-foreground/80 hover:bg-[#f4f8fb]"}`
            }
          >
            <UserRound className="size-4" />
            {text(locale, "account")}
          </NavLink>
          <button
            className="rounded-2xl px-3 py-2.5 text-left text-sm text-foreground/80 hover:bg-[#f4f8fb]"
            type="button"
            onClick={() => void setLocale(nextLocale)}
          >
            {text(locale, "language")}
          </button>
          <button
            className="rounded-2xl px-3 py-2.5 text-left text-sm text-foreground/80 hover:bg-[#f4f8fb]"
            type="button"
            onClick={() => (user ? void logout() : navigate("/login"))}
          >
            {user ? text(locale, "signOut") : text(locale, "signIn")}
          </button>
        </div>
      </aside>

      <div className="md:pl-60">
        <header className="flex flex-col gap-4 px-4 pt-5 md:flex-row md:items-center md:justify-between md:px-8">
          <div className="min-w-0">
            {onHome ? (
              <>
                <p className="text-sm text-muted-foreground">{hello.lead}</p>
                <h1 className="font-heading text-3xl leading-tight text-foreground">{hello.name}</h1>
                <p className="mt-1 text-sm text-muted-foreground">{text(locale, "tagline")}</p>
              </>
            ) : (
              <>
                <h1 className="font-heading text-3xl leading-tight">{titleFor(location.pathname, locale)}</h1>
                <p className="mt-1 text-sm text-muted-foreground">{text(locale, "tagline")}</p>
              </>
            )}
          </div>
          <div className="flex items-center gap-2">
            <form className="relative w-full md:w-64" onSubmit={onSearch}>
              <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={text(locale, "search")}
                className="h-11 rounded-full border-[#e6eef3] bg-white pr-4 pl-10 shadow-none"
              />
              <button type="submit" className="sr-only">
                {text(locale, "search")}
              </button>
            </form>
            <Button variant="secondary" size="sm" className="rounded-full md:hidden" onClick={() => void setLocale(nextLocale)}>
              {text(locale, "language")}
            </Button>
            <button
              type="button"
              className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#d5e7f2] font-heading text-primary"
              onClick={() => navigate(user ? "/account" : "/login")}
            >
              {(user?.display_name ?? "H").slice(0, 1).toUpperCase()}
            </button>
          </div>
        </header>
        <div className="px-4 pt-4 md:px-8">
          <PageLinks locale={locale} />
        </div>
        <main className="px-4 pt-5 pb-12 md:px-8">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/register" element={<AuthPage mode="register" />} />
            <Route path="/login" element={<AuthPage mode="login" />} />
            <Route path="/articles" element={<ArticlesPage />} />
            <Route path="/articles/:slug" element={<ArticleRoute />} />
            <Route path="/tracker" element={<TrackerPage />} />
            <Route path="/facilities" element={<FacilitiesPage />} />
            <Route path="/chat" element={<ChatPage />} />
            <Route path="/account" element={<AccountPage />} />
          </Routes>
          <p className="mt-8 text-center text-xs text-muted-foreground">{text(locale, "disclaimer")}</p>
        </main>
      </div>
    </div>
  );
}

function greeting(locale: Locale, name?: string) {
  const hour = new Date().getHours();
  const part = hour < 5 || hour >= 17 ? "evening" : hour < 12 ? "morning" : "afternoon";
  const lead =
    locale === "bn"
      ? part === "morning"
        ? "শুভ সকাল"
        : part === "afternoon"
          ? "শুভ অপরাহ্ন"
          : "শুভ সন্ধ্যা"
      : part === "morning"
        ? "Good morning"
        : part === "afternoon"
          ? "Good afternoon"
          : "Good evening";
  return { lead, name: name ?? (locale === "bn" ? "স্বাগতম" : "Welcome") };
}

function titleFor(path: string, locale: Locale) {
  if (path.startsWith("/articles")) return text(locale, "library");
  if (path.startsWith("/tracker")) return text(locale, "tracker");
  if (path.startsWith("/facilities")) return text(locale, "care");
  if (path.startsWith("/chat")) return text(locale, "ask");
  if (path.startsWith("/account")) return text(locale, "account");
  if (path.startsWith("/login")) return text(locale, "signIn");
  if (path.startsWith("/register")) return text(locale, "register");
  return text(locale, "home");
}

function ArticleRoute() {
  const { slug } = useParams();
  return <ArticlePage slug={slug ?? ""} />;
}
