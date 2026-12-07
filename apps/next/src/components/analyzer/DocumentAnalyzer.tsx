"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { useMountedLocale } from "@/components/providers";
import { accountFetch } from "@/lib/api/account";

type Kind = "lab_report" | "prescription";
type Flag = "high" | "low" | "normal" | "unknown";

type LabResult = {
  name: string;
  value: number | null;
  unit: string | null;
  ref_low: number | null;
  ref_high: number | null;
  flag: Flag;
  note: string | null;
};

type Medicine = {
  name: string;
  dose: string | null;
  schedule: string | null;
  duration: string | null;
  unclear: boolean;
};

type AnalyzeOut = {
  kind: Kind;
  language: "bn" | "en";
  labs: LabResult[];
  medicines: Medicine[];
  summary: string;
  disclaimer: string;
};

const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPT = "image/jpeg,image/png,image/webp,application/pdf";

const text = {
  bn: {
    title: "রিপোর্ট ও প্রেসক্রিপশন পড়ুন",
    lede: "ছবি বা PDF দিন। যা ছাপা আছে তা সহজ ভাষায় দেখাব। এটি রোগ নির্ণয় নয়।",
    tabs: { lab_report: "টেস্ট রিপোর্ট", prescription: "প্রেসক্রিপশন" },
    file: "ফাইল বাছুন (JPG, PNG, WebP বা PDF, সর্বোচ্চ ৫ MB)",
    consent: "আমি সম্মতি দিচ্ছি যে এই ফাইলটি পড়ার জন্য এআই-তে পাঠানো হবে। ফাইল সেভ করা হয় না।",
    analyze: "বিশ্লেষণ করুন",
    loading: "পড়া হচ্ছে…",
    test: "টেস্ট",
    value: "ফলাফল",
    range: "স্বাভাবিক সীমা",
    status: "অবস্থা",
    flags: { high: "বেশি", low: "কম", normal: "স্বাভাবিক", unknown: "সীমা নেই" },
    medicine: "ওষুধ",
    dose: "ডোজ",
    schedule: "সময়সূচি",
    duration: "মেয়াদ",
    unclear: "অস্পষ্ট",
    unclearHint: "হাতের লেখা স্পষ্ট নয়। ফার্মেসি বা চিকিৎসকের কাছে মিলিয়ে নিন।",
    empty: "কিছু পড়া যায়নি।",
    summary: "সারাংশ",
    doctor: "চিকিৎসক দেখান",
    disclaimer: "শুধু শিক্ষামূলক সহায়তা। HerRise রোগ নির্ণয়, ওষুধ, বা চিকিৎসকের বদলি নয়।",
    errors: {
      noFile: "একটি ফাইল বাছুন।",
      type: "শুধু JPG, PNG, WebP বা PDF ফাইল দিন।",
      size: "ফাইলটি ৫ MB-এর বেশি। ছোট ছবি দিন।",
      consent: "পাঠানোর আগে সম্মতির ঘরে টিক দিন।",
      403: "এই ফিচার ব্যবহারের জন্য এআই সম্মতি দরকার। সম্মতির ঘরে টিক দিয়ে আবার চেষ্টা করুন।",
      413: "ফাইলটি ৫ MB-এর বেশি। ছোট ছবি দিন।",
      429: "অনেকবার চেষ্টা হয়েছে। একটু অপেক্ষা করে আবার চেষ্টা করুন।",
      503: "এআই সেবা এখন পাওয়া যাচ্ছে না। পরে আবার চেষ্টা করুন।",
      502: "ফাইলটি ঠিকভাবে পড়া যায়নি। আরও পরিষ্কার ছবি দিন।",
    },
  },
  en: {
    title: "Report & Prescription Reader",
    lede: "Upload a photo or PDF. We show what is printed in plain words. This is not a diagnosis.",
    tabs: { lab_report: "Test Report", prescription: "Prescription" },
    file: "Choose a file (JPG, PNG, WebP or PDF, up to 5 MB)",
    consent: "I agree to send this file to the AI to be read. The file is not saved.",
    analyze: "Analyze",
    loading: "Reading…",
    test: "Test",
    value: "Result",
    range: "Reference range",
    status: "Status",
    flags: { high: "High", low: "Low", normal: "Normal", unknown: "No range" },
    medicine: "Medicine",
    dose: "Dose",
    schedule: "Schedule",
    duration: "Duration",
    unclear: "Unclear",
    unclearHint: "Handwriting is unclear. Check with your pharmacist or doctor.",
    empty: "Nothing could be read.",
    summary: "Summary",
    doctor: "See a doctor",
    disclaimer: "Educational support only. HerRise does not diagnose, prescribe, or replace a clinician.",
    errors: {
      noFile: "Choose a file.",
      type: "Only JPG, PNG, WebP or PDF files.",
      size: "The file is over 5 MB. Use a smaller photo.",
      consent: "Tick the consent box before sending.",
      403: "This feature needs AI consent. Tick the consent box and try again.",
      413: "The file is over 5 MB. Use a smaller photo.",
      429: "Too many tries. Wait a little, then try again.",
      503: "The AI service is not available right now. Try again later.",
      502: "The file could not be read clearly. Try a clearer photo.",
    },
  },
};

const badge: Record<Flag, string> = {
  high: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200",
  low: "bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200",
  normal: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
  unknown: "bg-secondary text-muted",
};

function range(lab: LabResult) {
  if (lab.ref_low === null && lab.ref_high === null) return "—";
  return `${lab.ref_low ?? "…"} – ${lab.ref_high ?? "…"}`;
}

export function DocumentAnalyzer() {
  const { locale } = useMountedLocale();
  const copy = text[locale];
  const ids = useId();
  const [kind, setKind] = useState<Kind>("lab_report");
  const [file, setFile] = useState<File | null>(null);
  const [consent, setConsent] = useState(false);
  const [granted, setGranted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<AnalyzeOut | null>(null);

  useEffect(() => {
    let active = true;
    accountFetch<{ consent_type: string; consent_status: string }[]>("/consents")
      .then((rows) => {
        const latest = [...rows].reverse().find((row) => row.consent_type === "ai_education");
        if (active && latest?.consent_status === "granted") {
          setGranted(true);
          setConsent(true);
        }
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  function chooseTab(next: Kind) {
    setKind(next);
    setResult(null);
    setError("");
  }

  function onTabKey(event: React.KeyboardEvent<HTMLButtonElement>) {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    const next = kind === "lab_report" ? "prescription" : "lab_report";
    chooseTab(next);
    document.getElementById(`${ids}-tab-${next}`)?.focus();
  }

  function pick(event: React.ChangeEvent<HTMLInputElement>) {
    const chosen = event.target.files?.[0] ?? null;
    setResult(null);
    setError("");
    if (chosen && !ACCEPT.split(",").includes(chosen.type)) {
      setError(copy.errors.type);
      setFile(null);
      event.target.value = "";
      return;
    }
    if (chosen && chosen.size > MAX_BYTES) {
      setError(copy.errors.size);
      setFile(null);
      event.target.value = "";
      return;
    }
    setFile(chosen);
  }

  async function analyze(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file) return setError(copy.errors.noFile);
    if (!consent) return setError(copy.errors.consent);
    setLoading(true);
    setError("");
    setResult(null);
    try {
      if (!granted) {
        await accountFetch("/consents", {
          method: "POST",
          body: JSON.stringify({ consent_type: "ai_education", policy_version: "2026-11-25", consent_status: "granted" }),
        });
        setGranted(true);
      }
      const body = new FormData();
      body.append("kind", kind);
      body.append("language", locale);
      body.append("file", file);
      setResult(await accountFetch<AnalyzeOut>("/ai/analyze-document", { method: "POST", body }));
    } catch (caught) {
      const status = (caught as { status?: number }).status;
      const known = copy.errors[status as keyof typeof copy.errors];
      setError(typeof status === "number" && known ? known : caught instanceof Error ? caught.message : copy.errors[503]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="hr-surface grid gap-5 rounded-[1.8rem] p-4 md:p-6">
      <header className="grid gap-1 border-b border-line pb-4">
        <h1 className="text-xl font-semibold text-ink">{copy.title}</h1>
        <p className="text-sm text-muted">{copy.lede}</p>
      </header>

      <div role="tablist" aria-label={copy.title} className="flex gap-2">
        {(["lab_report", "prescription"] as const).map((tab) => (
          <button
            key={tab}
            id={`${ids}-tab-${tab}`}
            type="button"
            role="tab"
            aria-selected={kind === tab}
            aria-controls={`${ids}-panel`}
            tabIndex={kind === tab ? 0 : -1}
            onClick={() => chooseTab(tab)}
            onKeyDown={onTabKey}
            className={`hr-cta h-10 px-4 text-sm ${kind === tab ? "hr-cta-primary" : "hr-cta-secondary"}`}
          >
            {copy.tabs[tab]}
          </button>
        ))}
      </div>

      <div id={`${ids}-panel`} role="tabpanel" aria-labelledby={`${ids}-tab-${kind}`} className="grid gap-5">
        <form onSubmit={analyze} className="grid gap-4 rounded-[1.6rem] bg-secondary p-4">
          <div className="grid gap-2">
            <label htmlFor={`${ids}-file`} className="text-sm font-medium text-ink">{copy.file}</label>
            <input
              id={`${ids}-file`}
              type="file"
              accept={ACCEPT}
              onChange={pick}
              className="text-sm text-ink file:mr-3 file:rounded-full file:border-0 file:bg-plum file:px-4 file:py-2 file:text-white"
            />
          </div>
          <label className="flex items-start gap-2 text-sm text-ink">
            <input type="checkbox" className="mt-1 size-4" checked={consent} onChange={(event) => setConsent(event.target.checked)} />
            <span>{copy.consent}</span>
          </label>
          <div>
            <button type="submit" disabled={loading} aria-busy={loading} className="hr-cta hr-cta-primary h-10 px-5 text-sm disabled:opacity-60">
              {loading ? copy.loading : copy.analyze}
            </button>
          </div>
          {error ? (
            <p role="alert" className="text-sm text-red-700 dark:text-red-300">{error}</p>
          ) : null}
        </form>

        {result ? (
          <div className="grid gap-4" aria-live="polite">
            {result.kind === "lab_report" ? (
              result.labs.length ? (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[32rem] text-left text-sm">
                    <thead className="text-muted">
                      <tr>
                        <th scope="col" className="py-2 pr-3 font-medium">{copy.test}</th>
                        <th scope="col" className="py-2 pr-3 font-medium">{copy.value}</th>
                        <th scope="col" className="py-2 pr-3 font-medium">{copy.range}</th>
                        <th scope="col" className="py-2 font-medium">{copy.status}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.labs.map((lab, index) => (
                        <tr key={`${index}-${lab.name}`} className="border-t border-line">
                          <th scope="row" className="py-2 pr-3 font-medium text-ink">{lab.name}</th>
                          <td className="py-2 pr-3">{lab.value ?? "—"} {lab.unit ?? ""}</td>
                          <td className="py-2 pr-3">{range(lab)} {lab.unit && range(lab) !== "—" ? lab.unit : ""}</td>
                          <td className="py-2">
                            <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${badge[lab.flag]}`}>{copy.flags[lab.flag]}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-sm text-muted">{copy.empty}</p>
              )
            ) : result.medicines.length ? (
              <ul className="grid gap-2">
                {result.medicines.map((medicine, index) => (
                  <li key={`${index}-${medicine.name}`} className="rounded-2xl border border-line p-3 text-sm">
                    <p className="flex flex-wrap items-center gap-2 font-medium text-ink">
                      {medicine.name}
                      {medicine.unclear ? (
                        <span className={`rounded-full px-2.5 py-0.5 text-xs ${badge.high}`}>অস্পষ্ট / Unclear</span>
                      ) : null}
                    </p>
                    <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-muted">
                      <dt>{copy.dose}</dt>
                      <dd>{medicine.dose ?? "—"}</dd>
                      <dt>{copy.schedule}</dt>
                      <dd>{medicine.schedule ?? "—"}</dd>
                      <dt>{copy.duration}</dt>
                      <dd>{medicine.duration ?? "—"}</dd>
                    </dl>
                    {medicine.unclear ? <p className="mt-1 text-xs text-muted">{copy.unclearHint}</p> : null}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">{copy.empty}</p>
            )}
            <div className="grid gap-1">
              <h2 className="text-sm font-semibold text-ink">{copy.summary}</h2>
              <p className="text-sm leading-relaxed text-ink">{result.summary}</p>
            </div>
          </div>
        ) : null}

        <div className="grid gap-3 border-t border-line pt-4">
          <p className="text-xs text-muted">{result?.disclaimer || copy.disclaimer}</p>
          <div>
            <Link href="/dashboard/doctors" className="hr-cta hr-cta-secondary h-10 px-5 text-sm">{copy.doctor}</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
