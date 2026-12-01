import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { api } from "./api";
import type { Locale } from "./i18n";

export type User = {
  id: string;
  email: string;
  display_name: string;
  locale: Locale;
};

type SessionValue = {
  user: User | null;
  ready: boolean;
  locale: Locale;
  refresh: () => Promise<void>;
  setLocale: (locale: Locale) => Promise<void>;
  logout: () => Promise<void>;
};

const SessionContext = createContext<SessionValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [locale, setLocaleState] = useState<Locale>("bn");

  async function refresh() {
    try {
      const me = await api<User>("/api/v1/auth/me");
      setUser(me);
      setLocaleState(me.locale === "en" ? "en" : "bn");
    } catch {
      setUser(null);
    } finally {
      setReady(true);
    }
  }

  useEffect(() => {
    void refresh();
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

export function useSession() {
  const value = useContext(SessionContext);
  if (!value) throw new Error("SessionProvider is missing");
  return value;
}
