"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useEffect, useState } from "react";
import { Search } from "lucide-react";
import { DoodleBreak } from "@/components/brand";
import { useMountedLocale } from "@/components/providers";
import { Skeleton } from "@/components/ui";
import { publicEducation, type ProviderCard } from "@/lib/education";

const divisions = ["Barishal", "Chattogram", "Dhaka", "Khulna", "Mymensingh", "Rajshahi", "Rangpur", "Sylhet"];
const specialties = ["gynecology", "obstetrics", "general_medicine", "nutrition", "mental_health", "other"];

function isClinician(provider: ProviderCard) {
  if (/\b(?:Dr\.|Prof\.|Professor)\b/i.test(provider.name)) return true;
  return /gynecolog|gynaecolog|obstetric|medicine|cardiolog|urolog|nutrition|family medicine|psychosocial|infertil|surgery|surgeon|oncolog|dermatolog|dentist|psychiatr|orthoped|neurolog|pediatric|endocrin|gastro|nephrolog|hematolog|hepatolog|rheumat|anesthes|ent specialist|eye specialist/i.test(provider.profession ?? "");
}

function listedDegree(source?: string | null) {
  return source?.match(/Degree: ([\s\S]+?)\. (?:Room:|Published schedule)/)?.[1]?.trim() ?? "";
}

function listedRoom(source?: string | null) {
  return source?.match(/Room: ([\s\S]+?)\. Published schedule/)?.[1]?.trim() ?? "";
}

function publishedSchedule(source?: string | null) {
  if (!source) return "";
  const days = source.match(/Days: ([^.]+)\./)?.[1]?.trim();
  const hours = source.match(/Hours: ([^.]+)\./)?.[1]?.trim();
  return [days, hours].filter(Boolean).join(". ");
}

function phoneHref(phone: string) {
  const first = phone.split(/[;/]/)[0] ?? phone;
  const digits = first.replace(/[^\d+]/g, "");
  return digits ? `tel:${digits}` : undefined;
}

function chamberPlace(provider: ProviderCard) {
  const area = provider.area?.trim() ?? "";
  const address = provider.address?.trim() ?? "";
  if (address && area && !address.toLowerCase().includes(area.toLowerCase())) return `${area} — ${address}`;
  return address || area;
}

function degreeOf(provider: ProviderCard) {
  const text = provider.profession?.trim() ?? "";
  return /MBBS|FCPS|MCPS|DGO|MRCOG|\bMS\b|\bMD\b/i.test(text) ? text : "";
}

const specialtyNames = {
  en: {
    gynecology: "Gynecology",
    obstetrics: "Obstetrics",
    general_medicine: "Medicine",
    nutrition: "Nutrition",
    mental_health: "Mental health",
    other: "Other care",
  },
  bn: {
    gynecology: "স্ত্রীরোগ",
    obstetrics: "প্রসূতি",
    general_medicine: "মেডিসিন",
    nutrition: "পুষ্টি",
    mental_health: "মানসিক স্বাস্থ্য",
    other: "অন্যান্য সেবা",
  },
} as const;

const control = "h-11 w-full min-w-0 max-w-full rounded-full border border-line bg-card px-4 text-sm text-ink shadow-[0_1px_0_rgba(67,38,63,0.04)] outline-none md:w-auto";

export function ProviderDirectory({ detailBase }: { detailBase: string }) {
  const { locale } = useMountedLocale();
  const [division, setDivision] = useState("");
  const [place, setPlace] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [female, setFemale] = useState(false);
  const [online, setOnline] = useState(false);
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<ProviderCard[] | null>(null);
  const [failed, setFailed] = useState(false);
  const names = specialtyNames[locale === "bn" ? "bn" : "en"];
  const copy = locale === "bn"
    ? {
        title: "স্বাস্থ্যসেবা খুঁজুন",
        lede: "শুধু যাচাই করা তালিকা এখানে দেখা যায়। রেটিং, ফি, বা ডাক্তারের নাম বানানো হয় না। অনলাইন পরামর্শ সব এলাকায় আছে বলা হয় না। কোনো কার্ড টাকা দিয়ে উপরে ওঠে না, এবং অনুকূল চিকিৎসা পরামর্শ বিক্রি হয় না।",
        empty: "এই ফিল্টারে কোনো যাচাই করা সেবা নেই।",
        allDivisions: "সব বিভাগ",
        allAreas: "সব এলাকা",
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
        place: "এলাকা",
        appointmentNumber: "নম্বর",
        appointment: "দিন",
        notListed: "নেই",
        search: "নাম বা চেম্বার খুঁজুন",
        listings: "তালিকা",
        noChamber: "আলাদা চেম্বারের ঠিকানা নেই। উপরের ঠিকানাটি প্রকাশিত সেবার জায়গা।",
        callToAsk: "এই নম্বরে যোগাযোগ করুন। আলাদা অ্যাপয়েন্টমেন্ট ডেস্ক প্রকাশিত নয়।",
      }
    : {
        title: "Find healthcare",
        lede: "Only verified directory records are shown. Ratings, fees, and clinician names are not invented. Online consultation is not assumed for every area. A card cannot be bought into a higher place, and a favorable medical recommendation is not for sale.",
        empty: "No verified provider matches these filters.",
        allDivisions: "All divisions",
        allAreas: "All areas",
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
        place: "Location",
        appointmentNumber: "Number",
        appointment: "Days",
        notListed: "Not listed",
        search: "Search a name or chamber",
        listings: "listings",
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

  const needle = query.trim().toLowerCase();
  const visible = (items ?? []).filter((provider) => {
    if (place && provider.area !== place) return false;
    if (!needle) return true;
    const haystack = [provider.name, provider.profession, provider.facility_name, provider.area, provider.address, listedDegree(provider.verification_source)].join(" ").toLowerCase();
    return haystack.includes(needle);
  });
  const groups = [
    { title: copy.doctors, rows: visible.filter((provider) => isClinician(provider)) },
    { title: copy.services, rows: visible.filter((provider) => !isClinician(provider)) },
  ].filter((group) => group.rows.length > 0);

  return (
    <section className="grid gap-8">
      <div className="max-w-2xl">
        <p className="eyebrow">{locale === "bn" ? "যাচাই করা তালিকা" : "Verified directory"}</p>
        <h1 className="editorial mt-3 text-[clamp(2rem,8vw,3rem)] text-ink">{copy.title}</h1>
        <p className="mt-4 text-sm leading-relaxed text-muted">{copy.lede}</p>
        <Link href={`/health-library/${locale === "bn" ? "bn-care" : "en-care"}`} className="mt-4 inline-flex text-sm text-plum underline-offset-4 hover:underline">
          {locale === "bn" ? "স্বাস্থ্যসেবা সফরের আগে পড়ুন" : "Prepare for a healthcare visit"}
        </Link>
      </div>
      <div className="grid gap-3 rounded-[1.75rem] border border-line bg-card/80 p-3 shadow-[0_18px_50px_-36px_rgba(67,38,63,0.65)] backdrop-blur-md md:p-4">
        <label className="relative block">
          <Search className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={copy.search} aria-label={copy.search} className={`${control} w-full pl-11`} />
        </label>
        <div className="flex flex-wrap gap-2">
          <select value={division} onChange={(event) => setDivision(event.target.value)} className={control} aria-label={copy.allDivisions}>
            <option value="">{copy.allDivisions}</option>
            {divisions.map((item) => <option key={item}>{item}</option>)}
          </select>
          <select value={place} onChange={(event) => setPlace(event.target.value)} className={control} aria-label={copy.allAreas}>
            <option value="">{copy.allAreas}</option>
            {[...new Set((items ?? []).map((provider) => provider.area).filter((area): area is string => Boolean(area)))].sort().map((area) => <option key={area}>{area}</option>)}
          </select>
          <select value={specialty} onChange={(event) => setSpecialty(event.target.value)} className={control} aria-label={copy.allSpecialties}>
            <option value="">{copy.allSpecialties}</option>
            {specialties.map((item) => <option key={item} value={item}>{names[item as keyof typeof names]}</option>)}
          </select>
          <label className="flex h-11 w-full min-w-0 items-center gap-2 rounded-full border border-line bg-card px-4 text-sm shadow-[0_1px_0_rgba(67,38,63,0.04)] md:w-auto">
            <input type="checkbox" checked={female} onChange={(event) => setFemale(event.target.checked)} className="accent-plum" />
            {copy.female}
          </label>
          <label className="flex h-11 w-full min-w-0 items-center gap-2 rounded-full border border-line bg-card px-4 text-sm shadow-[0_1px_0_rgba(67,38,63,0.04)] md:w-auto">
            <input type="checkbox" checked={online} onChange={(event) => setOnline(event.target.checked)} className="accent-plum" />
            {copy.online}
          </label>
        </div>
      </div>
      {failed ? (
        <p className="rounded-[1.75rem] border border-line bg-card p-6 text-sm text-muted">
          {locale === "bn" ? "তালিকা লোড হয়নি।" : "The directory could not be loaded."}
        </p>
      ) : items === null ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
          <Skeleton className="hidden h-64 xl:block" />
        </div>
      ) : visible.length === 0 ? (
        <p className="rounded-[1.75rem] border border-line bg-card p-6 text-sm text-muted">{copy.empty}</p>
      ) : (
        <div className="grid gap-10">
          {groups.map((group) => (
            <div key={group.title} className="grid gap-4">
              <div className="flex items-baseline justify-between gap-3">
                <h2 className="editorial text-2xl text-ink">{group.title}</h2>
                <p className="text-sm text-muted">{locale === "bn" ? `${group.rows.length}টি তালিকা` : `${group.rows.length} ${group.rows.length === 1 ? "listing" : "listings"}`}</p>
              </div>
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {group.rows.map((provider, index) => {
                  const degree = listedDegree(provider.verification_source) || degreeOf(provider);
                  const schedule = publishedSchedule(provider.verification_source);
                  const room = listedRoom(provider.verification_source);
                  const phone = phoneHref(provider.phone ?? "");
                  return (
                    <Fragment key={provider.id}>
                    <article className="flex h-full flex-col rounded-[1.75rem] border border-line bg-card/95 p-5 shadow-[0_22px_50px_-34px_rgba(67,38,63,0.7)]">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <p className="min-w-0 text-xs font-medium text-plum">{provider.profession || names[provider.specialty as keyof typeof names] || copy.notListed}</p>
                        {provider.partnership_label ? <p className="mt-1 text-[0.7rem] text-muted">{provider.partnership_label}</p> : null}
                        {provider.area ? <span className="shrink-0 rounded-full bg-ivory px-2.5 py-1 text-[0.7rem] text-muted">{provider.area}</span> : null}
                      </div>
                      <h3 className="editorial mt-3 text-[clamp(1.35rem,4vw,1.65rem)] leading-none break-words text-ink">
                        <Link href={`${detailBase}/${provider.id}`} className="transition hover:text-plum">{provider.name}</Link>
                      </h3>
                      {degree && degree !== provider.profession ? <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted">{degree}</p> : null}
                      <div className="mt-5 border-t border-line/80 pt-4">
                        <p className="text-sm font-medium text-ink">{provider.facility_name || copy.notListed}</p>
                        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted">{chamberPlace(provider) || copy.notListed}</p>
                        {room ? <p className="mt-2 text-xs text-muted">{room}</p> : null}
                      </div>
                      <div className="mt-auto flex flex-col items-start gap-3 pt-5 sm:flex-row sm:items-end sm:justify-between">
                        <p className="line-clamp-2 min-w-0 text-xs leading-relaxed text-muted">{schedule || copy.notListed}</p>
                        {provider.phone && phone ? (
                          <a href={phone} className="max-w-full shrink-0 rounded-full bg-plum px-3 py-2 text-xs tracking-tight break-all text-primary-foreground">{provider.phone.split(/[;/]/)[0]?.trim()}</a>
                        ) : null}
                      </div>
                    </article>
                    {index < group.rows.length - 1 && (index + 1) % 6 === 0 ? <DoodleBreak index={index} className="col-span-full" /> : null}
                    </Fragment>
                  );
                })}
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
  const pathname = usePathname();
  const back = pathname.replace(/\/[^/]+$/, "") || "/doctors";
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
  if (provider === undefined) return <Skeleton className="h-80" />;
  if (!provider) {
    return <p className="text-sm text-muted">{locale === "bn" ? "কোনো যাচাই করা প্রোফাইল পাওয়া যায়নি।" : "No verified provider was found."}</p>;
  }
  const degree = listedDegree(provider.verification_source) || degreeOf(provider);
  const room = listedRoom(provider.verification_source);
  const schedule = publishedSchedule(provider.verification_source);
  const phone = provider.phone ? phoneHref(provider.phone) : undefined;
  const facts = [
    { label: locale === "bn" ? "চেম্বার" : "Chamber", value: provider.facility_name || "—" },
    { label: locale === "bn" ? "ঠিকানা" : "Location", value: chamberPlace(provider) || "—" },
    { label: locale === "bn" ? "রুম" : "Room", value: room },
    { label: locale === "bn" ? "সময়" : "Hours", value: schedule || (locale === "bn" ? "উৎসের পাতায় নেই" : "Not listed on the source page") },
  ].filter((fact) => fact.value);
  return (
    <article>
      <Link href={back} className="text-sm text-plum underline-offset-4 hover:underline">{locale === "bn" ? "তালিকায় ফিরুন" : "Back to the directory"}</Link>
      <p className="mt-8 text-xs font-medium text-plum">{provider.profession || (locale === "bn" ? "সেবা" : "Care")}</p>
      {provider.partnership_label ? <p className="mt-2 text-sm text-muted">{provider.partnership_label}</p> : null}
      <h1 className="editorial mt-2 text-[clamp(2rem,8vw,3rem)] break-words text-ink">{provider.name}</h1>
      {degree && degree !== provider.profession ? <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted">{degree}</p> : null}
      <p className="mt-3 text-xs text-muted">{provider.verification_status}{provider.verified_at ? ` · ${provider.verified_at.slice(0, 10)}` : ""}</p>
      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        {facts.map((fact) => (
          <div key={fact.label} className="rounded-[1.5rem] border border-line bg-card/95 p-5 shadow-[0_18px_40px_-32px_rgba(67,38,63,0.7)]">
            <p className="text-xs text-muted">{fact.label}</p>
            <p className="mt-2 text-sm leading-relaxed text-ink">{fact.value}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 rounded-[1.5rem] border border-line bg-card/95 p-5 shadow-[0_18px_40px_-32px_rgba(67,38,63,0.7)]">
        <p className="text-xs text-muted">{locale === "bn" ? "যোগাযোগ" : "Contact"}</p>
        {provider.phone && phone ? (
          <a href={phone} className="mt-2 inline-flex max-w-full text-lg tracking-tight break-all text-plum">{provider.phone}</a>
        ) : (
          <p className="mt-2 text-sm text-muted">{locale === "bn" ? "ফোন নেই" : "No phone listed"}</p>
        )}
        <p className="mt-3 text-sm leading-relaxed text-muted">
          {isClinician(provider) && provider.address
            ? locale === "bn" ? "প্রকাশিত চেম্বার। যাওয়ার আগে ফোন করে নিশ্চিত করুন। এটি লাইভ স্লট নয়।" : "Published chamber. Call before you travel. This is not a live opening."
            : locale === "bn" ? "আলাদা চেম্বারের ঠিকানা নেই। উপরের ঠিকানাটি প্রকাশিত সেবার জায়গা।" : "No private chamber is listed. The address above is the published service location."}
        </p>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        {provider.booking_url && (
          <a className="inline-flex h-11 items-center rounded-full border border-line bg-card px-5 text-sm text-plum" href={provider.booking_url}>
            {locale === "bn" ? "উৎসের পাতা" : "Source page"}
          </a>
        )}
        <p className="text-xs text-muted">
          {provider.online_consultation === true
            ? locale === "bn" ? "অনলাইন পরামর্শের কথা রেকর্ডে আছে।" : "Online consultation is listed on this record."
            : locale === "bn" ? "অনলাইন পরামর্শ আছে বলা হয়নি।" : "Online consultation is not stated."}
        </p>
      </div>
      {provider.verification_source ? (
        <details className="mt-8 text-sm text-muted">
          <summary className="cursor-pointer text-xs">{locale === "bn" ? "যাচাইয়ের ভিত্তি" : "How this listing was checked"}</summary>
          <p className="mt-3 max-w-2xl leading-relaxed">{provider.verification_source}</p>
        </details>
      ) : null}
    </article>
  );
}
