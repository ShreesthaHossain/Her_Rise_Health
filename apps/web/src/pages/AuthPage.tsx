import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { NextSteps } from "../page-links";
import { api } from "../api";
import { text } from "../i18n";
import { useSession } from "../session";
import { Button, ErrorText, Field } from "../ui";

export function AuthPage({ mode }: { mode: "login" | "register" }) {
  const { locale, refresh } = useSession();
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    try {
      if (mode === "register") {
        await api("/api/v1/auth/register", {
          method: "POST",
          body: JSON.stringify({ email, password, display_name: displayName }),
        });
      } else {
        await api("/api/v1/auth/login", {
          method: "POST",
          body: JSON.stringify({ email, password }),
        });
      }
      await refresh();
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
    }
  }

  return (
    <div className="mx-auto grid w-full max-w-md gap-4">
    <Card className="rounded-2xl bg-card shadow-sm">
      <CardHeader>
        <CardTitle className="text-xl">
          {mode === "register" ? text(locale, "register") : text(locale, "signIn")}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form className="grid gap-4" onSubmit={onSubmit}>
          {mode === "register" && (
            <Field label={text(locale, "name")} value={displayName} onChange={(event) => setDisplayName(event.target.value)} required />
          )}
          <Field label={text(locale, "email")} type="email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          <Field label={text(locale, "password")} type="password" minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} required />
          {error && <ErrorText>{error}</ErrorText>}
          <Button type="submit">{mode === "register" ? text(locale, "submitRegister") : text(locale, "submitLogin")}</Button>
          <p className="text-sm text-muted-foreground">
            {mode === "register" ? (
              <Link to="/login">{text(locale, "haveAccount")}</Link>
            ) : (
              <Link to="/register">{text(locale, "needAccount")}</Link>
            )}
          </p>
        </form>
      </CardContent>
    </Card>
    <NextSteps
      locale={locale}
      items={[
        { to: "/", label: text(locale, "home") },
        { to: mode === "register" ? "/login" : "/register", label: mode === "register" ? text(locale, "signIn") : text(locale, "register") },
        { to: "/articles", label: text(locale, "library") },
      ]}
    />
    </div>
  );
}
