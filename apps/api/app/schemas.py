from datetime import date, datetime

from pydantic import BaseModel, EmailStr, Field


class RegisterIn(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    display_name: str = Field(min_length=1, max_length=120)


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class LocaleIn(BaseModel):
    locale: str = Field(pattern="^(bn|en)$")


class UserOut(BaseModel):
    id: str
    email: EmailStr
    display_name: str
    locale: str


class ConsentIn(BaseModel):
    purpose: str = Field(pattern="^(health_log|ai_assist)$")
    policy_version: str = Field(min_length=1, max_length=20)


class ConsentOut(BaseModel):
    id: str
    purpose: str
    policy_version: str
    granted_at: datetime


class SourceOut(BaseModel):
    citation: str
    url: str


class ArticleOut(BaseModel):
    slug: str
    title_bn: str
    title_en: str
    body_bn: str
    body_en: str
    topic: str
    sources: list[SourceOut]


class ArticleListItem(BaseModel):
    slug: str
    title_bn: str
    title_en: str
    topic: str


class CycleIn(BaseModel):
    start_date: date
    end_date: date | None = None
    flow: str = Field(pattern="^(light|medium|heavy)$")
    note: str | None = None
    symptom_code: str | None = Field(default=None, pattern="^(pain|flow|mood)$")
    severity: int | None = Field(default=None, ge=1, le=3)


class CycleOut(BaseModel):
    id: str
    start_date: date
    end_date: date | None
    flow: str
    note: str | None


class SymptomOut(BaseModel):
    id: str
    logged_on: date
    code: str
    severity: int
    note: str | None


class FacilityOut(BaseModel):
    id: str
    name: str
    facility_type: str
    district: str
    address: str
    phone: str | None
    source: str
    verified_at: date | None


class ChatIn(BaseModel):
    message: str = Field(min_length=1, max_length=1000)


class ChatOut(BaseModel):
    kind: str
    message_bn: str
    message_en: str
