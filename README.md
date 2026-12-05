# HerRise Health

Bangla-first women’s health education and private wellness logging for adults (18+).

HerRise helps a person read plain-language educational notes, keep a private cycle and wellness log, and browse care services the team has verified. It is a Software Engineering capstone at **Daffodil International University**. It is **not** a clinic and does **not** diagnose, prescribe, or replace a clinician.

**Repository:** [ShreesthaHossain/Her_Rise_Health](https://github.com/ShreesthaHossain/Her_Rise_Health)  
**Mentor:** Md. Mahedi Hassan, Lecturer (Senior Scale), Department of Software Engineering

---

## Team

| Name | ID | Primary module |
| --- | --- | --- |
| Shreestha Pallabi Hossain | 232-35-668 | Live product (`apps/next`), API integration, education UX |
| Md. Gaddafi | 232-35-678 | Cycle & symptom tracking, tests, quality |
| Md. Rafsan | 232-35-676 | Vite library & care demo |

**Active product branch:** `Shreestha_668`  
**Default branch `main`:** earlier snapshot — merge from `Shreestha_668` when the team is ready for handoff.

---

## Features

### Live product (`apps/next` + `apps/api`)

- Public site: landing, features, health library, care directory, support, contact
- Account access with Supabase (email + password); private logs for the signed-in user
- Period tracking with editable start/end dates, calendar preview, and cycle-phase education
- Symptoms, daily wellness check-ins, and in-app reminders
- Educational library in Bangla and English (notes are education only; not clinician-reviewed)
- Ask AI answers from stored notes with citations; refuses diagnosis and medicine dosing
- Verified care directory only — no invented ratings, prices, or partnerships
- CSV / plain PDF exports for the signed-in person
- Contact inquiries saved through the support-requests API

### Graded demo (`apps/web`)

Earlier Vite + SQLite demo used for assessment paths (auth, library, cycle log, care list). New product work belongs in `apps/next` and `apps/api`.

### Estimates (important)

Next-period windows and cycle phases are **estimates from logged dates**. They are not hormone tests, fertility tests, or contraception.

---

## What HerRise does not do

- Diagnose illness or declare someone “well” or “ill”
- Prescribe medicine or give dosages
- Send email or push notifications (reminders stay in-app)
- Publish unverified providers, articles, or ratings
- Collect research surveys until ethics confirmation is in place

---

## Repository layout

| Path | Purpose |
| --- | --- |
| `apps/next` | Live product — Next.js, React, Tailwind |
| `apps/api` | FastAPI — accounts, tracking, library, assistant, care directory |
| `apps/web` | Vite graded demo (SQLite / cookie session) |
| `supabase/migrations` | SQL for accounts, tracking, education, support |
| `docs` | Progress notes, test plan, ethics materials |
| `infra/docker-compose.yml` | Optional local Postgres |

---

## Requirements

- Node.js **20+**
- Python **3.11+**
- A **Supabase** project for real sign-in and saved health records

API unit tests may use SQLite. Real accounts and health logs need Supabase Postgres.

---

## Quick start

Run the API and the Next.js site in **two terminals**. Do not run `npm run dev` from the repository root alone.

### 1. API (`apps/api`)

```bash
cd apps/api
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
copy .env.example .env
.venv\Scripts\python -m uvicorn app.main:app --reload --port 8000
```

On macOS/Linux: `source .venv/bin/activate` and `cp .env.example .env`.

- API: `http://127.0.0.1:8000`
- Routes: `/api/v1`
- Health: `GET /health` → `{"status":"ok"}`

Fill `apps/api/.env` from `.env.example`. **Never commit `.env`.**

| Variable | Role |
| --- | --- |
| `SUPABASE_URL`, `SUPABASE_JWKS_URL`, `SUPABASE_JWT_ISSUER` | Supabase project identity |
| `ACCOUNT_DATABASE_URL` | Postgres for profiles and health records |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only — deletion / operator tasks; never `NEXT_PUBLIC_*` |
| `CHAT_ENCRYPTION_KEY` | Encrypts saved assistant messages (empty = do not save chat text) |
| `LLM_API_KEY` / `LLM_MODEL` | Optional; without them the assistant quotes stored notes or declines |

### 2. Website (`apps/next`)

```bash
cd apps/next
npm install
copy .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

`apps/next/.env.local` needs:

```
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

In Supabase, set Site URL to `http://localhost:3000` and allow `http://localhost:3000/auth/callback`.

Email confirmation stays on. For local development, **Verify and continue** on the register page works on localhost while the API is running.

### 3. Graded Vite demo (optional)

```bash
cd apps/web
npm install
npm run dev
```

Typically `http://127.0.0.1:5173`.

#### Demo: Library and Care

1. Start the API first, on port 8000 (see [API](#1-api-appsapi) above). Library and Care need no Supabase settings. A log line saying the account database is not reachable is expected without them.
2. In a second terminal, run the Vite commands above.
3. Open the Library at `http://127.0.0.1:5173/articles`. The seed data has one published article. Search for a word that is not in a title to see the empty state.
4. Open Care at `http://127.0.0.1:5173/facilities`. It starts with the Dhaka listings from the seed data, which are not verified. Search for another district to see the empty state, then choose **Show all listings**.

To see the error state and its retry button, stop the API, reload either page, start the API again, and retry. The demo opens in Bangla; use **English** in the sidebar to switch.

---

## Database migrations

Apply these in order in the Supabase SQL editor (or `supabase db push`). The API does **not** apply them on startup.

1. `supabase/migrations/20261122160000_phase2_accounts.sql`
2. `supabase/migrations/20261125100000_phase3_tracking.sql`
3. `supabase/migrations/20261125230000_phase4_education.sql`
4. `supabase/migrations/20261202010000_support_requests.sql`
5. `supabase/migrations/20261204020000_support_general_inquiry.sql`

There is no default administrator. After the first account exists:

```sql
insert into public.user_roles (user_id, role)
values ('<auth user uuid>', 'admin');
```

`medical_reviewer` is a separate role for article publication. Care listings appear only when `verification_status` is `verified`.

---

## Tests

```bash
cd apps/api
.venv\Scripts\python -m pytest
```

Set `PYTHONPATH` to `apps/api` if needed. Tests cover cycle math, ownership, and education safety rules. They do not replace a manual signed-in UI check.

Additional frontend checks (Vitest / Playwright) live under `apps/next` and `apps/web` where configured — see `docs/TEST_PLAN.md`.

---

## Branch workflow

| Branch | Role |
| --- | --- |
| `Shreestha_668` | Current integrated product |
| `Gaddafi_678` | Cycle / symptoms / quality work (merged via PR into product branch) |
| `Rafsan_676` | Library / care Vite demo work |
| `main` | Earlier baseline; update from `Shreestha_668` at handoff |

Teammate pull requests should target **`Shreestha_668`**, not `main`, until the team agrees on a final merge.

Do not commit secrets, zip dumps, or duplicate folders such as `Rafsan_676-files/` or local `.claude/` settings (ignored in `.gitignore`).

---

## Privacy and safety

- Health records belong to the signed-in account.
- Exports include that account’s profile, preferences, and consent history.
- Deletion requests stay pending until an administrator completes them.
- Never commit `.env`, `.env.local`, database files, or a service-role key.
- Educational content and cycle estimates are not medical advice.

---

## License / academic use

Capstone coursework at Daffodil International University. Use and redistribution outside the course should follow department and mentor guidance.
