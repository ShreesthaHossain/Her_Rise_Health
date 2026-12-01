-- HerRise Health Phase 4 education, assistant, and directory tables.
-- Apply in the Supabase SQL editor after the Phase 3 migration.
-- The API does not run this file on startup.
-- The only directory row is the official DGHS Shasthyo Batayon helpline.
-- No private clinics, clinician names, ratings, or article bodies are inserted.
--
-- Embeddings are JSON, not a pgvector column. A vector index needs the
-- chosen embedding model's dimension. That index is not created here,
-- because a guessed dimension would mix incompatible vectors.

alter table public.user_roles drop constraint if exists user_roles_role_check;
alter table public.user_roles add constraint user_roles_role_check
  check (role in ('member', 'admin', 'content_editor', 'medical_reviewer', 'researcher'));

alter table public.consent_records drop constraint if exists consent_type_check;
alter table public.consent_records add constraint consent_type_check
  check (consent_type in ('terms', 'medical_disclaimer', 'optional_processing', 'age_eligibility', 'ai_education'));

create table if not exists public.knowledge_documents (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  topic text not null,
  publisher text,
  source_url text,
  language text not null,
  content_type text not null,
  version text not null,
  review_status text not null default 'draft',
  reviewed_by uuid references auth.users (id) on delete set null,
  reviewed_at timestamptz,
  source_published_on date,
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint knowledge_documents_language_check check (language in ('bn', 'en')),
  constraint knowledge_documents_status_check check (
    review_status in ('draft', 'review_pending', 'approved', 'published', 'archived', 'rejected')
  ),
  constraint knowledge_documents_title_check check (char_length(title) between 3 and 160)
);

create index if not exists knowledge_documents_status_idx
  on public.knowledge_documents (review_status, is_active, language);

create table if not exists public.knowledge_chunks (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.knowledge_documents (id) on delete cascade,
  chunk_index integer not null,
  chunk_text text not null,
  embedding jsonb,
  created_at timestamptz not null default now(),
  constraint knowledge_chunks_index_unique unique (document_id, chunk_index),
  constraint knowledge_chunks_index_check check (chunk_index >= 0)
);

create index if not exists knowledge_chunks_document_idx on public.knowledge_chunks (document_id);

create table if not exists public.knowledge_reviews (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.knowledge_documents (id) on delete cascade,
  reviewer_id uuid not null references auth.users (id) on delete restrict,
  decision text not null,
  review_notes text,
  created_at timestamptz not null default now(),
  constraint knowledge_reviews_decision_check check (decision in ('approved', 'rejected'))
);

create table if not exists public.health_articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  summary text not null,
  content text not null,
  language text not null,
  topic text not null,
  review_status text not null default 'draft',
  reviewed_by uuid references auth.users (id) on delete set null,
  reviewed_at timestamptz,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint health_articles_language_check check (language in ('bn', 'en')),
  constraint health_articles_status_check check (
    review_status in ('draft', 'review_pending', 'approved', 'published', 'archived', 'rejected')
  ),
  constraint health_articles_slug_check check (slug ~ '^[a-z0-9-]{3,80}$')
);

create index if not exists health_articles_status_idx
  on public.health_articles (review_status, language, topic);

create table if not exists public.article_sources (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null references public.health_articles (id) on delete cascade,
  source_title text not null,
  source_url text not null,
  publisher text,
  reviewed_at timestamptz
);

create table if not exists public.article_bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  article_id uuid not null references public.health_articles (id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint article_bookmarks_unique unique (user_id, article_id)
);

create index if not exists article_bookmarks_user_idx on public.article_bookmarks (user_id);

create table if not exists public.healthcare_providers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  profession text,
  specialty text,
  facility_name text,
  division text,
  district text,
  area text,
  address text,
  phone text,
  booking_url text,
  female_clinician boolean,
  online_consultation boolean,
  verification_status text not null default 'unverified',
  verification_source text,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint healthcare_providers_status_check check (
    verification_status in ('unverified', 'pending', 'verified', 'rejected')
  ),
  constraint healthcare_providers_specialty_check check (
    specialty is null or specialty in (
      'gynecology', 'obstetrics', 'general_medicine', 'nutrition', 'mental_health', 'other'
    )
  )
);

create index if not exists healthcare_providers_search_idx
  on public.healthcare_providers (verification_status, division, district, specialty);

create table if not exists public.chat_conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chat_conversations_title_check check (char_length(title) between 1 and 80)
);

create index if not exists chat_conversations_user_idx
  on public.chat_conversations (user_id, updated_at desc);

create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.chat_conversations (id) on delete cascade,
  role text not null,
  encrypted_content text not null,
  safety_status text,
  language text,
  created_at timestamptz not null default now(),
  constraint chat_messages_role_check check (role in ('user', 'assistant'))
);

create index if not exists chat_messages_conversation_idx
  on public.chat_messages (conversation_id, created_at);

create table if not exists public.chat_citations (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references public.chat_messages (id) on delete cascade,
  document_id uuid references public.knowledge_documents (id) on delete set null,
  chunk_id uuid references public.knowledge_chunks (id) on delete set null,
  citation_label text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.safety_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  conversation_id uuid,
  event_type text not null,
  severity text not null,
  rule_version text not null,
  status text not null,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  constraint safety_events_severity_check check (severity in ('low', 'medium', 'high'))
);

create index if not exists safety_events_created_idx on public.safety_events (created_at desc);

alter table public.knowledge_documents enable row level security;
alter table public.knowledge_chunks enable row level security;
alter table public.knowledge_reviews enable row level security;
alter table public.health_articles enable row level security;
alter table public.article_sources enable row level security;
alter table public.article_bookmarks enable row level security;
alter table public.healthcare_providers enable row level security;
alter table public.chat_conversations enable row level security;
alter table public.chat_messages enable row level security;
alter table public.chat_citations enable row level security;
alter table public.safety_events enable row level security;

revoke all on public.knowledge_documents from anon, authenticated;
revoke all on public.knowledge_chunks from anon, authenticated;
revoke all on public.knowledge_reviews from anon, authenticated;
revoke all on public.health_articles from anon, authenticated;
revoke all on public.article_sources from anon, authenticated;
revoke all on public.article_bookmarks from anon, authenticated;
revoke all on public.healthcare_providers from anon, authenticated;
revoke all on public.chat_conversations from anon, authenticated;
revoke all on public.chat_messages from anon, authenticated;
revoke all on public.chat_citations from anon, authenticated;
revoke all on public.safety_events from anon, authenticated;

grant select on public.health_articles to anon, authenticated;
grant select on public.article_sources to anon, authenticated;
grant select on public.healthcare_providers to anon, authenticated;
grant select, insert, delete on public.article_bookmarks to authenticated;
grant select, insert, update, delete on public.chat_conversations to authenticated;
grant select, insert, delete on public.chat_messages to authenticated;
grant select on public.chat_citations to authenticated;

drop policy if exists health_articles_published on public.health_articles;
create policy health_articles_published on public.health_articles
for select to anon, authenticated
using (review_status = 'published');

drop policy if exists article_sources_published on public.article_sources;
create policy article_sources_published on public.article_sources
for select to anon, authenticated
using (
  exists (
    select 1 from public.health_articles
    where health_articles.id = article_sources.article_id
      and health_articles.review_status = 'published'
  )
);

drop policy if exists providers_verified_only on public.healthcare_providers;
create policy providers_verified_only on public.healthcare_providers
for select to anon, authenticated
using (verification_status = 'verified');

drop policy if exists bookmarks_own on public.article_bookmarks;
create policy bookmarks_own on public.article_bookmarks
for all to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists chat_conversations_own on public.chat_conversations;
create policy chat_conversations_own on public.chat_conversations
for all to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists chat_messages_own on public.chat_messages;
create policy chat_messages_own on public.chat_messages
for all to authenticated
using (
  exists (
    select 1 from public.chat_conversations
    where chat_conversations.id = chat_messages.conversation_id
      and chat_conversations.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.chat_conversations
    where chat_conversations.id = chat_messages.conversation_id
      and chat_conversations.user_id = auth.uid()
  )
);

drop policy if exists chat_citations_own on public.chat_citations;
create policy chat_citations_own on public.chat_citations
for select to authenticated
using (
  exists (
    select 1
    from public.chat_messages
    join public.chat_conversations on chat_conversations.id = chat_messages.conversation_id
    where chat_messages.id = chat_citations.message_id
      and chat_conversations.user_id = auth.uid()
  )
);

insert into public.healthcare_providers (
  name,
  profession,
  specialty,
  facility_name,
  division,
  district,
  area,
  address,
  phone,
  booking_url,
  female_clinician,
  online_consultation,
  verification_status,
  verification_source,
  verified_at
)
select
  'Shasthyo Batayon (স্বাস্থ্য বাতায়ন)',
  'National health helpline',
  'other',
  'Directorate General of Health Services',
  'Dhaka',
  'Dhaka',
  'National',
  'MIS, Directorate General of Health Services, Ministry of Health and Family Welfare',
  '16263',
  'https://16263.dghs.gov.bd/',
  null,
  true,
  'verified',
  'https://16263.dghs.gov.bd/ — official DGHS health window. Call 16263 any time for health information or to speak with a doctor. This is not a private clinic.',
  timestamptz '2026-11-27 00:00:00+06'
where not exists (
  select 1 from public.healthcare_providers where phone = '16263'
);
