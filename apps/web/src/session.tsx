import { createContext, useContext } from "react";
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

export const SessionContext = createContext<SessionValue | null>(null);

export function useSession() {
  const value = useContext(SessionContext);
  if (!value) throw new Error("SessionProvider is missing");
  return value;
}
