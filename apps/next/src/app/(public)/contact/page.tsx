"use client";

import { useState } from "react";
import Link from "next/link";
import { SimplePage } from "@/components/simple-page";
import { useCopy, useMountedLocale } from "@/components/providers";
import { postSupportRequest } from "@/lib/education";

export default function ContactPage() {
  const t = useCopy();
  const { locale } = useMountedLocale();
  const bn = locale === "bn";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [saved, setSaved] = useState(false);
  const field = "h-11 w-full rounded-2xl border border-line bg-ivory px-3 text-sm outline-none";

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    const result = await postSupportRequest({
      kind: "general_inquiry",
      contactName: name,
      email,
      note,
    });
    setPending(false);
    if (!result.ok) {
      setMessage(result.message);
      return;
    }
    setSaved(true);
    setMessage(
      result.alreadySaved
        ? bn
          ? "এই ঠিকানা থেকে একটি বার্তা আগেই রাখা আছে।"
          : "A message from this address is already saved."
        : bn
          ? "বার্তা রাখা হয়েছে। এটি ইমেইল পাঠায় না; দল পরে দেখতে পারে।"
          : "The message is saved. This does not send email by itself; the team can review it later.",
    );
  }

  return (
    <SimplePage title={t.contact}>
      <p>{t.team}</p>
      <p>{t.footerNote}</p>
      <p>
        {bn
          ? "নিচের ফর্ম একটি বার্তা সংরক্ষণ করে। সাপোর্ট পথের জন্য "
          : "The form below saves a message. For subscription or partnership requests, use "}
        <Link href="/support" className="text-plum underline">
          {bn ? "সাপোর্ট" : "Support"}
        </Link>
        {bn ? " পাতা ব্যবহার করুন।" : "."}
      </p>
      <form onSubmit={submit} className="mt-2 grid gap-3 text-ink">
        <label className="grid gap-1 text-sm">
          <span className="text-muted">{bn ? "নাম" : "Name"}</span>
          <input required minLength={2} maxLength={80} value={name} onChange={(event) => setName(event.target.value)} className={field} />
        </label>
        <label className="grid gap-1 text-sm">
          <span className="text-muted">{bn ? "ইমেইল" : "Email"}</span>
          <input required type="email" maxLength={160} value={email} onChange={(event) => setEmail(event.target.value)} className={field} />
        </label>
        <label className="grid gap-1 text-sm">
          <span className="text-muted">{bn ? "বার্তা" : "Message"}</span>
          <textarea
            required
            minLength={8}
            maxLength={500}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            className="min-h-28 w-full rounded-2xl border border-line bg-ivory px-3 py-2 text-sm outline-none"
          />
        </label>
        <button
          type="submit"
          disabled={pending || saved}
          className="inline-flex h-11 w-full items-center justify-center rounded-full bg-plum px-5 text-sm text-primary-foreground disabled:opacity-60 sm:w-fit"
        >
          {pending ? (bn ? "রাখা হচ্ছে…" : "Saving…") : bn ? "বার্তা রাখুন" : "Save message"}
        </button>
        {message && (
          <p className={`text-sm ${saved ? "text-muted" : "text-[#6e2e3c]"}`} role={saved ? undefined : "alert"}>
            {message}
          </p>
        )}
      </form>
    </SimplePage>
  );
}
