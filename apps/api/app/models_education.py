import json
from datetime import date, datetime
from uuid import uuid4

from sqlalchemy import Boolean, Date, DateTime, ForeignKey, Integer, String, Text, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy.types import TypeDecorator

from app.models_account import AccountBase, AccountUuid


class EmbeddingValue(TypeDecorator):
    impl = Text
    cache_ok = True

    def process_bind_param(self, value, dialect):
        if not value:
            return None
        return json.dumps([float(item) for item in value])

    def process_result_value(self, value, dialect):
        if value is None or value == "":
            return None
        if isinstance(value, list):
            return [float(item) for item in value]
        if isinstance(value, str):
            parsed = json.loads(value)
            return [float(item) for item in parsed] if isinstance(parsed, list) else None
        return None


class KnowledgeDocument(AccountBase):
    __tablename__ = "knowledge_documents"

    id: Mapped[str] = mapped_column(AccountUuid, primary_key=True, default=lambda: str(uuid4()))
    title: Mapped[str] = mapped_column(String(160))
    topic: Mapped[str] = mapped_column(String(40))
    publisher: Mapped[str | None] = mapped_column(String(160), nullable=True)
    source_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    language: Mapped[str] = mapped_column(String(8))
    content_type: Mapped[str] = mapped_column(String(40))
    version: Mapped[str] = mapped_column(String(40))
    review_status: Mapped[str] = mapped_column(String(20), default="draft")
    reviewed_by: Mapped[str | None] = mapped_column(AccountUuid, nullable=True)
    reviewed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    source_published_on: Mapped[date | None] = mapped_column(Date, nullable=True)
    is_active: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class KnowledgeChunk(AccountBase):
    __tablename__ = "knowledge_chunks"
    __table_args__ = (UniqueConstraint("document_id", "chunk_index", name="knowledge_chunks_index_unique"),)

    id: Mapped[str] = mapped_column(AccountUuid, primary_key=True, default=lambda: str(uuid4()))
    document_id: Mapped[str] = mapped_column(ForeignKey("knowledge_documents.id", ondelete="CASCADE"), index=True)
    chunk_index: Mapped[int] = mapped_column(Integer)
    chunk_text: Mapped[str] = mapped_column(Text)
    embedding: Mapped[list | None] = mapped_column(EmbeddingValue, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class KnowledgeReview(AccountBase):
    __tablename__ = "knowledge_reviews"

    id: Mapped[str] = mapped_column(AccountUuid, primary_key=True, default=lambda: str(uuid4()))
    document_id: Mapped[str] = mapped_column(ForeignKey("knowledge_documents.id", ondelete="CASCADE"), index=True)
    reviewer_id: Mapped[str] = mapped_column(AccountUuid)
    decision: Mapped[str] = mapped_column(String(20))
    review_notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class HealthArticle(AccountBase):
    __tablename__ = "health_articles"

    id: Mapped[str] = mapped_column(AccountUuid, primary_key=True, default=lambda: str(uuid4()))
    slug: Mapped[str] = mapped_column(String(80), unique=True)
    title: Mapped[str] = mapped_column(String(160))
    summary: Mapped[str] = mapped_column(Text)
    content: Mapped[str] = mapped_column(Text)
    language: Mapped[str] = mapped_column(String(8))
    topic: Mapped[str] = mapped_column(String(40))
    review_status: Mapped[str] = mapped_column(String(20), default="draft")
    reviewed_by: Mapped[str | None] = mapped_column(AccountUuid, nullable=True)
    reviewed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    published_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class ArticleSource(AccountBase):
    __tablename__ = "article_sources"

    id: Mapped[str] = mapped_column(AccountUuid, primary_key=True, default=lambda: str(uuid4()))
    article_id: Mapped[str] = mapped_column(ForeignKey("health_articles.id", ondelete="CASCADE"), index=True)
    source_title: Mapped[str] = mapped_column(String(200))
    source_url: Mapped[str] = mapped_column(Text)
    publisher: Mapped[str | None] = mapped_column(String(160), nullable=True)
    reviewed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)


class ArticleBookmark(AccountBase):
    __tablename__ = "article_bookmarks"
    __table_args__ = (UniqueConstraint("user_id", "article_id", name="article_bookmarks_unique"),)

    id: Mapped[str] = mapped_column(AccountUuid, primary_key=True, default=lambda: str(uuid4()))
    user_id: Mapped[str] = mapped_column(AccountUuid, index=True)
    article_id: Mapped[str] = mapped_column(ForeignKey("health_articles.id", ondelete="CASCADE"), index=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class HealthcareProvider(AccountBase):
    __tablename__ = "healthcare_providers"

    id: Mapped[str] = mapped_column(AccountUuid, primary_key=True, default=lambda: str(uuid4()))
    name: Mapped[str] = mapped_column(String(160))
    profession: Mapped[str | None] = mapped_column(String(80), nullable=True)
    specialty: Mapped[str | None] = mapped_column(String(40), nullable=True)
    facility_name: Mapped[str | None] = mapped_column(String(160), nullable=True)
    division: Mapped[str | None] = mapped_column(String(40), nullable=True)
    district: Mapped[str | None] = mapped_column(String(80), nullable=True)
    area: Mapped[str | None] = mapped_column(String(80), nullable=True)
    address: Mapped[str | None] = mapped_column(Text, nullable=True)
    phone: Mapped[str | None] = mapped_column(String(40), nullable=True)
    booking_url: Mapped[str | None] = mapped_column(Text, nullable=True)
    female_clinician: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    online_consultation: Mapped[bool | None] = mapped_column(Boolean, nullable=True)
    partnership_label: Mapped[str | None] = mapped_column(String(80), nullable=True)
    verification_status: Mapped[str] = mapped_column(String(20), default="unverified")
    verification_source: Mapped[str | None] = mapped_column(Text, nullable=True)
    verified_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class ChatConversation(AccountBase):
    __tablename__ = "chat_conversations"

    id: Mapped[str] = mapped_column(AccountUuid, primary_key=True, default=lambda: str(uuid4()))
    user_id: Mapped[str] = mapped_column(AccountUuid, index=True)
    title: Mapped[str] = mapped_column(String(80))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class ChatMessage(AccountBase):
    __tablename__ = "chat_messages"

    id: Mapped[str] = mapped_column(AccountUuid, primary_key=True, default=lambda: str(uuid4()))
    conversation_id: Mapped[str] = mapped_column(ForeignKey("chat_conversations.id", ondelete="CASCADE"), index=True)
    role: Mapped[str] = mapped_column(String(16))
    encrypted_content: Mapped[str] = mapped_column(Text)
    safety_status: Mapped[str | None] = mapped_column(String(40), nullable=True)
    language: Mapped[str | None] = mapped_column(String(8), nullable=True)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class ChatCitation(AccountBase):
    __tablename__ = "chat_citations"

    id: Mapped[str] = mapped_column(AccountUuid, primary_key=True, default=lambda: str(uuid4()))
    message_id: Mapped[str] = mapped_column(ForeignKey("chat_messages.id", ondelete="CASCADE"), index=True)
    document_id: Mapped[str | None] = mapped_column(AccountUuid, nullable=True)
    chunk_id: Mapped[str | None] = mapped_column(AccountUuid, nullable=True)
    citation_label: Mapped[str] = mapped_column(String(200))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())


class SafetyEvent(AccountBase):
    __tablename__ = "safety_events"

    id: Mapped[str] = mapped_column(AccountUuid, primary_key=True, default=lambda: str(uuid4()))
    user_id: Mapped[str | None] = mapped_column(AccountUuid, nullable=True, index=True)
    conversation_id: Mapped[str | None] = mapped_column(AccountUuid, nullable=True)
    event_type: Mapped[str] = mapped_column(String(40))
    severity: Mapped[str] = mapped_column(String(16))
    rule_version: Mapped[str] = mapped_column(String(40))
    status: Mapped[str] = mapped_column(String(40))
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    reviewed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
