import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ReportCharts, ReportSummary } from "./reports";

vi.mock("@/components/providers", () => ({ useLocale: () => ({ locale: "bn" }) }));

const report = {
  start: "2026-11-01",
  end: "2026-11-30",
  cycles: [{ id: "c", period_start: "2026-11-02", period_end: null, flow_level: "medium" as const, pain_level: 3, notes: null }],
  symptoms: [{ id: "s", recorded_date: "2026-11-03", category: "menstrual_cramps", severity: 4, duration_minutes: null, notes: null, cycle_log_id: null }],
  wellness: [{ id: "w", recorded_date: "2026-11-04", mood: "very_good", sleep_hours: 7, sleep_quality: null, stress_level: 2, energy_level: 3, notes: null }],
  cycle_summary: null,
};

describe("health report", () => {
  it("shows Bangla labels instead of stored codes", () => {
    const { container } = render(<><ReportSummary report={report} /><ReportCharts report={report} /></>);
    const text = container.textContent ?? "";
    for (const label of ["মাঝারি", "মাসিকের ব্যথা", "খুব ভালো", "চলছে", "রোগ নির্ণয়"]) expect(text).toContain(label);
    for (const code of ["medium", "menstrual_cramps", "very_good"]) expect(text).not.toContain(code);
  });
});
