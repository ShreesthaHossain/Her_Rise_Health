"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useMountedLocale } from "@/components/providers";
import { publicEducation, type ProviderCard } from "@/lib/education";

const divisions = ["Barishal", "Chattogram", "Dhaka", "Khulna", "Mymensingh", "Rajshahi", "Rangpur", "Sylhet"];
const specialties = ["gynecology", "obstetrics", "general_medicine", "nutrition", "mental_health", "other"];

export function ProviderDirectory({ detailBase }: { detailBase: string }) {
  const { locale } = useMountedLocale();
  const [division, setDivision] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [female, setFemale] = useState(false);
  const [online, setOnline] = useState(false);
  const [items, setItems] = useState<ProviderCard[] | null>(null);
  const [failed, setFailed] = useState(false);
  const copy = locale === "bn"
    ? {
        title: "স্বাস্থ্যসেবা খুঁজুন",
        lede: "শুধু যাচাই করা তালিকা এখানে দেখা যায়। রেটিং, ফি, বা ডাক্তারের নাম বানানো হয় না। অনলাইন পরামর্শ সব এলাকায় আছে বলা হয় না।",
        empty: "এই ফিল্টারে কোনো যাচাই করা সেবা নেই।",
        allDivisions: "সব বিভাগ",
        allSpecialties: "সব বিশেষত্ব",
        female: "নারী চিকিৎসক",
        online: "অনলাইন পরামর্শ উল্লেখ আছে",
        view: "বিস্তারিত",
        verified: "যাচাই করা",
        phone: "ফোন নেই",
      }
    : {
        title: "Find healthcare",
        lede: "Only verified directory records are shown. Ratings, fees, and clinician names are not invented. Online consultation is not assumed for every area.",
        empty: "No verified provider matches these filters.",
        allDivisions: "All divisions",
        allSpecialties: "All specialties",
        female: "Woman clinician",
        online: "Online consultation is listed",
        view: "View details",
        verified: "Verified",
        phone: "No phone listed",
      };

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams();
    if (division) params.set("division", division);
    if (specialty) params.set("specialty", specialty);
    if (female) params.set("female_clinician", "true");
    if (online) params.set("online_consultation", "true");
    publicEducation<{ items: ProviderCard[] }>(`/providers?${params.toString()}`).then((page) => {
      if (!active) return;
      setFailed(page === null);
      setItems(page?.items ?? []);
    });
    return () => {
      active = false;
    };
  }, [division, specialty, female, online]);

  return (
    <section className="grid gap-5">
      <div>
        <h1 className="font-heading text-3xl">{copy.title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">{copy.lede}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <select value={division} onChange={(event) => setDivision(event.target.value)} className="h-11 rounded-full border border-line bg-card px-3 text-sm" aria-label={copy.allDivisions}>
          <option value="">{copy.allDivisions}</option>
          {divisions.map((item) => <option key={item}>{item}</option>)}
        </select>
        <select value={specialty} onChange={(event) => setSpecialty(event.target.value)} className="h-11 rounded-full border border-line bg-card px-3 text-sm" aria-label={copy.allSpecialties}>
          <option value="">{copy.allSpecialties}</option>
          {specialties.map((item) => <option key={item}>{item}</option>)}
        </select>
        <label className="flex items-center gap-2 rounded-full bg-card px-3 text-sm">
          <input type="checkbox" checked={female} onChange={(event) => setFemale(event.target.checked)} />
          {copy.female}
        </label>
        <label className="flex items-center gap-2 rounded-full bg-card px-3 text-sm">
          <input type="checkbox" checked={online} onChange={(event) => setOnline(event.target.checked)} />
          {copy.online}
        </label>
      </div>
      {failed ? (
        <p className="rounded-[1.6rem] bg-card p-5 text-sm text-muted ring-1 ring-white/80">
          {locale === "bn" ? "তালিকা লোড হয়নি।" : "The directory could not be loaded."}
        </p>
      ) : items === null ? (
        <p className="text-sm text-muted">Loading…</p>
      ) : items.length === 0 ? (
        <p className="rounded-[1.6rem] bg-card p-5 text-sm text-muted ring-1 ring-white/80">{copy.empty}</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((provider) => (
            <article key={provider.id} className="rounded-[1.6rem] bg-card p-5 ring-1 ring-white/80">
              <p className="text-xs text-plum">{copy.verified}{provider.verified_at ? ` · ${provider.verified_at.slice(0, 10)}` : ""}</p>
              <h2 className="mt-2 text-xl">{provider.name}</h2>
              <p className="mt-1 text-sm text-muted">{[provider.profession, provider.specialty, provider.facility_name].filter(Boolean).join(" · ")}</p>
              <p className="mt-2 text-sm">{[provider.area, provider.district, provider.division].filter(Boolean).join(", ")}</p>
              <p className="mt-1 text-sm text-muted">{provider.phone || copy.phone}</p>
              <Link href={`${detailBase}/${provider.id}`} className="mt-4 inline-flex rounded-full bg-plum px-4 py-2 text-sm text-white">
                {copy.view}
              </Link>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export function ProviderDetail({ id }: { id: string }) {
  const { locale } = useMountedLocale();
  const [provider, setProvider] = useState<ProviderCard | null | undefined>(undefined);
  useEffect(() => {
    let active = true;
    publicEducation<ProviderCard>(`/providers/${id}`).then((row) => {
      if (active) setProvider(row);
    });
    return () => {
      active = false;
    };
  }, [id]);
  if (provider === undefined) return <p className="text-sm text-muted">Loading…</p>;
  if (!provider) {
    return <p className="text-sm text-muted">{locale === "bn" ? "কোনো যাচাই করা প্রোফাইল পাওয়া যায়নি।" : "No verified provider was found."}</p>;
  }
  return (
    <article className="rounded-[1.6rem] bg-card p-6 ring-1 ring-white/80">
      <p className="text-xs text-plum">{provider.verification_status}{provider.verified_at ? ` · ${provider.verified_at.slice(0, 10)}` : ""}</p>
      <h1 className="mt-2 font-heading text-3xl">{provider.name}</h1>
      <p className="mt-2 text-sm text-muted">{[provider.profession, provider.specialty, provider.facility_name].filter(Boolean).join(" · ")}</p>
      <dl className="mt-4 grid gap-2 text-sm">
        <div><dt className="text-muted">Address</dt><dd>{provider.address || "—"}</dd></div>
        <div><dt className="text-muted">Area</dt><dd>{[provider.area, provider.district, provider.division].filter(Boolean).join(", ") || "—"}</dd></div>
        <div><dt className="text-muted">Phone</dt><dd>{provider.phone || (locale === "bn" ? "ফোন নেই" : "No phone listed")}</dd></div>
        <div><dt className="text-muted">{locale === "bn" ? "যাচাইয়ের ভিত্তি" : "Verification note"}</dt><dd>{provider.verification_source || "—"}</dd></div>
      </dl>
      {provider.booking_url && (
        <a className="mt-4 inline-flex text-sm text-plum underline" href={provider.booking_url}>
          {locale === "bn" ? "বুকিং লিংক" : "Booking link"}
        </a>
      )}
      <p className="mt-4 text-xs text-muted">
        {provider.online_consultation === true
          ? locale === "bn" ? "অনলাইন পরামর্শের কথা রেকর্ডে আছে।" : "Online consultation is listed on this record."
          : locale === "bn" ? "অনলাইন পরামর্শ আছে বলা হয়নি।" : "Online consultation is not stated."}
      </p>
    </article>
  );
}
