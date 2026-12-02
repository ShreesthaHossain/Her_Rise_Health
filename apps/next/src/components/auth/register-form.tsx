"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AuthShell, TextField } from "@/components/auth/auth-shell";
import { Status } from "@/components/ui";
import { registerSchema } from "@/lib/auth/schemas";
import { createClient } from "@/lib/supabase/client";

type FormValues = z.infer<typeof registerSchema>;

function isMailProblem(message: string) {
  const text = message.toLowerCase();
  return text.includes("not authorized") || text.includes("rate limit") || text.includes("confirmation email") || text.includes("error sending");
}

function explainMailError(message: string) {
  if (isMailProblem(message)) {
    return "The email could not be sent. Use Verify and continue on this page. The project's built-in mailer only delivers to a Supabase team address.";
  }
  return message;
}

export function RegisterForm({ configured }: { configured: boolean }) {
  const [formError, setFormError] = useState("");
  const [done, setDone] = useState(false);
  const [sentTo, setSentTo] = useState("");
  const [verify, setVerify] = useState<{ tokenHash: string; type: "signup" | "magiclink" } | null>(null);
  const [verifying, setVerifying] = useState(false);
  const form = useForm<FormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { displayName: "", email: "", password: "", confirmPassword: "", acceptedTerms: false },
  });
  const emailNow = form.watch("email").trim().toLowerCase();
  const sameAddress = done && emailNow === sentTo;
  const verifyReady = Boolean(verify) && emailNow === sentTo;
  const linkPending = sameAddress && !verifyReady;

  async function onSubmit(values: FormValues) {
    setFormError("");
    const supabase = createClient();
    const redirectTo = `${window.location.origin}/auth/callback?next=/onboarding`;
    const { data, error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        emailRedirectTo: redirectTo,
        data: { display_name: values.displayName, terms_version: "2026-11-22" },
      },
    });
    if (data.session) {
      window.location.assign("/onboarding");
      return;
    }
    // The built-in mailer rejects most addresses. Prepare a link on this computer anyway.
    if (error) {
      const localError = await prepareLocalLink(values);
      if (!localError) return;
      setFormError(explainMailError(error.message));
      return;
    }
    const localError = await prepareLocalLink(values);
    if (!localError) return;
    setSentTo(values.email.trim().toLowerCase());
    setDone(true);
  }

  async function prepareLocalLink(values: FormValues) {
    const response = await fetch("/api/auth/verification-link", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: values.email.trim().toLowerCase(),
        password: values.password,
        displayName: values.displayName.trim(),
      }),
    });
    const payload = (await response.json().catch(() => ({}))) as { tokenHash?: string; type?: string; error?: string };
    if (!response.ok || !payload.tokenHash) {
      return payload.error || "The verification link could not be prepared.";
    }
    setSentTo(values.email.trim().toLowerCase());
    setVerify({ tokenHash: payload.tokenHash, type: payload.type === "magiclink" ? "magiclink" : "signup" });
    setDone(true);
    return "";
  }

  async function verifyNow() {
    if (!verify) return;
    setFormError("");
    setVerifying(true);
    const supabase = createClient();
    const { error } = await supabase.auth.verifyOtp({ token_hash: verify.tokenHash, type: verify.type });
    if (error) {
      setVerifying(false);
      setFormError("That verification link has expired. Create the account again.");
      return;
    }
    window.location.assign("/onboarding");
  }

  return (
    <AuthShell doodles title="Your health. Your pace." lede="Create an account with your name and email. You will not be asked for a diagnosis or a medical history here.">
      <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 rounded-3xl border border-line bg-surface p-6 sm:p-8" noValidate aria-busy={form.formState.isSubmitting}>
        <div>
          <p className="eyebrow">Create account</p>
          <h2 className="mt-2 text-3xl tracking-tight">Start with HerRise</h2>
        </div>
        {!configured && (
          <Status tone="error" title="Supabase is not configured">
            Registration stays closed until the Supabase URL and publishable key are set.
          </Status>
        )}
        {verifyReady && (
          <Status tone="success" title="Verify this account">
            The project mailer cannot deliver to {sentTo}. Verify here instead, in this browser.
          </Status>
        )}
        {linkPending && (
          <Status tone="success" title="Check your email">
            We asked Supabase to send a verification link to {sentTo}. Open the newest message in this same browser.
          </Status>
        )}
        {done && !sameAddress && (
          <Status tone="info" title="This is a different address">
            The last link went to {sentTo}. Create the account again to send a link to this address.
          </Status>
        )}
        {formError && <Status tone="error" title="Registration failed">{formError}</Status>}
        <TextField id="display-name" label="Display name" autoComplete="name" error={form.formState.errors.displayName?.message} registration={form.register("displayName")} />
        <TextField id="email" label="Email" type="email" autoComplete="email" error={form.formState.errors.email?.message} registration={form.register("email")} />
        <TextField id="password" label="Password" type="password" autoComplete="new-password" error={form.formState.errors.password?.message} registration={form.register("password")} />
        <p className="text-xs leading-relaxed text-muted">Use at least 8 characters, with a letter and a number.</p>
        <TextField id="confirm-password" label="Confirm password" type="password" autoComplete="new-password" error={form.formState.errors.confirmPassword?.message} registration={form.register("confirmPassword")} />
        <label className="flex items-start gap-3 text-sm leading-relaxed">
          <input type="checkbox" className="mt-1 size-4" {...form.register("acceptedTerms")} />
          <span>
            I agree to the <Link href="/terms" className="text-plum">terms</Link> and <Link href="/privacy" className="text-plum">privacy notice</Link>. I am 18 or older.
          </span>
        </label>
        {form.formState.errors.acceptedTerms && <p className="text-sm text-[#6e2e3c]">{form.formState.errors.acceptedTerms.message}</p>}
        {verifyReady && (
          <button type="button" onClick={verifyNow} disabled={verifying} className="inline-flex h-12 w-full items-center justify-center rounded-full bg-plum text-sm font-medium text-primary-foreground disabled:opacity-60">
            {verifying ? "Verifying…" : "Verify and continue"}
          </button>
        )}
        {!verifyReady && (
          <button type="submit" disabled={!configured || form.formState.isSubmitting || linkPending} className="inline-flex h-12 w-full items-center justify-center rounded-full bg-plum text-sm font-medium text-primary-foreground disabled:opacity-60">
            {form.formState.isSubmitting ? "Creating account…" : "Create account"}
          </button>
        )}
        <p className="text-sm text-muted">
          Already registered? <Link href="/login" className="text-plum">Sign in</Link>
        </p>
      </form>
    </AuthShell>
  );
}
