from datetime import date, timedelta
from statistics import mean, pstdev

MIN_INTERVALS = 3
# Ovulation is taught as about 14 days before the next period. This is an estimate, not a test.
LUTEAL_DAYS = 14
# The higher-chance days are taught as the five days before ovulation, plus that day.
FERTILE_DAYS_BEFORE = 5


def unique_starts(starts: list[date]) -> list[date]:
    return sorted(set(starts))


def cycle_lengths(starts: list[date]) -> list[int]:
    ordered = unique_starts(starts)
    return [(ordered[index] - ordered[index - 1]).days for index in range(1, len(ordered))]


def period_durations(spans: list[tuple[date, date | None]]) -> list[int]:
    durations: list[int] = []
    for start, end in spans:
        if end is None or end < start:
            continue
        durations.append((end - start).days + 1)
    return durations


def ranges_overlap(
    start: date,
    end: date | None,
    other_start: date,
    other_end: date | None,
    today: date | None = None,
) -> bool:
    own_end = _span_end(start, end, today)
    their_end = _span_end(other_start, other_end, today)
    return start <= their_end and other_start <= own_end


def _span_end(start: date, end: date | None, today: date | None) -> date:
    if end is not None:
        return end
    if today is not None and today >= start:
        return today
    return start


def _latest_open(spans: list[tuple[date, date | None]], today: date) -> tuple[date, date | None] | None:
    chosen: tuple[date, date | None] | None = None
    for start, end in spans:
        if start > today:
            continue
        if chosen is None or start > chosen[0]:
            chosen = (start, end)
    return chosen


def _chance(today: date, phase_id: str, ovulation: date | None, next_start: date | None) -> dict:
    """Educational pregnancy-chance band. Not a test and not contraception."""
    if ovulation is None:
        return {"id": "lower" if phase_id == "menstrual" else "unplaced", "window_start": None, "window_end": None}
    window_start = ovulation - timedelta(days=FERTILE_DAYS_BEFORE)
    window_end = ovulation
    if next_start is not None and today >= next_start:
        chance_id = "unplaced"
    elif today == ovulation:
        chance_id = "highest"
    elif window_start <= today < ovulation:
        chance_id = "higher"
    else:
        chance_id = "lower"
    return {
        "id": chance_id,
        "window_start": window_start.isoformat(),
        "window_end": window_end.isoformat(),
    }


def cycle_phase(spans: list[tuple[date, date | None]], today: date) -> dict:
    """Place today on the four-phase teaching model using logged period dates.

    Menstrual days are the logged bleed. After bleeding, the days before ovulation
    are the follicular phase. Ovulation and the luteal phase are dated only after
    three gaps between starts, using about 14 days before the next estimated period.
    """
    blank = {
        "id": "unlogged",
        "estimated": False,
        "cycle_start": None,
        "bleed_end": None,
        "ovulation_date": None,
        "next_period_date": None,
        "chance": {"id": "unplaced", "window_start": None, "window_end": None},
    }
    chosen = _latest_open(spans, today)
    if chosen is None:
        return blank
    start, end = chosen
    bleed_end = end if end is not None and end >= start else today
    starts = unique_starts([item_start for item_start, _item_end in spans if item_start <= today])
    lengths = cycle_lengths(starts)
    ovulation: date | None = None
    next_start: date | None = None
    if len(lengths) >= MIN_INTERVALS:
        step = round(mean(lengths))
        if step > LUTEAL_DAYS:
            next_start = start + timedelta(days=step)
            candidate = next_start - timedelta(days=LUTEAL_DAYS)
            if candidate > bleed_end:
                ovulation = candidate
            else:
                next_start = None
    if today <= bleed_end:
        phase_id = "menstrual"
        estimated = False
    elif next_start is not None and today >= next_start:
        phase_id = "due"
        estimated = True
    elif ovulation is not None and today == ovulation:
        phase_id = "ovulation"
        estimated = True
    elif ovulation is not None and today > ovulation:
        phase_id = "luteal"
        estimated = True
    else:
        phase_id = "follicular"
        estimated = ovulation is not None
    return {
        "id": phase_id,
        "estimated": estimated,
        "cycle_start": start.isoformat(),
        "bleed_end": bleed_end.isoformat(),
        "ovulation_date": ovulation.isoformat() if ovulation else None,
        "next_period_date": next_start.isoformat() if next_start else None,
        "chance": _chance(today, phase_id, ovulation, next_start),
    }


PATTERN_MIN_CYCLES, PATTERN_REACH = 3, 7


def symptom_patterns(entries: list[tuple[str, date]], starts: list[date]) -> list[dict]:
    """Counting only: a symptom 'usually' sits about `offset` days from a period start (negative = before),
    shown only when it fell in that +-1 day window in at least 3 different cycles."""
    starts = unique_starts(starts)
    if not starts:
        return []
    by_cat: dict[str, dict[date, list[int]]] = {}
    for category, day in entries:
        nearest = min(starts, key=lambda s: abs((day - s).days))
        offset = (day - nearest).days
        if abs(offset) <= PATTERN_REACH:
            by_cat.setdefault(category, {}).setdefault(nearest, []).append(offset)
    found = []
    for category, cycles in by_cat.items():
        best = None
        for centre in range(-PATTERN_REACH, PATTERN_REACH + 1):
            n = sum(any(abs(o - centre) <= 1 for o in offs) for offs in cycles.values())
            if n >= PATTERN_MIN_CYCLES and (best is None or n > best[1]):
                best = (centre, n)
        if best:
            found.append({"category": category, "offset": best[0], "cycles": best[1]})
    return sorted(found, key=lambda p: -p["cycles"])


SHORT_CYCLE, LONG_CYCLE, LONG_GAP_DAYS, LONG_PERIOD = 21, 35, 90, 10


def doctor_hints(spans: list[tuple[date, date | None]], today: date) -> list[str]:
    """Ids of gentle 'worth telling a doctor' notes. Needs 3 logged cycles; never a diagnosis."""
    starts = unique_starts([start for start, _end in spans])
    if len(starts) < MIN_INTERVALS:
        return []
    recent = cycle_lengths(starts)[-3:]
    hints = []
    if sum(n < SHORT_CYCLE for n in recent) >= 2:
        hints.append("short_cycles")
    if sum(n > LONG_CYCLE for n in recent) >= 2:
        hints.append("long_cycles")
    if (today - starts[-1]).days >= LONG_GAP_DAYS:
        hints.append("long_gap")
    if sum(n > LONG_PERIOD for n in period_durations(spans)[-3:]) >= 2:
        hints.append("long_period")
    return hints


def summarize_cycles(spans: list[tuple[date, date | None]], today: date) -> dict:
    starts = unique_starts([start for start, _end in spans])
    lengths = cycle_lengths(starts)
    durations = period_durations(spans)
    last = starts[-1] if starts else None
    current_day = (today - last).days + 1 if last is not None and today >= last else None
    prediction = None
    note = "An estimate needs at least three recorded gaps between period start dates."
    if len(lengths) >= MIN_INTERVALS and last is not None:
        average = mean(lengths)
        spread = max(lengths) - min(lengths)
        uncertainty = max(2, round(pstdev(lengths)) if len(lengths) > 1 else 2, round(spread / 2))
        center = last + timedelta(days=round(average))
        prediction = {
            "earliest": (center - timedelta(days=uncertainty)).isoformat(),
            "latest": (center + timedelta(days=uncertainty)).isoformat(),
            "uncertainty_days": uncertainty,
            "based_on_cycles": len(lengths),
            "label": (
                "Estimate based on recorded start dates. This is not a recorded period, "
                "a fertility prediction, or contraception advice."
            ),
        }
        note = None
    return {
        "record_count": len(starts),
        "current_cycle_day": current_day,
        "last_period_start": last.isoformat() if last else None,
        "average_cycle_length": round(mean(lengths), 1) if lengths else None,
        "average_period_duration": round(mean(durations), 1) if durations else None,
        "cycle_length_variation": (max(lengths) - min(lengths)) if lengths else None,
        "cycle_lengths": lengths,
        "prediction": prediction,
        "prediction_note": note,
        "doctor_hints": doctor_hints(spans, today),
        "phase": cycle_phase(spans, today),
    }


def reminder_applies(schedule: dict, today: date) -> bool:
    if schedule.get("timezone") != "Asia/Dhaka":
        return False
    if schedule.get("frequency") == "daily":
        return True
    if schedule.get("frequency") == "weekly":
        return today.weekday() == schedule.get("weekday")
    if schedule.get("frequency") == "once":
        return schedule.get("date") == today.isoformat()
    return False
