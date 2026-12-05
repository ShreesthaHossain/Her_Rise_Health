-- Requests for the three support paths.
-- A row is a request. It does not set a price, charge anyone,
-- sign a partnership, or list an organization as a client.
-- partnership_label stays empty until a real agreement is recorded.

create table if not exists public.support_requests (
  id uuid primary key default gen_random_uuid(),
  kind text not null,
  contact_name text not null,
  email text not null,
  organization text,
  note text,
  status text not null default 'received',
  created_at timestamptz not null default now(),
  constraint support_requests_kind_check check (
    kind in ('subscription_interest', 'partnership_inquiry', 'organization_program')
  ),
  constraint support_requests_status_check check (status in ('received')),
  constraint support_requests_name_check check (char_length(contact_name) between 2 and 80),
  constraint support_requests_email_check check (char_length(email) between 5 and 160),
  constraint support_requests_note_check check (note is null or char_length(note) <= 500)
);

alter table public.healthcare_providers
  add column if not exists partnership_label varchar(80);

alter table public.support_requests enable row level security;
