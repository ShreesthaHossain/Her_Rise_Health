"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Copy, Plus, Send, Sparkles, Trash2 } from "lucide-react";
import { useMountedLocale } from "@/components/providers";
import { BrandLogo } from "@/components/ui";
import { accountFetch } from "@/lib/api/account";
import type { ChatMessage, ChatReply, ConversationItem } from "@/lib/education";

const prompts = {
  en: [
    "What is PCOS?",
    "How can I track my menstrual cycle?",
    "What are common signs of anemia?",
    "When should I seek professional care?",
    "How can I manage everyday stress?",
  ],
  bn: [
    "পিসিওএস কী?",
    "মাসিক চক্র কীভাবে নোট রাখব?",
    "রক্তশূন্যতার সাধারণ লক্ষণ কী?",
    "কখন স্বাস্থ্যকর্মীর কাছে যাব?",
    "দৈনন্দিন চাপ কীভাবে সামলাব?",
  ],
};

function RichText({ text }: { text: string }) {
  return (
    <div className="grid gap-2 text-sm leading-relaxed">
      {text.split("\n").map((line, index) => (
        <p key={`${index}-${line.slice(0, 12)}`}>{line || "\u00a0"}</p>
      ))}
    </div>
  );
}

export function HealthAssistant() {
  const { locale, setLocale } = useMountedLocale();
  const copy = locale === "bn"
    ? {
        title: "HerRise এআই স্বাস্থ্য সহকারী",
        lede: "সহজ ভাষায় বিশ্বস্ত স্বাস্থ্য তথ্য।",
        brand: "HerRise Health",
        tagline: "আপনার স্বাস্থ্য, আমাদের অগ্রাধিকার",
        badge: "এআই সহকারী",
        chats: "আলাপ",
        emptyChats: "এখনো কোনো আলাপ নেই।",
        newChat: "নতুন আলাপ",
        history: "আগের আলাপ",
        privacy: "গোপনীয়তা",
        disclaimer: "দাবিত্যাগ",
        consent: "এই আলাপ আমার অ্যাকাউন্টে সেভ হতে পারে।",
        consentNeeded: "প্রশ্ন পাঠাতে নিচের সেভ সম্মতি দিন।",
        allowSend: "সম্মতি দিয়ে পাঠান",
        placeholder: "একটি স্বাস্থ্য প্রশ্ন লিখুন…",
        send: "পাঠান",
        copy: "উত্তর কপি করুন",
        copied: "কপি হয়েছে",
        retry: "আবার চেষ্টা করুন",
        loading: "উত্তর আসছে…",
        rename: "নাম বদলান",
        remove: "মুছুন",
        sources: "উৎস",
        excerpt: "এটি সেভ করা উৎসের অংশ। ভাষা মডেল এটি নতুন করে লেখেনি।",
        modelOff: "ভাষা মডেল এখন সেট করা নেই।",
        safety: "এই নিরাপত্তা নিয়ম এখনো চিকিৎসক রিভিউ করেননি।",
        unavailable: "উত্তর আসেনি। আবার চেষ্টা করুন।",
      }
    : {
        title: "HerRise AI Health Assistant",
        lede: "Trusted health information, explained simply.",
        brand: "HerRise Health",
        tagline: "Your Health, Our Priority",
        badge: "AI Assistant",
        chats: "Chats",
        emptyChats: "No chats yet.",
        newChat: "New chat",
        history: "Chat history",
        privacy: "Privacy",
        disclaimer: "Disclaimer",
        consent: "This conversation may be saved on my account.",
        consentNeeded: "Turn on save consent below before asking.",
        allowSend: "Allow & send",
        placeholder: "Ask a health question…",
        send: "Send",
        copy: "Copy reply",
        copied: "Copied",
        retry: "Try again",
        loading: "Preparing a reply…",
        rename: "Rename",
        remove: "Delete",
        sources: "Sources",
        excerpt: "This is a stored excerpt. A language model did not rewrite it.",
        modelOff: "A language model is not configured.",
        safety: "These safety rules have not been reviewed by a clinician.",
        unavailable: "The reply did not arrive. Try again.",
      };
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [historyOpen, setHistoryOpen] = useState(false);
  const [lastQuestion, setLastQuestion] = useState("");

  useEffect(() => {
    let active = true;
    accountFetch<{ consent_type: string; consent_status: string }[]>("/consents")
      .then((rows) => {
        const granted = [...rows].reverse().find((item) => item.consent_type === "ai_education");
        if (active) setConsent(granted?.consent_status === "granted");
      })
      .catch(() => {
        if (active) setConsent(false);
      });
    accountFetch<{ items: ConversationItem[] }>("/ai/conversations")
      .then((page) => {
        if (active) setConversations(page.items);
      })
      .catch(() => {
        if (active) setConversations([]);
      });
    return () => {
      active = false;
    };
  }, []);

  async function openConversation(id: string) {
    setActiveId(id);
    setHistoryOpen(false);
    setError("");
    const detail = await accountFetch<{ messages: ChatMessage[] }>(`/ai/conversations/${id}`);
    setMessages(detail.messages);
  }

  async function ensureConsent() {
    await accountFetch("/consents", {
      method: "POST",
      body: JSON.stringify({ consent_type: "ai_education", policy_version: "2026-11-25", consent_status: "granted" }),
    });
    setConsent(true);
  }

  async function onConsentChange(checked: boolean) {
    setConsent(checked);
    setError("");
    if (!checked) return;
    try {
      await ensureConsent();
    } catch {
      setNotice(locale === "bn" ? "সম্মতি সেভ হয়নি। পরে আবার চেষ্টা করুন।" : "Consent was not saved. Try again in a moment.");
    }
  }

  async function send(text: string, options?: { grantConsent?: boolean }) {
    const message = text.trim();
    if (!message || loading) return;
    if (!consent && !options?.grantConsent) {
      setLastQuestion(message);
      setError(copy.consentNeeded);
      return;
    }
    setLoading(true);
    setError("");
    setNotice("");
    setLastQuestion(message);
    setDraft("");
    setMessages((current) => [...current, { id: `local-${current.length}`, role: "user", content: message, safety_status: null, citations: [] }]);
    try {
      try {
        await ensureConsent();
      } catch {
        setNotice(locale === "bn" ? "সম্মতি সেভ হয়নি। উত্তর তারপরও আসতে পারে।" : "Consent was not saved. A reply can still arrive.");
      }
      const reply = await accountFetch<ChatReply>("/ai/chat", {
        method: "POST",
        body: JSON.stringify({ message, language: locale, conversation_id: activeId }),
      });
      if (reply.conversation_id) setActiveId(reply.conversation_id);
      setMessages((current) => [
        ...current,
        {
          id: reply.message_id ?? `reply-${current.length}`,
          role: "assistant",
          content: reply.response,
          safety_status: reply.response_type,
          citations: reply.citations,
        },
      ]);
      if (reply.saved === false) setNotice(reply.disclaimer);
      else if (reply.response_type === "retrieved_excerpt") setNotice(`${copy.excerpt} ${copy.safety}`);
      else if (!reply.llm_configured && reply.response_type !== "crisis" && reply.response_type !== "urgent") setNotice(copy.modelOff);
      if (reply.conversation_id) {
        const page = await accountFetch<{ items: ConversationItem[] }>("/ai/conversations");
        setConversations(page.items);
      }
    } catch (caught) {
      const text = caught instanceof Error ? caught.message : copy.unavailable;
      setMessages((current) => [
        ...current,
        { id: `error-${current.length}`, role: "assistant", content: text, safety_status: "error", citations: [] },
      ]);
      setError(text);
    } finally {
      setLoading(false);
    }
  }

  async function renameActive() {
    if (!activeId) return;
    const title = window.prompt(copy.rename);
    if (!title?.trim()) return;
    const updated = await accountFetch<{ id: string; title: string }>(`/ai/conversations/${activeId}`, {
      method: "PATCH",
      body: JSON.stringify({ title: title.trim() }),
    });
    setConversations((current) => current.map((item) => (item.id === updated.id ? { ...item, title: updated.title } : item)));
  }

  async function deleteActive() {
    if (!activeId) return;
    await accountFetch(`/ai/conversations/${activeId}`, { method: "DELETE" });
    setConversations((current) => current.filter((item) => item.id !== activeId));
    setActiveId(null);
    setMessages([]);
  }

  async function copyLast() {
    const last = [...messages].reverse().find((item) => item.role === "assistant");
    if (!last) return;
    await navigator.clipboard.writeText(last.content);
    setNotice(copy.copied);
  }

  const sidebar = (
    <aside className={`${historyOpen ? "block" : "hidden"} w-full shrink-0 md:block md:w-56`}>
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-medium">{copy.chats}</p>
        <button
          type="button"
          className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs text-plum"
          onClick={() => {
            setActiveId(null);
            setMessages([]);
            setHistoryOpen(false);
          }}
        >
          <Plus className="size-3.5" />
          {copy.newChat}
        </button>
      </div>
      {conversations.length === 0 ? (
        <p className="text-sm text-muted">{copy.emptyChats}</p>
      ) : (
        <ul className="grid gap-1">
          {conversations.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => void openConversation(item.id)}
                className={`w-full rounded-2xl px-3 py-2 text-left text-sm ${item.id === activeId ? "bg-ivory text-ink" : "text-muted hover:bg-ivory"}`}
              >
                {item.title}
              </button>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );

  return (
    <section className="hr-surface rounded-[1.8rem] p-4 md:p-6">
      <header className="flex flex-wrap items-center gap-3 border-b border-line pb-4">
        <BrandLogo size="md" />
        <div className="min-w-0 flex-1">
          <h1 className="sr-only">{copy.brand}</h1>
          <p className="text-sm text-muted">{copy.tagline}</p>
        </div>
        <span className="rounded-full bg-ivory px-3 py-1 text-xs text-ink">{copy.badge}</span>
      </header>
      <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
        <p className="text-muted">{copy.lede}</p>
        <button type="button" className="rounded-full px-3 py-1 text-plum" onClick={() => setLocale(locale === "bn" ? "en" : "bn")}>
          {locale === "bn" ? "English" : "বাংলা"}
        </button>
        <button type="button" className="rounded-full px-3 py-1 md:hidden" onClick={() => setHistoryOpen((open) => !open)}>
          {copy.history}
        </button>
        <Link href="/dashboard/privacy" className="text-plum">{copy.privacy}</Link>
        <Link href="/disclaimer" className="text-plum">{copy.disclaimer}</Link>
      </div>
      <div className="mt-4 grid min-w-0 gap-4 lg:grid-cols-[minmax(0,14rem)_minmax(0,1fr)]">
        {sidebar}
        <div className="rounded-[1.6rem] bg-secondary p-4">
          <div className="grid min-h-72 gap-3">
            {messages.length === 0 && (
              <div className="grid gap-2">
                <p className="text-sm text-muted">{copy.title}</p>
                <div className="flex flex-wrap gap-2">
                  {prompts[locale].map((prompt) => (
                    <button key={prompt} type="button" className="rounded-full bg-white/80 px-3 py-2 text-left text-sm text-ink ring-1 ring-white" onClick={() => void send(prompt)}>
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {messages.map((message) =>
              message.role === "user" ? (
                <div key={message.id} className="ml-auto max-w-[min(85%,28rem)] rounded-2xl rounded-br-md bg-[#e7b4d8] px-4 py-2 text-sm break-words text-ink">
                  {message.content}
                </div>
              ) : (
                <article key={message.id} className="min-w-0 rounded-3xl bg-white/90 p-4 break-words text-ink ring-1 ring-white">
                  <p className="flex items-center gap-2 text-sm font-medium">
                    <Sparkles className="size-4 text-plum" aria-hidden />
                    HerRise Assistant
                  </p>
                  <div className="mt-3">
                    <RichText text={message.content} />
                  </div>
                  {message.citations.length > 0 && (
                    <ul className="mt-3 flex flex-wrap gap-2">
                      {message.citations.map((citation) => (
                        <li key={`${citation.document_id}-${citation.reference}`}>
                          {citation.source_url ? (
                            <a className="rounded-full bg-ivory px-3 py-1 text-xs text-plum" href={citation.source_url}>
                              {citation.title}
                            </a>
                          ) : (
                            <span className="rounded-full bg-ivory px-3 py-1 text-xs">{citation.title}</span>
                          )}
                          {citation.document_id && /^(en|bn)-[a-z0-9-]+$/.test(citation.document_id) && (
                            <Link href={`/health-library/${citation.document_id}`} className="ml-2 text-xs text-plum underline">
                              {locale === "bn" ? "নোট পড়ুন" : "Read the note"}
                            </Link>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                  <p className="mt-3 text-xs text-muted">
                    {message.safety_status === "retrieved_excerpt" ? `${copy.excerpt} ${copy.safety}` : copy.safety}
                  </p>
                </article>
              ),
            )}
            {loading && <p className="text-sm text-muted motion-safe:animate-pulse">{copy.loading}</p>}
            {error && (
              <div role="alert" className="rounded-2xl border border-[#e4c5d3] bg-[#fff5f9] px-3 py-2.5 text-sm text-[#6e2e3c]">
                <p>{error}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {!consent && lastQuestion ? (
                    <button type="button" className="hr-cta hr-cta-primary h-9 px-4 text-xs" onClick={() => void send(lastQuestion, { grantConsent: true })}>
                      {copy.allowSend}
                    </button>
                  ) : null}
                  <button type="button" className="hr-cta hr-cta-secondary h-9 px-4 text-xs" onClick={() => void send(lastQuestion || draft, consent ? undefined : { grantConsent: true })}>
                    {copy.retry}
                  </button>
                </div>
              </div>
            )}
            {notice && <p className="text-xs text-muted">{notice}</p>}
          </div>
          <div className="sticky bottom-24 z-20 mt-4 rounded-[1.6rem] bg-card/95 p-2 lg:static">
          {!consent ? (
            <label className="mb-2 flex cursor-pointer items-start gap-2 rounded-2xl border border-[#e4c5d3] bg-[#fff5f9] px-3 py-2.5 text-xs text-ink">
              <input
                type="checkbox"
                className="mt-0.5"
                checked={consent}
                onChange={(event) => void onConsentChange(event.target.checked)}
              />
              <span>{copy.consent}</span>
            </label>
          ) : null}
          <form
            className="flex items-end gap-2 rounded-full bg-white px-3 py-2 ring-1 ring-white"
            onSubmit={(event) => {
              event.preventDefault();
              void send(draft);
            }}
          >
            <label className="sr-only" htmlFor="assistant-message">{copy.placeholder}</label>
            <textarea
              id="assistant-message"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  void send(draft);
                }
              }}
              rows={1}
              placeholder={copy.placeholder}
              className="max-h-28 min-h-10 min-w-0 flex-1 resize-none bg-transparent px-2 py-2 text-sm outline-none"
            />
            <button type="submit" aria-label={copy.send} disabled={loading} className="grid size-10 place-items-center rounded-full bg-plum text-white disabled:opacity-60">
              <Send className="size-4" />
            </button>
          </form>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-muted">
            {consent ? (
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={consent} onChange={(event) => void onConsentChange(event.target.checked)} />
                {copy.consent}
              </label>
            ) : null}
            <button type="button" className="inline-flex items-center gap-1" onClick={() => void copyLast()}>
              <Copy className="size-3.5" />
              {copy.copy}
            </button>
            <button type="button" className="inline-flex items-center gap-1" onClick={() => void renameActive()}>
              {copy.rename}
            </button>
            <button type="button" className="inline-flex items-center gap-1" onClick={() => void deleteActive()}>
              <Trash2 className="size-3.5" />
              {copy.remove}
            </button>
          </div>
          </div>
        </div>
      </div>
    </section>
  );
}
