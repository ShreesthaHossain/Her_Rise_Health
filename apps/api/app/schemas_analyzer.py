from typing import Literal

from pydantic import BaseModel


class LabResult(BaseModel):
    name: str
    value: float | None = None
    unit: str | None = None
    ref_low: float | None = None
    ref_high: float | None = None
    flag: Literal["high", "low", "normal", "unknown"] = "unknown"
    note: str | None = None


class Medicine(BaseModel):
    name: str
    dose: str | None = None
    schedule: str | None = None
    duration: str | None = None
    unclear: bool = False


class AnalyzeOut(BaseModel):
    kind: Literal["lab_report", "prescription"]
    language: Literal["bn", "en"]
    labs: list[LabResult] = []
    medicines: list[Medicine] = []
    summary: str
    disclaimer: str
