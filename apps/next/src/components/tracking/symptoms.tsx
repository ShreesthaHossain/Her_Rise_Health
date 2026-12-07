"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { accountFetch } from "@/lib/api/account";
import { dhakaToday, type CycleItem, type SymptomItem } from "@/lib/tracking";
import { EmptyNote, LoadingNote, Notice, PageHeading, Panel, SaveError, fieldClass, useTrackingCopy } from "./ui";

const categories = ["menstrual_cramps", "headache", "fatigue", "abdominal_discomfort", "nausea", "mood_changes", "sleep", "other"] as const;

type Trends = {
  total: number;
  average_severity: number | null;
  frequency: { category: string; count: number }[];
  points: { recorded_date: string; category: string; severity: number }[];
  patterns?: { category: string; offset: number; cycles: number }[];
  safety: { message: string };
};

export function SymptomCategorySelector({
  value,
  onChange,
  allowAll = false,
}: {
  value: string;
  onChange: (value: string) => void;
  allowAll?: boolean;
}) {
  const t = useTrackingCopy();
  return (
    <label className="grid gap-1 text-sm">
      <span className="text-muted">{t.category}</span>
      <select className={fieldClass} value={value} onChange={(event) => onChange(event.target.value)}>
        {allowAll && <option value="">{t.allCategories}</option>}
        {categories.map((key) => <option key={key} value={key}>{t.categories[key]}</option>)}
      </select>
    </label>
  );
}

export function SeveritySelector({ value, onChange }: { value: number; onChange: (value: number) => void }) {
  const t = useTrackingCopy();
  return (
    <label className="grid gap-1 text-sm">
      <span className="text-muted">{t.severity}: {value}</span>
      <input type="range" min={1} max={10} value={value} onChange={(event) => onChange(Number(event.target.value))} />
    </label>
  );
}

export function SymptomFrequencyChart({ rows }: { rows: { category: string; count: number }[] }) {
  const t = useTrackingCopy();
  if (rows.length === 0) return <EmptyNote text={t.empty} />;
  const data = rows.map((row) => ({ name: t.categories[row.category as keyof typeof t.categories] ?? row.category, count: row.count }));
  return (
    <div className="h-56 min-w-0 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-20} height={50} />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Bar dataKey="count" fill="#c4b5fd" radius={10} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SymptomTrendChart({ points }: { points: { recorded_date: string; severity: number }[] }) {
  const t = useTrackingCopy();
  if (points.length === 0) return <EmptyNote text={t.empty} />;
  return (
    <div className="h-56 min-w-0 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={points}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="recorded_date" tick={{ fontSize: 11 }} />
          <YAxis domain={[1, 10]} />
          <Tooltip />
          <Line type="monotone" dataKey="severity" stroke="#9F78D2" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function SymptomEntryForm({
  cycles,
  editing,
  onSaved,
  onCancel,
}: {
  cycles: CycleItem[];
  editing?: SymptomItem | null;
  onSaved: () => Promise<void>;
  onCancel?: () => void;
}) {
  const t = useTrackingCopy();
  const [date, setDate] = useState("");
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- client-only value read after mount so the first paint matches the server HTML
    setDate((current) => current || dhakaToday());
  }, []);
  const [category, setCategory] = useState<string>(categories[0]);
  const [severity, setSeverity] = useState(3);
  const [duration, setDuration] = useState("");
  const [notes, setNotes] = useState("");
  const [cycleId, setCycleId] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    if (!editing) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- resets local form state when the prop or URL it mirrors changes
    setDate(editing.recorded_date);
    setCategory(editing.category);
    setSeverity(editing.severity);
    setDuration(editing.duration_minutes == null ? "" : String(editing.duration_minutes));
    setNotes(editing.notes ?? "");
    setCycleId(editing.cycle_log_id ?? "");
  }, [editing]);
  return (
    <form
      className="grid gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        setError("");
        setSaving(true);
        const body = {
          recorded_date: date,
          category,
          severity,
          duration_minutes: duration ? Number(duration) : null,
          notes: notes || null,
          cycle_log_id: cycleId || null,
        };
        const request = editing
          ? accountFetch(`/symptoms/${editing.id}`, { method: "PATCH", body: JSON.stringify(body) })
          : accountFetch("/symptoms", { method: "POST", body: JSON.stringify(body) });
        void request
          .then(() => onSaved())
          .catch((reason: unknown) => setError(`${t.saveFailed} ${reason instanceof Error ? reason.message : ""}`))
          .finally(() => setSaving(false));
      }}
    >
      <label className="grid gap-1 text-sm"><span className="text-muted">{t.date}</span><input className={fieldClass} type="date" required value={date} onChange={(event) => setDate(event.target.value)} /></label>
      <SymptomCategorySelector value={category} onChange={setCategory} />
      <SeveritySelector value={severity} onChange={setSeverity} />
      <label className="grid gap-1 text-sm"><span className="text-muted">{t.duration}</span><input className={fieldClass} type="number" min={0} value={duration} onChange={(event) => setDuration(event.target.value)} /></label>
      <label className="grid gap-1 text-sm">
        <span className="text-muted">{t.linkedPeriod}</span>
        <select className={fieldClass} value={cycleId} onChange={(event) => setCycleId(event.target.value)}>
          <option value="">{t.none}</option>
          {cycles.map((cycle) => <option key={cycle.id} value={cycle.id}>{cycle.period_start}</option>)}
        </select>
      </label>
      <label className="grid gap-1 text-sm"><span className="text-muted">{t.notes}</span><textarea className="min-h-20 rounded-2xl border border-line bg-ivory px-3 py-2 text-sm" value={notes} onChange={(event) => setNotes(event.target.value)} /></label>
      <SaveError message={error} />
      <div className="flex gap-2">
        <button className="h-11 rounded-full bg-plum px-5 text-sm text-white disabled:opacity-50" type="submit" disabled={saving}>{editing ? t.saveChanges : t.save}</button>
        {editing && onCancel && <button className="h-11 rounded-full px-4 text-sm" type="button" onClick={onCancel}>{t.cancel}</button>}
      </div>
    </form>
  );
}

export function SymptomHistory({ items, emptyText, onEdit, onDelete }: { items: SymptomItem[]; emptyText: string; onEdit: (item: SymptomItem) => void; onDelete: (id: string) => void }) {
  const t = useTrackingCopy();
  if (items.length === 0) return <EmptyNote text={emptyText} />;
  return (
    <ul className="grid gap-2">
      {items.map((item) => (
        <li key={item.id} className="flex flex-col gap-2 rounded-2xl bg-ivory px-3 py-2 text-sm sm:flex-row sm:items-center sm:justify-between">
          <span className="min-w-0 break-words">{item.recorded_date} · {t.categories[item.category as keyof typeof t.categories] ?? item.category} · {item.severity}{item.notes ? ` · ${item.notes}` : ""}</span>
          <span className="flex shrink-0 gap-3">
            <button type="button" className="text-plum" onClick={() => onEdit(item)}>{t.edit}</button>
            <button type="button" className="text-[#6e2e3c]" onClick={() => onDelete(item.id)}>{t.remove}</button>
          </span>
        </li>
      ))}
    </ul>
  );
}

export function SymptomJournal() {
  const t = useTrackingCopy();
  const params = useSearchParams();
  const [items, setItems] = useState<SymptomItem[]>([]);
  const [trends, setTrends] = useState<Trends | null>(null);
  const [cycles, setCycles] = useState<CycleItem[]>([]);
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState(() => params.get("q") ?? "");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [editing, setEditing] = useState<SymptomItem | null>(null);
  // Bumped after each save so the form remounts empty instead of keeping the saved values.
  const [formVersion, setFormVersion] = useState(0);

  async function load(nextCategory = category, nextQuery = query) {
    setLoading(true);
    setLoadError("");
    const params = new URLSearchParams({ limit: "100" });
    if (nextCategory) params.set("category", nextCategory);
    if (nextQuery.trim()) params.set("q", nextQuery.trim());
    try {
      const [page, trend, periods] = await Promise.all([
        accountFetch<{ items: SymptomItem[] }>(`/symptoms?${params.toString()}`),
        accountFetch<Trends>("/symptoms/trends"),
        accountFetch<{ items: CycleItem[] }>("/cycles?limit=50"),
      ]);
      setItems(page.items);
      setTrends(trend);
      setCycles(periods.items);
    } catch (reason) {
      setLoadError(reason instanceof Error ? reason.message : "Error");
    } finally {
      setLoading(false);
    }
  }

  const q = params.get("q") ?? "";

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- resets local form state when the prop or URL it mirrors changes
    setQuery(q);
    void load(category, q);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- reload only when the URL query changes; category is read at that moment
  }, [q]);

  return (
    <div className="grid gap-4 pb-8">
      <PageHeading title={t.symptomTitle} lede={t.symptomLede} />
      <Notice>{trends?.safety.message ?? t.safety}</Notice>
      <div className="grid min-w-0 gap-4 lg:grid-cols-2">
        <div id="symptom-form" className="min-w-0">
          <Panel title={editing ? t.edit : t.addSymptom}>
            <SymptomEntryForm
              key={`${editing?.id ?? "new"}-${formVersion}`}
              cycles={cycles}
              editing={editing}
              onSaved={async () => {
                setEditing(null);
                setFormVersion((version) => version + 1);
                await load();
              }}
              onCancel={() => setEditing(null)}
            />
          </Panel>
        </div>
        <Panel title={t.history}>
          <div className="mb-3 grid gap-2 sm:grid-cols-2">
            <SymptomCategorySelector allowAll value={category} onChange={(value) => { setCategory(value); void load(value, query); }} />
            <label className="grid gap-1 text-sm"><span className="text-muted">{t.search}</span><input className={fieldClass} value={query} onChange={(event) => setQuery(event.target.value)} onBlur={(event) => void load(category, event.currentTarget.value)} onKeyDown={(event) => { if (event.key === "Enter") void load(category, event.currentTarget.value); }} /></label>
          </div>
          <SaveError message={deleteError} />
          {loading ? (
            <div role="status"><LoadingNote text={t.loading} /></div>
          ) : loadError ? (
            <div className="grid justify-items-start gap-2">
              <SaveError message={`${t.loadFailed} ${loadError}`} />
              <button type="button" className="text-sm text-plum underline" onClick={() => void load()}>{t.retry}</button>
            </div>
          ) : (
            <SymptomHistory
              items={items}
              emptyText={category || query.trim() ? t.noSymptomMatches : t.noSymptoms}
              onEdit={(item) => {
                setEditing(item);
                document.getElementById("symptom-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              onDelete={(id) => {
                if (!window.confirm(t.confirmDelete)) return;
                setDeleteError("");
                void accountFetch(`/symptoms/${id}`, { method: "DELETE" })
                  .then(() => {
                    if (editing?.id === id) setEditing(null);
                    return load();
                  })
                  .catch((reason: unknown) => setDeleteError(`${t.deleteFailed} ${reason instanceof Error ? reason.message : ""}`));
              }}
            />
          )}
        </Panel>
      </div>
      {!!trends?.patterns?.length && (
        <Panel title={t.patternsTitle}>
          <ul className="grid gap-1 text-sm">
            {trends.patterns.map((p) => <li key={p.category}>{t.patternLine(t.categories[p.category as keyof typeof t.categories] ?? p.category, p.offset)} ({p.cycles})</li>)}
          </ul>
          <p className="mt-2 text-xs text-muted">{t.patternsNote}</p>
        </Panel>
      )}
      <Panel title={t.frequency}>
        <SymptomFrequencyChart rows={trends?.frequency ?? []} />
        <p className="mt-2 text-xs text-muted">{t.symptomLede} {trends?.average_severity ?? "—"}</p>
      </Panel>
      <Panel title={t.severityTrend}><SymptomTrendChart points={trends?.points ?? []} /></Panel>
    </div>
  );
}
