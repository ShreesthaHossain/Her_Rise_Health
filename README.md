# HerRise Health

HerRise Health is a Bangla-first women's health education and wellness project for adults aged 18 and over. It gives a person a private place to read educational notes, keep their own cycle and wellness records, and look up care services that the team has verified.

It is a Software Engineering capstone at Daffodil International University. It is not a clinic, and it does not diagnose.

## Team

- Shreestha Pallabi Hossain, 232-35-668
- Md. Gaddafi, 232-35-678
- Md. Rafsan, 232-35-676

Mentor: Md. Mahedi Hassan, Lecturer (Senior Scale), Department of Software Engineering.

The product branch on GitHub is `Shreestha_668`. `main` is an earlier snapshot.

## What the product does

The live application is the Next.js site in `apps/next`.

- Public pages explain the project, the library, and the care directory.
- An adult creates an account with email and a password, then keeps a private log.
- The dashboard records period start and end dates, symptoms, a daily check-in, and in-app reminders.
- Reports can be downloaded by the signed-in person as CSV or a plain PDF.
- The library holds educational notes in Bangla and English. Each note says it is education, not a diagnosis, and that a clinician has not reviewed it.
- The assistant answers from those notes and shows the note it used. It refuses diagnosis and medicine questions.
- The care directory lists only records marked verified. It does not invent ratings, prices, or partnerships.

Estimates, including a next period or a cycle phase, stay labeled as estimates. They are calculated from dates the person logged. They are not a hormone test, a fertility test, or contraception.

## What it does not do

- It does not diagnose a condition or tell someone they are ill or well.
- It does not prescribe medicine or give a dose.
- It does not send email or push reminders. Reminders stay inside the app.
- It does not publish a provider, an article, or a rating that the team has not recorded.
- It does not collect survey responses. That step waits for an ethics confirmation.

## Repository layout

| Path | Purpose |
| --- | --- |
| `apps/next` | The product. Next.js, React, and Tailwind. |
| `apps/api` | FastAPI. Accounts, tracking, library, assistant, and the care directory. |
| `apps/web` | An earlier Vite and SQLite demo. It is not the live product. |
| `supabase/migrations` | SQL for accounts, tracking, and education. The API does not apply these on startup. |
| `docs` | Progress notes and the ethics note to the mentor. |
| `infra/docker-compose.yml` | Optional local Postgres. The password in that file is for this local database only. |

## Requirements

- Node.js 20 or newer
- Python 3.11 or newer
- A Supabase project for real sign-in and saved records

Local API tests can use SQLite. A person's real account and health log need the Supabase database.

## Run the API

From `apps/api`:

```bash
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
copy .env.example .env
.venv\Scripts\python -m uvicorn app.main:app --reload --port 8000
```

On macOS or Linux, use `source .venv/bin/activate` and `cp .env.example .env`.

The API is served at `http://127.0.0.1:8000`. Routes are under `/api/v1`. `GET /health` returns `{"status": "ok"}`.

Fill `apps/api/.env` from `.env.example`. Never commit `.env`.

- `SUPABASE_URL`, `SUPABASE_JWKS_URL`, and `SUPABASE_JWT_ISSUER` identify the Supabase project. The issuer is usually `https://<project>.supabase.co/auth/v1`.
- `ACCOUNT_DATABASE_URL` is the Postgres connection for profiles and health records. That connection can bypass row level security, so each route also checks the signed-in user.
- `SUPABASE_SERVICE_ROLE_KEY` stays on the server. It is used only for account deletion and similar operator tasks. Do not put it in the Next.js app or in any `NEXT_PUBLIC_` variable.
- `CHAT_ENCRYPTION_KEY` encrypts saved assistant messages. Leave it empty to refuse saving chat text.
- Leave `LLM_API_KEY` and `LLM_MODEL` empty unless a model provider has been chosen. Without them, the assistant quotes a stored note or declines.

## Run the website

From `apps/next`:

```bash
npm install
copy .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

`apps/next/.env.local` needs only:

```
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

Use the publishable key. In the Supabase dashboard, set the site URL to `http://localhost:3000` and allow `http://localhost:3000/auth/callback`.

Email confirmation stays on. The built-in Supabase mailer delivers only to the project's own team addresses, so a normal inbox needs custom SMTP. While the API is running, local signup can use **Verify and continue** on the register page. That path works on localhost only.

`npm run dev` from the repository root will fail. Start `apps/api` and `apps/next` in two terminals.

## Database setup

Run these files in order in the Supabase SQL editor, or with `supabase db push`. The API does not run them at startup.

1. `supabase/migrations/20261122160000_phase2_accounts.sql`
2. `supabase/migrations/20261125100000_phase3_tracking.sql`
3. `supabase/migrations/20261125230000_phase4_education.sql`
4. `supabase/migrations/20261202010000_support_requests.sql`
5. `supabase/migrations/20261204020000_support_general_inquiry.sql` (needed for the Contact page)

There is no default administrator. After the first account exists, grant the role in SQL:

```sql
insert into public.user_roles (user_id, role)
values ('<auth user uuid>', 'admin');
```

`medical_reviewer` is a separate role. An article is published only after that review. The care directory shows a provider only when `verification_status` is `verified`.

## Tests

From `apps/api`, with `PYTHONPATH` set to that folder:

```bash
.venv\Scripts\python -m pytest
```

The tests cover cycle calculations, account ownership, and the education safety rules. They do not replace a manual check of the signed-in website.

## Older demo

`apps/web` is a Vite app on port 5173 with its own cookie login and SQLite log. It is kept so the earlier care, library, and tracking screens remain in the repository. New work belongs in `apps/next` and `apps/api`.

```bash
cd apps/web
npm install
npm run dev
```

## Privacy

Health records belong to the signed-in account. An export includes the profile, preferences, and consent history for that account. A deletion request stays pending until an administrator completes it. Do not commit `.env`, `.env.local`, database files, or a service-role key.
