from datetime import date

from app.services.cycle_math import cycle_lengths, cycle_phase, ranges_overlap, reminder_applies, summarize_cycles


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
