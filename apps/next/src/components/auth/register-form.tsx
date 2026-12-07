"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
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
    return "Inbox delivery is unavailable on this project. Use Verify and continue below.";
  }
  return message;
}

export function RegisterForm({ configured }: { configured: boolean }) {
  const [formError, setFormError] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [verify, setVerify] = useState<{ tokenHash: string; type: "signup" | "magiclink" } | null>(null);
  const [verifying, setVerifying] = useState(false);
  const form = useForm<FormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { displayName: "", email: "", password: "", confirmPassword: "", acceptedTerms: false },
  });
  const emailNow = useWatch({ control: form.control, name: "email" }).trim().toLowerCase();
  const verifyReady = Boolean(verify) && emailNow === sentTo;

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
      return payload.error || "The verification link could not be prepared. Confirm the API is running on this computer.";
    }
    setSentTo(values.email.trim().toLowerCase());
    setVerify({ tokenHash: payload.tokenHash, type: payload.type === "magiclink" ? "magiclink" : "signup" });
    return "";
  }

  async function onSubmit(values: FormValues) {
    setFormError("");
    setVerify(null);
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
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- full page load on purpose so the server renders with the new state
      window.location.assign("/onboarding");
      return;
    }

    // Local projects cannot rely on Supabase inbox delivery. Always prepare an in-app verify step.
    const localError = await prepareLocalLink(values);
    if (!localError) return;
    if (error) {
      setFormError(`${explainMailError(error.message)} ${localError}`);
      return;
    }
    setFormError(localError);
  }

  async function verifyNow() {
    if (!verify) return;
    setFormError("");
    setVerifying(true);
    const supabase = createClient();
    const { data, error } = await supabase.auth.verifyOtp({ token_hash: verify.tokenHash, type: verify.type });
    if (error || !data.session) {
      setVerifying(false);
      setFormError("That verification link has expired. Create the account again, then press Verify and continue.");
      return;
    }
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- full page load on purpose so the server renders with the new state
    window.location.assign("/onboarding");
  }

  return (
    <AuthShell doodles title="Your health. Your pace." lede="Name and email only. No medical history here.">
      <form onSubmit={form.handleSubmit(onSubmit)} className="hr-surface grid gap-4 rounded-[1.8rem] p-6 sm:p-8" noValidate aria-busy={form.formState.isSubmitting}>
        <div>
          <h2 className="text-2xl tracking-tight">Create account</h2>
          <p className="mt-2 text-sm text-muted">On this computer, confirmation uses Verify and continue. Inbox mail is optional.</p>
        </div>
        {!configured && (
          <Status tone="error" title="Supabase is not configured">
            Registration stays closed until the Supabase URL and publishable key are set.
          </Status>
        )}
        {verifyReady && (
          <Status tone="success" title="Ready to verify">
            Account prepared for {sentTo}. Press Verify and continue in this browser.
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
            I agree to the <Link href="/terms" className="text-plum underline underline-offset-2">terms</Link> and <Link href="/privacy" className="text-plum underline underline-offset-2">privacy notice</Link>. I am 18 or older.
          </span>
        </label>
        {form.formState.errors.acceptedTerms && <p className="text-sm text-[#6e2e3c]">{form.formState.errors.acceptedTerms.message}</p>}
        {verifyReady ? (
          <button type="button" onClick={verifyNow} disabled={verifying} className="hr-cta hr-cta-primary h-12 w-full disabled:opacity-60">
            {verifying ? "Verifying…" : "Verify and continue"}
          </button>
        ) : (
          <button type="submit" disabled={!configured || form.formState.isSubmitting} className="hr-cta hr-cta-primary h-12 w-full disabled:opacity-60">
            {form.formState.isSubmitting ? "Creating account…" : "Create account"}
          </button>
        )}
        <p className="text-sm text-muted">
          Already registered? <Link href="/login" className="text-plum underline underline-offset-2">Sign in</Link>
        </p>
      </form>
    </AuthShell>
  );
}
