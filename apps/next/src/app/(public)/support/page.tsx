"use client";

import Link from "next/link";
import { useState } from "react";
import { useMountedLocale } from "@/components/providers";
import { postSupportRequest } from "@/lib/education";

const streams = [
  {
    kind: "subscription_interest",
    needsOrganization: false,
    enTitle: "Optional subscription",
    bnTitle: "ঐচ্ছিক সাবস্ক্রিপশন",
    enBody: [
      "Period logging, symptom notes, daily check-ins, the library, and the verified care list stay free.",
      "This form saves a request to hear if a paid plan is offered later. No price is set, and nothing is charged.",
      "A paid plan would not change a health answer, hide a free note, or move a provider up the list.",
    ],
    bnBody: [
      "মাসিকের হিসাব, লক্ষণের নোট, দৈনিক চেক-ইন, লাইব্রেরি, এবং যাচাই করা সেবার তালিকা বিনামূল্যে থাকবে।",
      "এই ফর্ম শুধু অনুরোধ রাখে, যদি পরে কোনো পেইড প্ল্যান হয়। কোনো দাম নেই, এবং টাকা কাটা হয় না।",
      "পেইড প্ল্যান স্বাস্থ্য উত্তর বদলাবে না, বিনামূল্যের নোট লুকোবে না, এবং কোনো সেবাকে তালিকার উপরে তুলবে না।",
    ],
  },
  {
    kind: "partnership_inquiry",
    needsOrganization: true,
    enTitle: "Verified healthcare partnerships",
    bnTitle: "যাচাই করা স্বাস্থ্যসেবা অংশীদারিত্ব",
    enBody: [
      "A signed partnership would be labeled on that service's card. This form does not sign one, and it does not change the care list.",
      "A partnership cannot buy a higher place, a hidden rating, or a claim that HerRise prefers that service.",
      "No partner is named, because none has been signed.",
    ],
    bnBody: [
      "চুক্তি হলে সেই সেবার কার্ডে তা লেখা হবে। এই ফর্ম চুক্তি করে না, এবং সেবার তালিকা বদলায় না।",
      "অংশীদারিত্ব দিয়ে তালিকায় উঁচু জায়গা, লুকানো রেটিং, বা HerRise এই সেবা পছন্দ করে এমন দাবি কেনা যাবে না।",
      "কোনো অংশীদারের নাম নেই, কারণ এখনো কেউ চুক্তিবদ্ধ নয়।",
    ],
  },
  {
    kind: "organization_program",
    needsOrganization: true,
    enTitle: "Programs for organizations",
    bnTitle: "প্রতিষ্ঠানের জন্য কার্যক্রম",
    enBody: [
      "Universities, NGOs, and other organizations can ask to use the published notes for wellness education.",
      "A program would teach from those notes. It would not diagnose, name a medicine, or open a member's private health log.",
      "Saving a request does not list the organization as a client.",
    ],
    bnBody: [
      "বিশ্ববিদ্যালয়, এনজিও, এবং অন্য প্রতিষ্ঠান প্রকাশিত নোট দিয়ে সুস্থতা শিক্ষার অনুরোধ রাখতে পারে।",
      "কার্যক্রম সেই নোট থেকে শেখাবে। এটি রোগ নির্ণয় করবে না, ওষুধের নাম বলবে না, এবং কারও ব্যক্তিগত স্বাস্থ্য লগ খুলবে না।",
      "অনুরোধ রাখলেই প্রতিষ্ঠানকে ক্লায়েন্ট বলা হয় না।",
    ],
  },
] as const;

function SupportForm({
  kind,
  needsOrganization,
  bn,
}: {
  kind: (typeof streams)[number]["kind"];
  needsOrganization: boolean;
  bn: boolean;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [organization, setOrganization] = useState("");
  const [note, setNote] = useState("");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [saved, setSaved] = useState(false);
  const field = "h-11 w-full rounded-2xl border border-line bg-ivory px-3 text-sm outline-none";

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    const result = await postSupportRequest({ kind, contactName: name, email, organization, note });
    setPending(false);
    if (!result.ok) {
      setMessage(result.message);
      return;
    }
    setSaved(true);
    setMessage(result.alreadySaved
      ? (bn ? "এই ঠিকানার অনুরোধ আগেই রাখা আছে।" : "A request from this address is already saved.")
      : (bn ? "অনুরোধ রাখা হয়েছে। কোনো টাকা কাটা হয়নি।" : "The request is saved. Nothing was charged."));
  }

  return (
    <form onSubmit={submit} className="mt-5 grid gap-3 border-t border-line pt-5">
      <label className="grid gap-1 text-sm">
        <span className="text-muted">{bn ? "নাম" : "Name"}</span>
        <input required minLength={2} maxLength={80} value={name} onChange={(event) => setName(event.target.value)} className={field} />
      </label>
      <label className="grid gap-1 text-sm">
        <span className="text-muted">{bn ? "ইমেইল" : "Email"}</span>
        <input required type="email" maxLength={160} value={email} onChange={(event) => setEmail(event.target.value)} className={field} />
      </label>
      {needsOrganization && (
        <label className="grid gap-1 text-sm">
          <span className="text-muted">{bn ? "প্রতিষ্ঠান" : "Organization"}</span>
          <input required minLength={2} maxLength={160} value={organization} onChange={(event) => setOrganization(event.target.value)} className={field} />
        </label>
      )}
      <label className="grid gap-1 text-sm">
        <span className="text-muted">{bn ? "নোট, ঐচ্ছিক" : "Note, optional"}</span>
        <textarea maxLength={500} value={note} onChange={(event) => setNote(event.target.value)} className="min-h-24 w-full rounded-2xl border border-line bg-ivory px-3 py-2 text-sm outline-none" />
      </label>
      <button type="submit" disabled={pending || saved} className="inline-flex h-11 w-full items-center justify-center rounded-full bg-plum px-5 text-sm text-primary-foreground disabled:opacity-60 sm:w-fit">
        {pending ? (bn ? "রাখা হচ্ছে…" : "Saving…") : (bn ? "অনুরোধ রাখুন" : "Save this request")}
      </button>
      {message && <p className="text-sm text-muted">{message}</p>}
    </form>
  );
}

export default function SupportPage() {
  const { locale } = useMountedLocale();
  const bn = locale === "bn";
  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-5 sm:py-16 md:px-8 md:py-24">
      <p className="text-sm text-plum">{bn ? "HerRise" : "HerRise"}</p>
      <h1 className="mt-3 text-[clamp(1.9rem,7vw,3rem)] tracking-tight">{bn ? "HerRise কীভাবে চলতে পারে" : "How HerRise can be supported"}</h1>
      <p className="mt-6 text-base leading-relaxed text-muted">
        {bn
          ? "হিসাব, লাইব্রেরি, এবং সেবার তালিকা বিনামূল্যে থাকে। নিচের তিনটি ফর্ম শুধু অনুরোধ রাখে। কোনো দাম নেই, টাকা কাটা হয় না, এবং কোনো অংশীদার বা ক্লায়েন্ট বানানো হয় না।"
          : "Tracking, the library, and the care list stay free. These three forms only save a request. No price is charged, and no partner or client is created."}
      </p>
      <ol className="mt-10 grid gap-4">
        {streams.map((item, index) => (
          <li key={item.enTitle} className="rounded-[1.5rem] border border-line bg-surface p-4 sm:p-6">
            <p className="text-sm text-plum">0{index + 1}</p>
            <h2 className="mt-2 text-2xl tracking-tight">{bn ? item.bnTitle : item.enTitle}</h2>
            <div className="mt-3 grid gap-3 text-sm leading-relaxed text-muted">
              {(bn ? item.bnBody : item.enBody).map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <SupportForm kind={item.kind} needsOrganization={item.needsOrganization} bn={bn} />
          </li>
        ))}
      </ol>
      <p className="mt-8 text-sm leading-relaxed text-muted">
        {bn ? "দলের নাম যোগাযোগ পাতায় আছে।" : "The team is named on the contact page."}{" "}
        <Link href="/contact" className="text-plum underline">
          {bn ? "যোগাযোগ" : "Contact"}
        </Link>
        {" · "}
        <Link href="/doctors" className="text-plum underline">
          {bn ? "সেবার তালিকা" : "Care list"}
        </Link>
      </p>
    </article>
  );
}
