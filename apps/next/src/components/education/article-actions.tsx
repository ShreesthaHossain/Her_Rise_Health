"use client";

import Link from "next/link";
import { useState } from "react";
import { accountFetch } from "@/lib/api/account";
import { useMountedLocale } from "@/components/providers";

export function ArticleActions({
  articleId,
  otherSlug,
  readingLanguage,
}: {
  articleId: string;
  otherSlug: string | null;
  readingLanguage?: "en" | "bn";
}) {
  const { locale } = useMountedLocale();
  const bn = (readingLanguage ?? locale) === "bn";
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
      <button type="button" className="hr-cta hr-cta-primary h-11 px-4" onClick={() => void save()}>
        {bn ? "সেভ" : "Save"}
      </button>
      {otherSlug ? (
        <Link href={`/health-library/${otherSlug}`} className="hr-cta hr-cta-secondary h-11 px-4">
          {otherSlug.startsWith("bn-") ? "বাংলায় পড়ুন" : "Read in English"}
        </Link>
      ) : null}
      {message && <p className="text-sm text-muted">{message}</p>}
    </div>
  );
}
