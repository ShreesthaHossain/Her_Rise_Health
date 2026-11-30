from datetime import date, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, HttpUrl

Language = Literal["bn", "en"]
Topic = Literal[
    "menstrual_health",
    "pcos_awareness",
    "anemia_awareness",
    "reproductive_health",
    "breast_health",
    "nutrition",
    "mental_wellness",
    "pregnancy_education",
    "general_womens_health",
    "healthcare_access",
]
ContentType = Literal["article", "guideline_summary", "factsheet"]
Specialty = Literal["gynecology", "obstetrics", "general_medicine", "nutrition", "mental_health", "other"]
Division = Literal["Barishal", "Chattogram", "Dhaka", "Khulna", "Mymensingh", "Rajshahi", "Rangpur", "Sylhet"]


class ChatIn(BaseModel):
    model_config = ConfigDict(extra="forbid")

    message: str = Field(min_length=1, max_length=2000)
    language: Language | None = None
    conversation_id: str | None = None


class ConversationRename(BaseModel):
    model_config = ConfigDict(extra="forbid")

    title: str = Field(min_length=1, max_length=80)


class SourceIn(BaseModel):
    model_config = ConfigDict(extra="forbid")

    source_title: str = Field(min_length=3, max_length=200)
    source_url: HttpUrl
    publisher: str = Field(min_length=2, max_length=160)


class DocumentIn(BaseModel):
    model_config = ConfigDict(extra="forbid")

    title: str = Field(min_length=3, max_length=160)
    topic: Topic
    publisher: str = Field(min_length=2, max_length=160)
    source_url: HttpUrl
    language: Language
    content_type: ContentType
    version: str = Field(min_length=1, max_length=40)
    text: str = Field(min_length=40, max_length=20000)
    source_published_on: date | None = None


class ReviewIn(BaseModel):
    model_config = ConfigDict(extra="forbid")

    review_notes: str | None = Field(default=None, max_length=2000)


class RejectIn(BaseModel):
    model_config = ConfigDict(extra="forbid")

    review_notes: str = Field(min_length=3, max_length=2000)


class ArticleIn(BaseModel):
    model_config = ConfigDict(extra="forbid")

    slug: str = Field(pattern=r"^[a-z0-9-]{3,80}$")
    title: str = Field(min_length=3, max_length=160)
    summary: str = Field(min_length=10, max_length=400)
    content: str = Field(min_length=40, max_length=20000)
    language: Language
    topic: Topic
    sources: list[SourceIn] = Field(min_length=1, max_length=8)


class BookmarkIn(BaseModel):
    model_config = ConfigDict(extra="forbid")

    article_id: str = Field(min_length=8, max_length=36)


class ProviderIn(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: str = Field(min_length=3, max_length=160)
    profession: str | None = Field(default=None, max_length=80)
    specialty: Specialty | None = None
    facility_name: str | None = Field(default=None, max_length=160)
    division: Division | None = None
    district: str | None = Field(default=None, max_length=80)
    area: str | None = Field(default=None, max_length=80)
    address: str | None = Field(default=None, max_length=300)
    phone: str | None = Field(default=None, max_length=40)
    booking_url: HttpUrl | None = None
    female_clinician: bool | None = None
    online_consultation: bool | None = None


class ProviderPatch(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: str | None = Field(default=None, min_length=3, max_length=160)
    profession: str | None = Field(default=None, max_length=80)
    specialty: Specialty | None = None
    facility_name: str | None = Field(default=None, max_length=160)
    division: Division | None = None
    district: str | None = Field(default=None, max_length=80)
    area: str | None = Field(default=None, max_length=80)
    address: str | None = Field(default=None, max_length=300)
    phone: str | None = Field(default=None, max_length=40)
    booking_url: HttpUrl | None = None
    female_clinician: bool | None = None
    online_consultation: bool | None = None


class VerifyIn(BaseModel):
    model_config = ConfigDict(extra="forbid")

    verification_source: str = Field(min_length=12, max_length=300)
    verification_status: Literal["verified", "rejected", "pending"]


class CitationOut(BaseModel):
    document_id: str
    chunk_id: str | None = None
    title: str
    publisher: str | None = None
    source_url: str | None = None
    reference: str


class SafetyOut(BaseModel):
    level: str
    requires_professional_care: bool
    clinician_reviewed: bool
    rule_version: str


class ChatOut(BaseModel):
    conversation_id: str | None
    message_id: str | None
    response: str
    language: Language
    response_type: str
    citations: list[CitationOut]
    safety: SafetyOut
    disclaimer: str
    llm_configured: bool
    saved: bool = True
