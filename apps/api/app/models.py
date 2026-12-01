import json
from datetime import date, datetime

from sqlalchemy import Date, DateTime, ForeignKey, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(255))
    display_name: Mapped[str] = mapped_column(String(120))
    locale: Mapped[str] = mapped_column(String(8), default="bn")
    created_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    consents: Mapped[list["ConsentRecord"]] = relationship(back_populates="user")
    cycles: Mapped[list["MenstrualLog"]] = relationship(back_populates="user")
    symptoms: Mapped[list["SymptomEntry"]] = relationship(back_populates="user")


class ConsentRecord(Base):
    __tablename__ = "consent_records"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    user_id: Mapped[str] = mapped_column(ForeignKey("users.id"))
    purpose: Mapped[str] = mapped_column(String(40))
    policy_version: Mapped[str] = mapped_column(String(20))
    granted_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    user: Mapped[User] = relationship(back_populates="consents")


class Article(Base):
    __tablename__ = "knowledge_articles"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    slug: Mapped[str] = mapped_column(String(80), unique=True, index=True)
    title_bn: Mapped[str] = mapped_column(String(200))
    title_en: Mapped[str] = mapped_column(String(200))
    body_bn: Mapped[str] = mapped_column(Text)
    body_en: Mapped[str] = mapped_column(Text)
    topic: Mapped[str] = mapped_column(String(40))
    status: Mapped[str] = mapped_column(String(20), default="draft")
    updated_at: Mapped[datetime] = mapped_column(DateTime, server_default=func.now())

    sources: Mapped[list["ArticleSource"]] = relationship(back_populates="article")


class ArticleSource(Base):
    __tablename__ = "article_sources"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    article_id: Mapped[str] = mapped_column(ForeignKey("knowledge_articles.id"))
    citation: Mapped[str] = mapped_column(String(300))
    url: Mapped[str] = mapped_column(String(400))

    article: Mapped[Article] = relationship(back_populates="sources")


class MenstrualLog(Base):
    __tablename__ = "menstrual_logs"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    user_id: Mapped[str] = mapped_column(ForeignKey("users.id"), index=True)
    start_date: Mapped[date] = mapped_column(Date)
    end_date: Mapped[date | None] = mapped_column(Date, nullable=True)
    flow: Mapped[str] = mapped_column(String(20))
    note: Mapped[str | None] = mapped_column(Text, nullable=True)

    user: Mapped[User] = relationship(back_populates="cycles")


class SymptomEntry(Base):
    __tablename__ = "symptom_entries"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    user_id: Mapped[str] = mapped_column(ForeignKey("users.id"), index=True)
    logged_on: Mapped[date] = mapped_column(Date)
    code: Mapped[str] = mapped_column(String(20))
    severity: Mapped[int] = mapped_column(Integer)
    note: Mapped[str | None] = mapped_column(Text, nullable=True)

    user: Mapped[User] = relationship(back_populates="symptoms")


class Facility(Base):
    __tablename__ = "facilities"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    name: Mapped[str] = mapped_column(String(200))
    facility_type: Mapped[str] = mapped_column(String(40))
    district: Mapped[str] = mapped_column(String(80), index=True)
    address: Mapped[str] = mapped_column(String(300))
    phone: Mapped[str | None] = mapped_column(String(40), nullable=True)
    source: Mapped[str] = mapped_column(String(300))
    verified_at: Mapped[date | None] = mapped_column(Date, nullable=True)


class WarningRule(Base):
    __tablename__ = "warning_rules"

    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    code: Mapped[str] = mapped_column(String(40), unique=True)
    phrases_json: Mapped[str] = mapped_column(Text)
    message_bn: Mapped[str] = mapped_column(Text)
    message_en: Mapped[str] = mapped_column(Text)

    def phrases(self) -> list[str]:
        data = json.loads(self.phrases_json)
        return data if isinstance(data, list) else []
