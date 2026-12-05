-- Allow general contact messages on the Contact page.
-- A row is still only a saved request. It does not send email by itself.

alter table public.support_requests
  drop constraint if exists support_requests_kind_check;

alter table public.support_requests
  add constraint support_requests_kind_check check (
    kind in (
      'subscription_interest',
      'partnership_inquiry',
      'organization_program',
      'general_inquiry'
    )
  );
