"use client";

import Link from "next/link";
import { useState } from "react";
import { accountFetch } from "@/lib/api/account";
import { useMountedLocale } from "@/components/providers";

export function ArticleActions({ articleId, otherSlug }: { articleId: string; otherSlug: string | null }) {
  const { locale } = useMountedLocale();
  const bn = locale === "bn";
  const [message, setMessage] = useState("");

  async function save() {
    try {
      await accountFetch("/bookmarks", { method: "POST", body: JSON.stringify({ article_id: articleId }) });
      setMessage(bn ? "সেভ হয়েছে।" : "Saved.");
    } catch (caught) {
      const text = caught instanceof Error ? caught.message : "";
      setMessage(text === "Sign in required." ? (bn ? "সেভ করতে প্রবেশ করুন।" : "Sign in to save this note.") : text);
    }
  }

  return (
    <div className="mt-6 flex flex-wrap items-center gap-3">
      <button type="button" className="inline-flex h-11 items-center rounded-xl bg-plum px-4 text-sm text-primary-foreground" onClick={() => void save()}>
        {bn ? "সেভ" : "Save"}
      </button>
      {otherSlug && (
        <Link href={`/health-library/${otherSlug}`} className="inline-flex h-11 items-center rounded-xl border border-line px-4 text-sm">
          {otherSlug.startsWith("bn-") ? "বাংলায় পড়ুন" : "Read in English"}
        </Link>
      )}
      {message && <p className="text-sm text-muted">{message}</p>}
    </div>
  );
}
