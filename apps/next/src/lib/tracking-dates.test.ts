import assert from "node:assert/strict";
import test from "node:test";
import { addDays, chanceOn, eachDate, monthCells, periodDateProblem, periodDays, phaseOn, type CyclePhase } from "./tracking-dates.ts";
import { trackingCopy } from "./tracking-copy.ts";

test("calendar dates stay on local calendar days", () => {
  assert.equal(addDays("2026-11-01", 4), "2026-11-05");
  assert.deepEqual(eachDate("2026-11-01", "2026-11-03"), ["2026-11-01", "2026-11-02", "2026-11-03"]);
  assert.deepEqual(eachDate("2026-11-05", "2026-11-01"), []);
  assert.deepEqual(periodDays("2026-11-20", null, "2026-11-22"), ["2026-11-20", "2026-11-21", "2026-11-22"]);
  assert.deepEqual(periodDays("2026-11-20", "2026-11-21", "2026-11-26"), ["2026-11-20", "2026-11-21"]);
});

test("November 2026 starts on Sunday", () => {
  const cells = monthCells(2026, 10);
  assert.equal(cells.length, 42);
  assert.equal(cells[0].key, "2026-11-01");
  assert.equal(cells[0].inMonth, true);
  assert.equal(cells[30].key, "2026-12-01");
  assert.equal(cells[30].inMonth, false);
});

test("phase days follow the logged bleed and the estimated ovulation day", () => {
  const phase: CyclePhase = {
    id: "follicular",
    estimated: true,
    cycle_start: "2026-03-26",
    bleed_end: "2026-03-29",
    ovulation_date: "2026-04-09",
    next_period_date: "2026-04-23",
  };
  assert.equal(phaseOn("2026-03-26", phase), "menstrual");
  assert.equal(phaseOn("2026-04-02", phase), "follicular");
  assert.equal(phaseOn("2026-04-09", phase), "ovulation");
  assert.equal(phaseOn("2026-04-10", phase), "luteal");
  assert.equal(phaseOn("2026-04-23", phase), null);
  const early: CyclePhase = { ...phase, id: "follicular", estimated: false, cycle_start: "2026-11-24", bleed_end: "2026-11-26", ovulation_date: null, next_period_date: null };
  assert.equal(phaseOn("2026-11-30", early, "2026-11-30"), "follicular");
  assert.equal(phaseOn("2026-12-01", early, "2026-11-30"), null);
});

test("higher pregnancy chance covers the five days before the estimated ovulation day", () => {
  const phase: CyclePhase = {
    id: "ovulation",
    estimated: true,
    cycle_start: "2026-03-26",
    bleed_end: "2026-03-29",
    ovulation_date: "2026-04-09",
    next_period_date: "2026-04-23",
    chance: { id: "highest", window_start: "2026-04-04", window_end: "2026-04-09" },
  };
  assert.equal(chanceOn("2026-04-03", phase), null);
  assert.equal(chanceOn("2026-04-04", phase), "higher");
  assert.equal(chanceOn("2026-04-09", phase), "highest");
  assert.equal(chanceOn("2026-04-10", phase), null);
  assert.equal(chanceOn("2026-04-23", phase), null);
});

test("Bangla copy covers every English tracking label", () => {
  const english = flatten(trackingCopy.en);
  const bangla = flatten(trackingCopy.bn);
  assert.deepEqual(Object.keys(bangla), Object.keys(english));
  for (const key of Object.keys(english)) {
    assert.notEqual(bangla[key], "", key);
  }
});

function flatten(value: unknown, prefix = ""): Record<string, string> {
  if (typeof value === "string") return { [prefix]: value };
  if (Array.isArray(value)) {
    return Object.assign({}, ...value.map((item, index) => flatten(item, `${prefix}.${index}`)));
  }
  if (value && typeof value === "object") {
    return Object.assign(
      {},
      ...Object.entries(value).map(([key, item]) => flatten(item, prefix ? `${prefix}.${key}` : key)),
    );
  }
  return {};
}

test("period dates are rejected before they are saved", () => {
  const today = "2026-11-22";
  assert.equal(periodDateProblem("", "2026-11-20", today), "needStart");
  assert.equal(periodDateProblem("2026-11-23", null, today), "notFuture");
  assert.equal(periodDateProblem("2026-11-20", "2026-11-23", today), "notFuture");
  assert.equal(periodDateProblem("2026-11-20", "2026-11-19", today), "endAfter");
  assert.equal(periodDateProblem("2026-11-20", null, today), null);
  assert.equal(periodDateProblem("2026-11-20", "2026-11-20", today), null);
});
