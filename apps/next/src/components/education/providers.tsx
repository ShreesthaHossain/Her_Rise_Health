"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useMountedLocale } from "@/components/providers";
import { publicEducation, type ProviderCard } from "@/lib/education";

const divisions = ["Barishal", "Chattogram", "Dhaka", "Khulna", "Mymensingh", "Rajshahi", "Rangpur", "Sylhet"];
const specialties = ["gynecology", "obstetrics", "general_medicine", "nutrition", "mental_health", "other"];

function isClinician(provider: ProviderCard) {
  return /^(Prof\.|Professor |Dr\.|Assistant Prof\.)/i.test(provider.name);
}

function degreeOf(provider: ProviderCard) {
  const text = provider.profession?.trim() ?? "";
  return /MBBS|FCPS|MCPS|DGO|MRCOG|\bMS\b|\bMD\b/i.test(text) ? text : "";
}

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
        lede: "শুধু যাচাই করা তালিকা এখানে দেখা যায়। রেটিং, ফি, বা ডাক্তারের নাম বানানো হয় না। অনলাইন পরামর্শ সব এলাকায় আছে বলা হয় না। কোনো কার্ড টাকা দিয়ে উপরে ওঠে না, এবং অনুকূল চিকিৎসা পরামর্শ বিক্রি হয় না।",
        empty: "এই ফিল্টারে কোনো যাচাই করা সেবা নেই।",
        allDivisions: "সব বিভাগ",
        allSpecialties: "সব বিশেষত্ব",
        female: "নারী চিকিৎসক",
        online: "অনলাইন পরামর্শ উল্লেখ আছে",
        view: "বিস্তারিত",
        verified: "যাচাই করা",
        phone: "ফোন নেই",
        doctors: "চিকিৎসক",
        services: "সরকারি সেবা",
        qualification: "ডিগ্রি",
        location: "চেম্বার",
        appointmentNumber: "নম্বর",
        appointment: "দিন",
        notListed: "নেই",
        noChamber: "আলাদা চেম্বারের ঠিকানা নেই। উপরের ঠিকানাটি প্রকাশিত সেবার জায়গা।",
        callToAsk: "এই নম্বরে যোগাযোগ করুন। আলাদা অ্যাপয়েন্টমেন্ট ডেস্ক প্রকাশিত নয়।",
      }
    : {
        title: "Find healthcare",
        lede: "Only verified directory records are shown. Ratings, fees, and clinician names are not invented. Online consultation is not assumed for every area. A card cannot be bought into a higher place, and a favorable medical recommendation is not for sale.",
        empty: "No verified provider matches these filters.",
        allDivisions: "All divisions",
        allSpecialties: "All specialties",
        female: "Woman clinician",
        online: "Online consultation is listed",
        view: "View details",
        verified: "Verified",
        phone: "No phone listed",
        doctors: "Doctors",
        services: "Public services",
        qualification: "Degree",
        location: "Chamber",
        appointmentNumber: "Number",
        appointment: "Days",
        notListed: "Not listed",
        noChamber: "No private chamber is listed. The address above is the published service location.",
        callToAsk: "Call this published number. A separate appointment desk is not listed.",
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
        <Link href={`/health-library/${locale === "bn" ? "bn-care" : "en-care"}`} className="mt-3 inline-block text-sm text-plum">
          {locale === "bn" ? "স্বাস্থ্যসেবা সফরের আগে পড়ুন" : "Prepare for a healthcare visit"}
        </Link>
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
        <div className="grid gap-6">
          {[{ title: copy.doctors, rows: items.filter(isClinician) }, { title: copy.services, rows: items.filter((provider) => !isClinician(provider)) }]
            .filter((group) => group.rows.length > 0)
            .map((group) => (
            <div key={group.title} className="grid gap-3">
              <h2 className="text-sm font-medium text-muted">{group.title}</h2>
              <div className="grid gap-4 md:grid-cols-2">
          {group.rows.map((provider) => (
            <article key={provider.id} className="rounded-[1.6rem] bg-card p-4 ring-1 ring-line">
              <h3 className="text-lg">
                <Link href={`${detailBase}/${provider.id}`} className="hover:text-plum">{provider.name}</Link>
              </h3>
              <p className={`mt-1 text-sm ${isClinician(provider) ? "text-plum" : "text-muted"}`}>
                {isClinician(provider) ? degreeOf(provider) || copy.notListed : provider.profession || copy.notListed}
              </p>
              <dl className="mt-3 grid gap-1 text-sm">
                <div className="flex gap-2"><dt className="text-muted">{copy.location}</dt><dd>{provider.address || provider.facility_name || copy.notListed}</dd></div>
                <div className="flex gap-2">
                  <dt className="text-muted">{copy.appointmentNumber}</dt>
                  <dd>{provider.phone ? <a className="text-plum underline" href={`tel:${provider.phone.replace(/[^\d+]/g, "")}`}>{provider.phone}</a> : copy.notListed}</dd>
                </div>
                <div className="flex gap-2"><dt className="text-muted">{copy.appointment}</dt><dd>{copy.notListed}</dd></div>
              </dl>
            </article>
          ))}
              </div>
            </div>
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
      {isClinician(provider) && (
        <p className="mt-2 text-lg text-plum">{degreeOf(provider) || (locale === "bn" ? "ডিগ্রি উৎসের পাতায় নেই" : "Degree is not on the source page")}</p>
      )}
      <dl className="mt-4 grid gap-3 text-sm">
        {!isClinician(provider) && (
        <div>
          <dt className="text-xs text-muted">{locale === "bn" ? "সেবা" : "Service"}</dt>
          <dd>{provider.profession || (locale === "bn" ? "উৎসের পাতায় নেই" : "Not on the source page")}</dd>
        </div>
        )}
        <div>
          <dt className="text-xs text-muted">{locale === "bn" ? "ঠিকানা" : "Location"}</dt>
          <dd>{provider.address || "—"}</dd>
          <dd className="text-muted">{[provider.facility_name, provider.area, provider.district].filter(Boolean).join(", ")}</dd>
          <dd className="text-xs text-muted">{locale === "bn" ? "আলাদা চেম্বারের ঠিকানা নেই। উপরের ঠিকানাটি প্রকাশিত সেবার জায়গা।" : "No private chamber is listed. The address above is the published service location."}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted">{locale === "bn" ? "যোগাযোগের নম্বর" : "Contact number"}</dt>
          <dd>{provider.phone ? <a className="text-plum underline" href={`tel:${provider.phone.replace(/[^\d+]/g, "")}`}>{provider.phone}</a> : (locale === "bn" ? "ফোন নেই" : "No phone listed")}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted">{locale === "bn" ? "অ্যাপয়েন্টমেন্ট" : "Appointment"}</dt>
          <dd className="text-muted">{locale === "bn" ? "এই নম্বরে যোগাযোগ করুন। আলাদা অ্যাপয়েন্টমেন্ট ডেস্ক প্রকাশিত নয়।" : "Call this published number. A separate appointment desk is not listed."}</dd>
        </div>
        <div><dt className="text-xs text-muted">{locale === "bn" ? "যাচাইয়ের ভিত্তি" : "Verification note"}</dt><dd>{provider.verification_source || "—"}</dd></div>
      </dl>
      {provider.booking_url && (
        <a className="mt-4 inline-flex text-sm text-plum underline" href={provider.booking_url}>
          {locale === "bn" ? "উৎসের পাতা" : "Source page"}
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
