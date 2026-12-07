import { useEffect, useState, type ReactNode } from "react";
import { api } from "./api";
import type { Locale } from "./i18n";
import { SessionContext, type User } from "./session";

async function fetchMe(): Promise<User | null> {
  try {
    return await api<User>("/api/v1/auth/me");
  } catch {
    return null;
  }
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [locale, setLocaleState] = useState<Locale>("bn");

  function apply(me: User | null) {
    setUser(me);
    if (me) setLocaleState(me.locale === "en" ? "en" : "bn");
    setReady(true);
  }

  async function refresh() {
    apply(await fetchMe());
  }

  useEffect(() => {
    void fetchMe().then(apply);
  }, []);

  async function setLocale(next: Locale) {
    setLocaleState(next);
    if (!user) return;
    const me = await api<User>("/api/v1/auth/me", {
      method: "PATCH",
      body: JSON.stringify({ locale: next }),
    });
    setUser(me);
  }

  async function logout() {
    await api<void>("/api/v1/auth/logout", { method: "POST" });
    setUser(null);
  }

  return (
    <SessionContext.Provider value={{ user, ready, locale, refresh, setLocale, logout }}>
      {children}
    </SessionContext.Provider>
  );
}
