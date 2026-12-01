"use client";

import Link from "next/link";
import { useMountedLocale } from "@/components/providers";

const streams = [
  {
    enTitle: "Optional subscription",
    bnTitle: "ঐচ্ছিক সাবস্ক্রিপশন",
    enBody: [
      "Period logging, symptom notes, daily check-ins, the library, and the verified care list stay free.",
      "A later paid plan could add advanced tracking, analytics, and personalization. That plan is not for sale in this version, and no price is set.",
      "Paying would not change a health answer, hide a free note, or move a provider up the list.",
    ],
    bnBody: [
      "মাসিকের হিসাব, লক্ষণের নোট, দৈনিক চেক-ইন, লাইব্রেরি, এবং যাচাই করা সেবার তালিকা বিনামূল্যে থাকবে।",
      "পরে একটি পেইড প্ল্যানে আরও হিসাব, বিশ্লেষণ, এবং ব্যক্তিগত সাজানো যোগ হতে পারে। এই সংস্করণে সেটি বিক্রি হচ্ছে না, এবং কোনো দাম ঠিক হয়নি।",
      "টাকা দিলে স্বাস্থ্য উত্তর বদলাবে না, বিনামূল্যের নোট লুকোবে না, এবং কোনো সেবাকে তালিকার উপরে তুলবে না।",
    ],
  },
  {
    enTitle: "Verified healthcare partnerships",
    bnTitle: "যাচাই করা স্বাস্থ্যসেবা অংশীদারিত্ব",
    enBody: [
      "A future partnership with a healthcare service would be labeled on the card. It is not a way to buy a favorable medical recommendation.",
      "A partnership would not buy a higher place, a hidden rating, or a claim that HerRise prefers that service.",
      "The directory today lists verified public services only. No partner is named here, because none has been signed.",
    ],
    bnBody: [
      "ভবিষ্যতে কোনো স্বাস্থ্যসেবার সঙ্গে অংশীদারিত্ব হলে কার্ডে তা লেখা থাকবে। অনুকূল চিকিৎসা পরামর্শ কেনা যাবে না।",
      "অংশীদারিত্ব দিয়ে তালিকায় উঁচু জায়গা, লুকানো রেটিং, বা HerRise এই সেবা পছন্দ করে এমন দাবি কেনা যাবে না।",
      "এখন তালিকায় শুধু যাচাই করা সরকারি সেবা আছে। কোনো অংশীদারের নাম নেই, কারণ এখনো কেউ চুক্তিবদ্ধ নয়।",
    ],
  },
  {
    enTitle: "Programs for organizations",
    bnTitle: "প্রতিষ্ঠানের জন্য কার্যক্রম",
    enBody: [
      "Universities, NGOs, and other organizations could use the published notes for wellness education and awareness sessions.",
      "A program would teach from those notes. It would not diagnose, name a medicine, or open a member's private health log.",
      "No organization is listed as a client. A request form is not connected on this page.",
    ],
    bnBody: [
      "বিশ্ববিদ্যালয়, এনজিও, এবং অন্য প্রতিষ্ঠান প্রকাশিত নোট দিয়ে সুস্থতা শিক্ষা ও সচেতনতা সেশন করতে পারে।",
      "কার্যক্রম সেই নোট থেকে শেখাবে। এটি রোগ নির্ণয় করবে না, ওষুধের নাম বলবে না, এবং কারও ব্যক্তিগত স্বাস্থ্য লগ খুলবে না।",
      "কোনো প্রতিষ্ঠানকে ক্লায়েন্ট বলা হয়নি। এই পাতায় অনুরোধ পাঠানোর ফর্ম যুক্ত নেই।",
    ],
  },
] as const;

export default function SupportPage() {
  const { locale } = useMountedLocale();
  const bn = locale === "bn";
  return (
    <article className="mx-auto max-w-3xl px-5 py-16 md:px-8 md:py-24">
      <p className="text-sm text-plum">{bn ? "HerRise" : "HerRise"}</p>
      <h1 className="mt-3 text-4xl tracking-tight md:text-5xl">{bn ? "HerRise কীভাবে চলতে পারে" : "How HerRise can be supported"}</h1>
      <p className="mt-6 text-base leading-relaxed text-muted">
        {bn
          ? "হিসাব, লাইব্রেরি, এবং সেবার তালিকা বিনামূল্যে থাকে। নিচে তিনটি ভবিষ্যৎ আয়ের পথ। কোনো দাম, গ্রাহক সংখ্যা, বা অংশীদারের নাম বানানো হয়নি।"
          : "Tracking, the library, and the care list stay free. These are three future ways the project can earn. No price, subscriber count, or partner name is invented."}
      </p>
      <ol className="mt-10 grid gap-4">
        {streams.map((item, index) => (
          <li key={item.enTitle} className="rounded-[1.5rem] border border-line bg-surface p-6">
            <p className="text-sm text-plum">0{index + 1}</p>
            <h2 className="mt-2 text-2xl tracking-tight">{bn ? item.bnTitle : item.enTitle}</h2>
            <div className="mt-3 grid gap-3 text-sm leading-relaxed text-muted">
              {(bn ? item.bnBody : item.enBody).map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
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
