# HerRise Health

Capstone project, Department of Software Engineering, Daffodil International University.

The app runs locally on SQLite. `infra/docker-compose.yml` is ready for PostgreSQL when Docker is installed.

## API

```bash
cd apps/api
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
.venv\Scripts\python -m uvicorn app.main:app --reload --port 8000
```

`GET /health` returns `{"status": "ok"}`.

## Web (current product)

```bash
cd apps/web
npm install
npm run dev
```

Open http://localhost:5173. This Vite app has the working accounts, library, log, care list, and guided ask tool.

## Web (Phase 1 Next.js foundation)

```bash
cd apps/next
npm install
npm run dev
```

Open http://localhost:3000. The public site and dashboard shell are here. Sign-in uses Supabase Auth. Without the keys below, the forms stay closed and do not invent a session.

Copy `apps/next/.env.example` to `apps/next/.env.local`.

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

Use the publishable key, not the service-role key. In the Supabase dashboard, allow `http://localhost:3000/auth/callback` as a redirect URL.

## Phase 2 accounts

The Vite app keeps its own cookie login and SQLite health log. Phase 2 accounts live in Supabase and are a separate store.

1. Create a Supabase project.
2. Run `supabase/migrations/20261122160000_phase2_accounts.sql` in the SQL editor, or with `supabase db push`. The API does not apply this file on startup.
3. Copy `apps/api/.env.example` into `apps/api/.env` and set `SUPABASE_URL`, `SUPABASE_JWKS_URL`, `SUPABASE_JWT_ISSUER`, and `ACCOUNT_DATABASE_URL`.
4. The issuer is usually `https://<project>.supabase.co/auth/v1`. The JWKS URL is `https://<project>.supabase.co/auth/v1/.well-known/jwks.json`.
5. Set `ACCOUNT_DATABASE_URL` to the Supabase Postgres URI. That connection can bypass row level security, so every profile route also checks the verified user id.
6. Put `SUPABASE_SERVICE_ROLE_KEY` only in the API environment when an operator should be able to finish account deletion. The browser never receives it.

There is no default administrator. After the first user exists, grant admin in SQL:

```sql
insert into public.user_roles (user_id, role)
values ('<auth user uuid>', 'admin');
```

The account export includes the profile, preferences, consent history, and deletion request. It does not include cycle logs or symptom notes from the Vite database. A deletion request stays `requested` until the admin completion route deletes the Auth user and the owned account rows.

Row level security is defined in the migration. Two-user checks for the API are in `apps/api/tests/test_phase2.py`. A live Supabase project is still required before a real person can register.

## Phase 3 tracking

Apply `supabase/migrations/20261125100000_phase3_tracking.sql` after the Phase 2 account migration. The API does not run it on startup.

Signed-in Next.js pages call FastAPI with the Supabase access token:

- `/dashboard` shows only records saved on that account
- `/dashboard/period-tracker` saves period dates, flow, and pain
- `/dashboard/symptoms` saves a symptom journal
- `/dashboard/mental-wellness` saves one daily check-in
- `/dashboard/health-reports` downloads a CSV or a plain PDF for the signed-in user
- `/dashboard/reminders` lists in-app reminders

Estimates stay labeled as estimates. The journal does not diagnose PCOS or any other condition. Reminders are not emailed. The Vite app at port 5173 still uses its own SQLite log; a bearer token is what selects the Phase 3 tables.

The account database must be reachable at `ACCOUNT_DATABASE_URL` before a saved period appears in Supabase. Tests for the calculations and ownership rules use a local SQLite file: `python -m pytest` from `apps/api`.

## Phase 4 education assistant

Apply `supabase/migrations/20261125230000_phase4_education.sql` after Phase 3. The API does not run it on startup.

The Phase 1 library and guided ask tool stay on `/api/v1/articles` and `/api/v1/chat` for the Vite app. Phase 4 uses different paths so those screens are not replaced:

- `POST /api/v1/ai/chat` and `/api/v1/ai/conversations`
- `GET /api/v1/education/articles`
- `GET /api/v1/providers`
- `GET /api/v1/bookmarks`
- admin document, article, provider, evaluation, and safety routes

A language model is used only when `LLM_API_KEY` and `LLM_MODEL` are set. Otherwise a published source is quoted as a stored excerpt. If nothing published matches, the assistant quotes a bundled HerRise educational note. The pack covers periods, pain, heavy bleeding, irregular periods, PMS, PMOS (the May 2026 name for what was called PCOS), endometriosis, adenomyosis, fibroids, menopause and menopause hormone therapy (MHT), early menopause, HPV genotyping, contraception, infections, pregnancy, miscarriage, breastfeeding, postpartum bleeding, and when to seek help, in English and Bangla. Those notes are not clinician-reviewed and they are not copied fact sheets. Questions that match neither source get an abstain reply. Drafts are not retrieved.

Chat text is encrypted with `CHAT_ENCRYPTION_KEY`. Without that key, ordinary answers are not saved. Safety replies can still be returned. Message text is not written onto safety events.

Clinical approval requires the `medical_reviewer` role. An admin can publish only after that approval. The provider directory shows records only after verification, and it has no ratings. No provider or article is seeded.

The safety rules are version `phase4-draft-1`. They have not had a clinician review. Bangladesh emergency guidance uses 999, the national emergency helpline. The evaluation route does not show an accuracy score.

Set `CHAT_ENCRYPTION_KEY` before saving conversations. Leave the model and embedding variables empty until a provider and a vector dimension are chosen. Do not mix embedding dimensions.
