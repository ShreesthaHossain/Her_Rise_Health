"use client";

import { useEffect, useState, type FormEvent } from "react";
import { accountFetch } from "@/lib/api/account";

type DocumentRow = {
  id: string;
  title: string;
  review_status: string;
  is_active: boolean;
};

export function AdminEducation() {
  const [documents, setDocuments] = useState<DocumentRow[]>([]);
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({
    title: "",
    topic: "menstrual_health",
    publisher: "",
    source_url: "",
    language: "bn",
    content_type: "factsheet",
    version: "1",
    text: "",
  });

  async function load() {
    try {
      const page = await accountFetch<{ items: DocumentRow[] }>("/admin/documents");
      setDocuments(page.items);
    } catch (caught) {
      setMessage(caught instanceof Error ? caught.message : "The document list could not be loaded.");
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  async function createDraft(event: FormEvent) {
    event.preventDefault();
    setMessage("");
    try {
      await accountFetch("/admin/documents", { method: "POST", body: JSON.stringify(form) });
      setForm({ ...form, title: "", publisher: "", source_url: "", text: "" });
      setMessage("Draft saved. It is not published and it is not used for answers.");
      await load();
    } catch (caught) {
      setMessage(caught instanceof Error ? caught.message : "The draft could not be saved.");
    }
  }

  async function act(id: string, action: string, body?: unknown) {
    setMessage("");
    try {
      await accountFetch(`/admin/documents/${id}/${action}`, {
        method: "POST",
        body: body ? JSON.stringify(body) : JSON.stringify({}),
      });
      await load();
    } catch (caught) {
      setMessage(caught instanceof Error ? caught.message : "That action was refused.");
    }
  }

  return (
    <section className="grid gap-6">
      <div>
        <h1 className="font-heading text-3xl">Health content</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Drafts stay unpublished until a medical reviewer approves them and an admin publishes them. An admin cannot approve clinical text. No sample article is filled in here.
        </p>
      </div>
      {message && <p className="text-sm text-muted">{message}</p>}
      <form onSubmit={(event) => void createDraft(event)} className="grid gap-3 rounded-[1.6rem] bg-card p-5 ring-1 ring-white/80">
        <input required minLength={3} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Title" className="h-11 rounded-2xl border border-line px-3 text-sm" />
        <input required minLength={2} value={form.publisher} onChange={(event) => setForm({ ...form, publisher: event.target.value })} placeholder="Publisher" className="h-11 rounded-2xl border border-line px-3 text-sm" />
        <input required type="url" value={form.source_url} onChange={(event) => setForm({ ...form, source_url: event.target.value })} placeholder="https:// source URL" className="h-11 rounded-2xl border border-line px-3 text-sm" />
        <textarea required minLength={40} value={form.text} onChange={(event) => setForm({ ...form, text: event.target.value })} placeholder="Authorized text. Do not paste a copyrighted document you do not have rights to use." className="min-h-28 rounded-2xl border border-line px-3 py-2 text-sm" />
        <button type="submit" className="h-11 rounded-full bg-plum px-4 text-sm text-white">Save draft</button>
      </form>
      <ul className="grid gap-3">
        {documents.map((document) => (
          <li key={document.id} className="rounded-[1.4rem] bg-card p-4 ring-1 ring-white/80">
            <p className="font-medium">{document.title}</p>
            <p className="text-xs text-muted">{document.review_status}{document.is_active ? " · active" : ""}</p>
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              <button type="button" className="rounded-full bg-ivory px-3 py-1" onClick={() => void act(document.id, "submit-review")}>Submit</button>
              <button type="button" className="rounded-full bg-ivory px-3 py-1" onClick={() => void act(document.id, "approve", { review_notes: "Reviewed in the admin screen." })}>Approve</button>
              <button type="button" className="rounded-full bg-ivory px-3 py-1" onClick={() => void act(document.id, "publish")}>Publish</button>
              <button type="button" className="rounded-full bg-ivory px-3 py-1" onClick={() => void act(document.id, "archive")}>Archive</button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
