"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import { z } from "zod";
import { AuthShell, TextField } from "@/components/auth/auth-shell";
import { Status } from "@/components/ui";
import { loginSchema } from "@/lib/auth/schemas";
import { safeNext } from "@/lib/auth/redirect";
import { createClient } from "@/lib/supabase/client";

type FormValues = z.infer<typeof loginSchema>;

const linkErrors: Record<string, string> = {
  config: "Add the Supabase URL and publishable key before signing in. This screen does not use a practice account.",
  link: "That email link is invalid or already used. Register again, then use Verify and continue on this computer.",
  verifier: "Open the verification step in the same browser where you created the account.",
};

export function LoginForm({ configured }: { configured: boolean }) {
  const params = useSearchParams();
  const [show, setShow] = useState(false);
  const linkError = params.get("error");
  const [formError, setFormError] = useState(linkError && linkErrors[linkError] && linkError !== "config" ? linkErrors[linkError] : "");
  const [verify, setVerify] = useState<{ tokenHash: string; type: "signup" | "magiclink"; email: string } | null>(null);
  const [verifying, setVerifying] = useState(false);
  const form = useForm<FormValues>({ resolver: zodResolver(loginSchema), defaultValues: { email: "", password: "" } });

  async function prepareLocalVerify(email: string, password: string) {
    const response = await fetch("/api/auth/verification-link", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, displayName: "HerRise member" }),
    });
    const payload = (await response.json().catch(() => ({}))) as { tokenHash?: string; type?: string; error?: string };
    if (!response.ok || !payload.tokenHash) {
      return payload.error || "A local verification step could not be prepared.";
    }
    setVerify({
      tokenHash: payload.tokenHash,
      type: payload.type === "magiclink" ? "magiclink" : "signup",
      email,
    });
    return "";
  }

  async function onSubmit(values: FormValues) {
    setFormError("");
    setVerify(null);
    const supabase = createClient();
    const email = values.email.trim().toLowerCase();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password: values.password });
    if (error) {
      const message = error.message.toLowerCase();
      if (message.includes("invalid login")) {
        setFormError("Email or password is incorrect.");
        return;
      }
      if (message.includes("email not confirmed") || message.includes("not confirmed")) {
        const localError = await prepareLocalVerify(email, values.password);
        if (!localError) {
          setFormError("This account is not confirmed yet. Use Verify and continue below.");
          return;
        }
        setFormError(`Confirm your email before signing in. ${localError}`);
        return;
      }
      setFormError(error.message);
      return;
    }
    if (!data.session) {
      const localError = await prepareLocalVerify(email, values.password);
      if (!localError) {
        setFormError("This account is not confirmed yet. Use Verify and continue below.");
        return;
      }
      setFormError(`Confirm your email before signing in. ${localError}`);
      return;
    }
    window.location.assign(safeNext(params.get("next")));
  }

  async function verifyNow() {
    if (!verify) return;
    setFormError("");
    setVerifying(true);
    const supabase = createClient();
    const { data, error } = await supabase.auth.verifyOtp({ token_hash: verify.tokenHash, type: verify.type });
    if (error || !data.session) {
      setVerifying(false);
      setFormError("That verification step expired. Sign in again to prepare a new one.");
      return;
    }
    window.location.assign(safeNext(params.get("next")));
  }

  return (
    <AuthShell title="Welcome back." lede="Private notes and education. Not a diagnosis.">
      <form onSubmit={form.handleSubmit(onSubmit)} className="hr-surface grid gap-4 rounded-[1.8rem] p-6 sm:p-8" noValidate aria-busy={form.formState.isSubmitting}>
        <div>
          <h2 className="text-2xl tracking-tight">Sign in</h2>
        </div>
        {!configured && <Status tone="error" title="Supabase is not configured">{linkErrors.config}</Status>}
        {verify && (
          <Status tone="success" title="Ready to verify">
            Confirm {verify.email} in this browser, then continue.
          </Status>
        )}
        {formError && <Status tone="error" title="Sign in failed">{formError}</Status>}
        <TextField id="email" label="Email" type="email" autoComplete="email" error={form.formState.errors.email?.message} registration={form.register("email")} />
        <div className="grid gap-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="password" className="text-sm text-muted">Password</label>
            <Link href="/forgot-password" className="text-sm text-plum">Forgot password</Link>
          </div>
          <div className="relative">
            <input id="password" type={show ? "text" : "password"} autoComplete="current-password" aria-invalid={Boolean(form.formState.errors.password)} aria-describedby={form.formState.errors.password ? "password-error" : undefined} className="h-12 w-full rounded-2xl border border-line bg-ivory px-3 pr-12 text-sm outline-none" {...form.register("password")} />
            <button type="button" className="absolute top-1/2 right-2 grid size-10 -translate-y-1/2 place-items-center text-muted" aria-pressed={show} aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow((value) => !value)}>
              {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          {form.formState.errors.password && <p id="password-error" className="text-sm text-[#6e2e3c]">{form.formState.errors.password.message}</p>}
        </div>
        {verify ? (
          <button type="button" onClick={verifyNow} disabled={verifying} className="inline-flex h-12 w-full items-center justify-center rounded-full bg-plum text-sm font-medium text-primary-foreground disabled:opacity-60">
            {verifying ? "Verifying…" : "Verify and continue"}
          </button>
        ) : (
          <button type="submit" disabled={!configured || form.formState.isSubmitting} className="inline-flex h-12 w-full items-center justify-center rounded-full bg-plum text-sm font-medium text-primary-foreground disabled:opacity-60">
            {form.formState.isSubmitting ? "Signing in…" : "Sign in"}
          </button>
        )}
        <p className="text-sm text-muted">
          New here? <Link href="/register" className="text-plum underline underline-offset-2">Create an account</Link>
        </p>
      </form>
    </AuthShell>
  );
}
