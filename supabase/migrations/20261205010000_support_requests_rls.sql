-- Lock support_requests to the API account connection.
-- Browser clients have no direct policies. The FastAPI account database
-- role bypasses RLS when saving contact and support forms.

alter table public.support_requests enable row level security;
