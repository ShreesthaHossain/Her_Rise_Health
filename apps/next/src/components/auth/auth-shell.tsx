"use client";

import Link from "next/link";
import { useState } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";
import { Eye, EyeOff } from "lucide-react";
import { HeroDoodles } from "@/components/brand";
import { MoonSticker } from "@/components/stickers";
import { Mark } from "@/components/ui";

export function AuthShell({
  title,
  lede,
  children,
  doodles = false,
}: {
  title: string;
  lede: string;
  children: React.ReactNode;
  doodles?: boolean;
}) {
  return (
    <main className="page-in mx-auto grid min-h-screen w-full min-w-0 max-w-6xl items-center gap-8 px-4 py-8 sm:px-5 sm:py-10 lg:grid-cols-2 lg:gap-10 lg:px-8 lg:py-16">
      <div className="mx-auto w-full min-w-0 max-w-md lg:mx-0 lg:max-w-none">{children}</div>
      {doodles ? (
        <aside className="relative hidden min-h-[28rem] overflow-hidden rounded-[2rem] border border-line/80 bg-ivory text-ink lg:block">
          <MoonSticker className="pointer-events-none absolute top-8 right-8 size-16 rotate-12" />
          <div className="pointer-events-none absolute inset-x-6 top-[58%] bottom-2">
            <HeroDoodles decorative />
          </div>
          <div className="relative z-10 max-w-sm px-10 pt-14">
            <p className="eyebrow">HerRise Health</p>
            <h1 className="editorial mt-4 max-w-xs text-5xl text-ink">{title}</h1>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted">{lede}</p>
            <Link href="/" className="mt-6 inline-flex text-sm font-medium text-plum underline-offset-4 hover:underline">
              Back to the public site
            </Link>
          </div>
        </aside>
      ) : (
        <aside className="hidden overflow-hidden rounded-[2rem] bg-panel px-8 py-10 text-panel-foreground lg:block lg:px-10 lg:py-14">
          <Mark className="size-12 text-white" />
          <p className="mt-8 text-sm tracking-[0.16em] text-white/70 uppercase">HerRise Health</p>
          <h1 className="mt-3 max-w-sm text-4xl tracking-tight text-white md:text-5xl">{title}</h1>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/80">{lede}</p>
          <Link href="/" className="mt-8 inline-flex text-sm text-white underline-offset-4 hover:underline">
            Back to the public site
          </Link>
        </aside>
      )}
    </main>
  );
}

export function TextField({
  id,
  label,
  type = "text",
  error,
  registration,
  autoComplete,
}: {
  id: string;
  label: string;
  type?: string;
  error?: string;
  registration: UseFormRegisterReturn;
  autoComplete?: string;
}) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-sm text-muted">
        {label}
      </label>
      <div className="relative">
      <input
        id={id}
        type={isPassword && visible ? "text" : type}
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`h-12 w-full rounded-2xl border border-line/80 bg-ivory/80 px-3.5 text-sm outline-none transition focus:border-plum/35 focus:bg-surface ${isPassword ? "pr-12" : ""}`}
        {...registration}
      />
      {isPassword && (
        <button
          type="button"
          className="absolute top-1/2 right-2 grid size-10 -translate-y-1/2 place-items-center text-muted"
          aria-pressed={visible}
          aria-label={visible ? "Hide password" : "View password"}
          onClick={() => setVisible((value) => !value)}
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      )}
      </div>
      {error && (
        <p id={`${id}-error`} className="text-sm text-[#6e2e3c]">
          {error}
        </p>
      )}
    </div>
  );
}
