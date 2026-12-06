from datetime import date, timedelta

from app.services.cycle_math import doctor_hints, symptom_patterns, cycle_lengths, cycle_phase, ranges_overlap, reminder_applies, summarize_cycles


def test_cycle_length_is_the_gap_between_starts():
    lengths = cycle_lengths([date(2026, 1, 1), date(2026, 1, 29), date(2026, 3, 2)])
    assert lengths == [28, 32]


def test_duplicate_starts_do_not_create_a_zero_day_cycle():
    assert cycle_lengths([date(2026, 1, 1), date(2026, 1, 1), date(2026, 1, 29)]) == [28]


def test_estimate_waits_for_three_gaps():
    summary = summarize_cycles([(date(2026, 1, 1), date(2026, 1, 5)), (date(2026, 1, 29), date(2026, 2, 2))], date(2026, 2, 10))
    assert summary["prediction"] is None
    assert summary["current_cycle_day"] == 13
    assert summary["average_cycle_length"] == 28
    assert summary["average_period_duration"] == 5


def test_estimate_is_a_window_not_a_single_day():
    spans = [
        (date(2026, 1, 1), date(2026, 1, 4)),
        (date(2026, 1, 29), date(2026, 2, 1)),
        (date(2026, 2, 26), date(2026, 3, 1)),
        (date(2026, 3, 28), date(2026, 3, 31)),
    ]
    summary = summarize_cycles(spans, date(2026, 4, 2))
    assert summary["prediction"]["based_on_cycles"] == 3
    assert summary["prediction"]["earliest"] <= summary["prediction"]["latest"]
    assert "not a recorded period" in summary["prediction"]["label"]


def test_overlap_detects_shared_days_and_ignores_a_gap():
    assert ranges_overlap(date(2026, 1, 1), date(2026, 1, 5), date(2026, 1, 5), date(2026, 1, 6))
    assert not ranges_overlap(date(2026, 1, 1), date(2026, 1, 4), date(2026, 1, 5), date(2026, 1, 8))
    assert ranges_overlap(date(2026, 11, 20), None, date(2026, 11, 24), date(2026, 11, 24), date(2026, 11, 26))
    assert not ranges_overlap(date(2026, 11, 20), None, date(2026, 11, 27), date(2026, 11, 28), date(2026, 11, 26))


def test_logged_bleeding_is_the_menstrual_phase():
    phase = cycle_phase([(date(2026, 11, 24), date(2026, 11, 26))], date(2026, 11, 25))
    assert phase["id"] == "menstrual"
    assert phase["estimated"] is False
    assert phase["bleed_end"] == "2026-11-26"
    assert phase["chance"]["id"] == "lower"
    assert phase["chance"]["window_start"] is None


def test_after_one_period_today_is_follicular_without_an_ovulation_date():
    phase = cycle_phase([(date(2026, 11, 24), date(2026, 11, 26))], date(2026, 11, 30))
    assert phase["id"] == "follicular"
    assert phase["estimated"] is False
    assert phase["ovulation_date"] is None
    assert phase["chance"]["id"] == "unplaced"


def test_open_period_stays_menstrual_through_today():
    phase = cycle_phase([(date(2026, 11, 20), None)], date(2026, 11, 26))
    assert phase["id"] == "menstrual"
    assert phase["bleed_end"] == "2026-11-26"


def test_three_gaps_place_ovulation_about_fourteen_days_before_the_next_period():
    spans = [
        (date(2026, 1, 1), date(2026, 1, 4)),
        (date(2026, 1, 29), date(2026, 2, 1)),
        (date(2026, 2, 26), date(2026, 3, 1)),
        (date(2026, 3, 26), date(2026, 3, 29)),
    ]
    early = cycle_phase(spans, date(2026, 4, 2))
    assert early["id"] == "follicular"
    assert early["chance"]["id"] == "lower"
    approaching = cycle_phase(spans, date(2026, 4, 4))
    assert approaching["chance"]["id"] == "higher"
    assert approaching["chance"]["window_start"] == "2026-04-04"
    assert approaching["chance"]["window_end"] == "2026-04-09"
    ovulation = cycle_phase(spans, date(2026, 4, 9))
    assert ovulation["id"] == "ovulation"
    assert ovulation["ovulation_date"] == "2026-04-09"
    assert ovulation["chance"]["id"] == "highest"
    assert ovulation["estimated"] is True
    assert cycle_phase(spans, date(2026, 4, 10))["id"] == "luteal"
    assert cycle_phase(spans, date(2026, 4, 10))["chance"]["id"] == "lower"
    assert cycle_phase(spans, date(2026, 4, 23))["id"] == "due"
    assert cycle_phase(spans, date(2026, 4, 23))["chance"]["id"] == "unplaced"


def test_no_period_has_no_phase():
    assert cycle_phase([], date(2026, 11, 30))["id"] == "unlogged"
    assert cycle_phase([], date(2026, 11, 30))["chance"]["id"] == "unplaced"


def test_weekly_reminder_uses_the_weekday_only():
    schedule = {"frequency": "weekly", "weekday": 0, "timezone": "Asia/Dhaka", "time": "09:00"}
    assert reminder_applies(schedule, date(2026, 11, 23))
    assert not reminder_applies(schedule, date(2026, 11, 24))
    assert reminder_applies({"frequency": "daily", "timezone": "Asia/Dhaka", "time": "09:00"}, date(2026, 11, 24))
    once = {"frequency": "once", "date": "2026-12-02", "timezone": "Asia/Dhaka", "time": "09:00"}
    assert reminder_applies(once, date(2026, 12, 2))
    assert not reminder_applies(once, date(2026, 12, 3))


def _spans(*starts, days=5):
    return [(s, s + timedelta(days=days - 1)) for s in starts]


def test_no_hints_without_three_cycles():
    assert doctor_hints(_spans(date(2026, 1, 1), date(2026, 1, 15)), date(2026, 6, 1)) == []


def test_short_cycles_hint():
    spans = _spans(date(2026, 1, 1), date(2026, 1, 19), date(2026, 2, 7), date(2026, 2, 27))
    assert doctor_hints(spans, date(2026, 3, 1)) == ["short_cycles"]


def test_long_cycles_hint():
    spans = _spans(date(2026, 1, 1), date(2026, 2, 12), date(2026, 3, 26), date(2026, 5, 8))
    assert doctor_hints(spans, date(2026, 5, 10)) == ["long_cycles"]


def test_one_odd_cycle_is_not_repeated():
    spans = _spans(date(2026, 1, 1), date(2026, 1, 29), date(2026, 2, 26), date(2026, 4, 15))
    assert doctor_hints(spans, date(2026, 4, 20)) == []


def test_no_period_for_90_days_hint():
    spans = _spans(date(2026, 1, 1), date(2026, 1, 29), date(2026, 2, 26))
    assert doctor_hints(spans, date(2026, 5, 27)) == ["long_gap"]
    assert doctor_hints(spans, date(2026, 5, 26)) == []


def test_very_long_period_hint():
    spans = _spans(date(2026, 1, 1), date(2026, 1, 29), date(2026, 2, 26), days=12)
    assert doctor_hints(spans, date(2026, 3, 1)) == ["long_period"]


STARTS = [date(2026, 1, 1), date(2026, 1, 29), date(2026, 2, 26), date(2026, 3, 26)]


def test_pattern_needs_three_cycles():
    two = [("headache", date(2026, 1, 27)), ("headache", date(2026, 2, 24))]
    assert symptom_patterns(two, STARTS) == []


def test_pattern_found_days_before_period():
    three = [("headache", date(2026, 1, 27)), ("headache", date(2026, 2, 24)), ("headache", date(2026, 3, 25))]
    # the 27th is 2 days before the 29th, the 24th is 2 before the 26th, the 25th is 1 before the 26th
    assert symptom_patterns(three, STARTS) == [{"category": "headache", "offset": -2, "cycles": 3}]


def test_two_entries_in_one_cycle_count_once():
    same = [("fatigue", date(2026, 1, 28)), ("fatigue", date(2026, 1, 29)), ("fatigue", date(2026, 2, 26))]
    assert symptom_patterns(same, STARTS) == []
