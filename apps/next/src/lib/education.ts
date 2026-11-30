export type Citation = {
  document_id: string | null;
  chunk_id?: string | null;
  title: string;
  publisher: string | null;
  source_url: string | null;
  reference: string;
};

export type ChatReply = {
  conversation_id: string | null;
  message_id: string | null;
  response: string;
  language: "bn" | "en";
  response_type: string;
  citations: Citation[];
  safety: {
    level: string;
    requires_professional_care: boolean;
    clinician_reviewed: boolean;
    rule_version: string;
  };
  disclaimer: string;
  llm_configured: boolean;
  saved?: boolean;
};

export type ConversationItem = { id: string; title: string; updated_at: string | null };

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  safety_status: string | null;
  citations: Citation[];
};

export type ArticleCard = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  language: string;
  topic: string;
  reviewed_at: string | null;
  published_at: string | null;
  reading_minutes: number;
};

export type ProviderCard = {
  id: string;
  name: string;
  profession: string | null;
  specialty: string | null;
  facility_name: string | null;
  division: string | null;
  district: string | null;
  area: string | null;
  address: string | null;
  phone: string | null;
  booking_url: string | null;
  female_clinician: boolean | null;
  online_consultation: boolean | null;
  verification_status: string;
  verified_at: string | null;
  verification_source?: string | null;
};

const base = () => process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export async function publicEducation<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(`${base()}/api/v1${path}`, { cache: "no-store" });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}
