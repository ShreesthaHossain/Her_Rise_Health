# HerRise Health — architecture and project structure

Checked against the repository folders, Next.js routes, and FastAPI routers on branch `Gaddafi_678`, 1 December 2026. The audit that produced this version is in [audit-2026-12-01.md](audit-2026-12-01.md).

HerRise has two layers. The **frontend** is what a person sees in the browser. The **backend** is the Python API that checks the login and saves records. Supabase holds the login and the Postgres database. An older Vite frontend still exists. It uses a separate SQLite file and is not the live site.

```mermaid
flowchart LR
  subgraph frontend [Frontend]
    next["Next.js live site\napps/next :3000"]
    vite["Vite older demo\napps/web :5173"]
  end
  subgraph backend [Backend]
    api["FastAPI\napps/api :8000"]
  end
  subgraph data [Login and data]
    auth[Supabase Auth]
    pg[Supabase Postgres]
    sqlite[SQLite herrise.db]
  end

  next --> auth
  next --> api
  api --> auth
  api --> pg
  vite --> api
  api --> sqlite
```

The live frontend keeps a Supabase session in the browser and sends that token to the backend as `Authorization: Bearer`. The backend checks the token, then reads and writes Postgres for that user. The Vite frontend sends a cookie instead, and those routes read SQLite.

## Repository

```text
HerRise/
├── apps/
│   ├── next/                 FRONTEND. Live site. Next.js and React. Port 3000.
│   ├── web/                  FRONTEND. Older demo. Vite and React. Port 5173.
│   └── api/                  BACKEND. FastAPI and Python. Port 8000.
├── supabase/
│   └── migrations/           DATABASE. Postgres tables for the live site.
├── docs/                     Reports, this architecture note, and the audit.
├── infra/
│   └── docker-compose.yml    Local Postgres (pgvector image) only. No app services.
└── README.md
```

These stay on one machine and are not committed: `.env`, `.env.local`, `herrise.db`, `apps/api/.venv/`, `node_modules/`, and build output. `Doctors lists/` and `handoff/` are local folders. They are not in the repository.

## Frontend — live site, `apps/next`

Stack: Next.js App Router, React, and Tailwind. English and Bangla. The browser talks to Supabase Auth for sign-in and to the FastAPI backend for records.

```text
apps/next/                                    FRONTEND
├── public/notes/                             Photos on library and Today cards
└── src/
    ├── proxy.ts                              Runs on every page. Refreshes the Supabase session.
    ├── app/
    │   ├── (public)/                         Pages before sign-in
    │   │   ├── page.tsx                      Home
    │   │   ├── about/  features/  support/
    │   │   ├── contact/                      Shown only. Does not send a message.
    │   │   ├── privacy/  terms/  disclaimer/
    │   │   ├── doctors/  doctors/[id]/       Care list and one provider
    │   │   └── health-library/  [slug]/      Public notes and one note
    │   ├── (auth)/                           Sign-in screens
    │   │   ├── login/  register/
    │   │   ├── forgot-password/  reset-password/
    │   │   └── onboarding/
    │   ├── auth/callback/                    Finishes a Supabase email link
    │   ├── (dashboard)/dashboard/            Screens after sign-in
    │   │   ├── page.tsx                      Today and the month calendar
    │   │   ├── period-tracker/  symptoms/
    │   │   ├── mental-wellness/  reminders/
    │   │   ├── health-reports/
    │   │   ├── health-library/  doctors/  doctors/[id]/
    │   │   ├── ai-assistant/
    │   │   ├── profile/  privacy/  settings/
    │   │   └── [module]/                     Fallback title for an unknown module
    │   └── admin/                            users, health-content, research
    ├── components/
    │   ├── auth/                             Register, login, forgot, reset
    │   ├── education/                        Library, doctors, assistant, admin content
    │   ├── tracking/                         Calendar, period, symptoms, wellness, reminders, reports
    │   ├── landing.tsx  public-frame.tsx
    │   └── dashboard-shell.tsx               Today, Calendar, Track, Library, Doctors, Mine
    └── lib/
        ├── supabase/                         Browser, server, and proxy clients for Supabase Auth
        ├── auth/                             Form checks, safe redirects, protected paths
        ├── api/account.ts                    Frontend calls for profile and consent
        ├── education.ts                      Frontend calls for notes, doctors, assistant
        ├── tracking.ts  tracking-dates.ts    Frontend calls and date maths for cycles and symptoms
        ├── copy.ts  tracking-copy.ts         English and Bangla labels
        └── note-thumbs.ts                    Which photo sits on each note
```

`proxy.ts` also reads `/api/v1/users/me` to send a new account to onboarding, and sends a signed-out visitor away from `/dashboard` and `/admin`.

## Frontend — older demo, `apps/web`

Stack: Vite and React. This frontend does not use Supabase. It calls the backend cookie routes and shows SQLite data.

```text
apps/web/src/                                 FRONTEND, older demo
├── App.tsx                                   Routes for the demo
├── api.ts                                    Calls the backend cookie API
├── session.tsx                               Signed-in demo user
├── i18n.ts                                   Bangla and English text
└── pages/
    ├── AuthPage.tsx                          Register and login
    ├── LibraryPages.tsx                      SQLite articles
    ├── RecordPages.tsx                       SQLite cycle log
    └── CarePages.tsx                         SQLite facilities
```

## Backend — `apps/api`

Stack: Python, FastAPI, and SQLAlchemy. One process serves both the live site and the older demo. Live routes check the Supabase token and use Postgres. Older routes use a cookie and SQLite.

```text
apps/api/                                     BACKEND
├── app/
│   ├── main.py                               Starts the API at /api/v1
│   ├── routers/                              HTTP routes the frontends call
│   │   ├── users.py                          /users/me, profile and export
│   │   ├── account.py                        /account/deletion-request and status
│   │   ├── consents.py  preferences.py       /consents, /preferences
│   │   ├── tracking.py                       Cycles, symptoms, wellness, reminders, reports
│   │   ├── education.py                      Notes, bookmarks, doctors, assistant, review
│   │   ├── admin.py                          User list, audit log, completed deletions
│   │   ├── tracker.py                        SHARED. See "Shared tracking paths" below
│   │   ├── auth.py                           OLDER. Cookie register and login
│   │   ├── articles.py                       OLDER. SQLite library
│   │   ├── facilities.py                     OLDER. SQLite care list
│   │   └── chat.py                           OLDER. Phrase matcher
│   ├── dependencies/auth.py                  Identity from the Supabase token, admin check
│   ├── deps.py                               OLDER. Cookie user for the Vite demo
│   ├── services/                             Rules behind the routes
│   │   ├── tracking_service.py  cycle_math.py
│   │   ├── tracking_access.py                Opens Postgres for a bearer request on a shared path
│   │   ├── education_service.py
│   │   ├── education_knowledge.py            Teaching notes, English and Bangla
│   │   ├── education_retrieval.py            Finds note passages for the assistant
│   │   ├── education_safety.py  library_seed.py
│   │   ├── profile_service.py
│   │   ├── identity_admin.py                 Deletes a Supabase Auth user (service role key)
│   │   └── chat_crypto.py                    Encrypts assistant conversations
│   ├── models_account.py                     Postgres account tables
│   ├── models_tracking.py                    Postgres tracking tables
│   ├── models_education.py                   Postgres library and care tables
│   ├── models.py  seed.py                    OLDER. SQLite tables and demo rows
│   ├── account_db.py                         Postgres connection
│   ├── db.py                                 SQLite connection
│   └── core/
│       ├── config.py                         Reads the backend environment
│       ├── supabase_jwt.py                   Checks the frontend login token
│       └── security.py                       OLDER. Password hash and cookie token for the Vite demo
├── data/dhaka_womens_health_directory.json   Source rows for the care seed
├── scripts/seed_dhaka_care.py                Loads verified care rows into Postgres
├── scripts/seed_library.py                   Publishes the 70 teaching notes as library articles
├── tests/                                    Backend tests
└── requirements.txt
```

`herrise.db` is created next to the API on first run. It is not committed, and the Next.js site does not read it.

### Shared tracking paths

`tracker.py` and `tracking.py` both have no prefix. These four paths are defined only in `tracker.py`, and both frontends use them:

- `GET /cycles`, `POST /cycles`, `DELETE /cycles/{id}`, `GET /symptoms`

Each handler checks for a Supabase bearer token first. With one, it calls `tracking_service` on Postgres. Without one, it uses the cookie and SQLite. Every other cycle and symptom route, such as `PATCH /cycles/{id}` and `POST /symptoms`, is in `tracking.py`. A change to listing, adding, or deleting cycles, or to listing symptoms, is made in `tracker.py`.

## Database — Supabase

Supabase is outside the `apps` folders. The frontend uses it for login. The backend uses it for records.

```text
Supabase
├── Auth                                      Login, session, JWT
└── Postgres, created from supabase/migrations/
    ├── 20261122160000_phase2_accounts.sql    Profiles, consent, preferences
    ├── 20261125100000_phase3_tracking.sql    Cycles, symptoms, wellness, reminders
    └── 20261125230000_phase4_education.sql   Notes, doctors, bookmarks, assistant tables
```

Postgres holds profiles, consent, cycle logs, symptoms, wellness check-ins, in-app reminders, published notes, bookmarks, provider records, and assistant conversations. Assistant conversations are stored encrypted. Every table has row level security, and the backend limits each query to the signed-in user.

The phase 4 migration inserts one provider row, the DGHS 16263 national helpline. Clinics and named doctors are loaded by `scripts/seed_dhaka_care.py`.

### Setting up a new Supabase project

1. Run the three migrations in date order, in the SQL editor or with `supabase db push`.
2. Authentication: set the Site URL to `http://localhost:3000` and add `http://localhost:3000/auth/callback` as a redirect URL. While testing, turn off **Confirm email**, because the built-in mailer sends only a few emails an hour.
3. Fill `apps/api/.env` and `apps/next/.env.local` from the `.env.example` files. `ACCOUNT_DATABASE_URL` uses the Session pooler URI with `postgresql+psycopg://` at the start.
4. From `apps/api`, load the content. Both scripts skip rows that already exist:
   - `.venv/Scripts/python.exe -m scripts.seed_library`, for 70 library notes
   - `.venv/Scripts/python.exe -m scripts.seed_dhaka_care`, for 7 verified Dhaka providers
5. Restart the API and the Next.js site. Both read their settings only when they start.

## Which frontend screen calls which backend route

All backend paths start with `/api/v1`.

| Frontend screen | Backend route | Saved in |
|---|---|---|
| Register, login, forgot password, reset | Supabase Auth, from the browser | Supabase Auth |
| Email confirmation | Supabase email link, finished at `/auth/callback` | Supabase Auth |
| Today, period, symptoms, wellness, reminders, reports | `/cycles`, `/symptoms`, `/wellness`, `/reminders`, `/reports` | Postgres |
| Library and bookmarks | `/education/articles` and `/bookmarks` | Postgres |
| Doctors | `/providers` | Postgres |
| Assistant | `/ai/chat` and `/ai/conversations` | Postgres, encrypted |
| Profile, privacy, export | `/users/me`, `/users/me/export`, `/consents` | Postgres |
| Settings | `/preferences` | Postgres |
| Deletion request | `/account/deletion-request`, `/account/deletion-status` | Postgres |
| Admin users and content | `/admin/users`, `/admin/audit`, `/admin/documents`, `/admin/articles`, `/admin/providers` | Postgres |
| Vite register, library, log, care, ask | Cookie routes in `auth.py`, `articles.py`, `tracker.py`, `facilities.py`, `chat.py` | SQLite |

## Built

Frontend: public pages, Today, the period calendar, symptoms, wellness, reminders, reports, library, doctors, assistant, profile, privacy, settings, and admin.

Backend: the matching FastAPI routes, Postgres models, care seed, teaching notes, and token check.

Login: Supabase Auth, with confirmation through the Supabase email link.

## Not done yet

| Gap | Frontend | Backend | Missing |
|---|---|---|---|
| Local confirmation link | No **Verify and continue** button, no `app/api/auth/verification-link/` | No `verification.py`, no `verification_link.py` | Described in an earlier note but not on any branch. Confirmation depends on Supabase email delivery. |
| Email delivery | Register and forgot-password forms | None | A custom mail server in Supabase, so a normal inbox receives the link |
| Contact | `(public)/contact` | No send route | The page does not send a message |
| Payments | Support page copy | No checkout route | No price and no payment |
| Partnerships | Support page copy | No partner records | No signed partner, no named client, no request form |
| Reminders | Reminders screen | Rows saved by `tracking.py` | Nothing is emailed or sent to a phone |
| Assistant | Assistant screen | Answers from published notes | No live model key |
| Clinical review | Notes show sources | `clinician_reviewed` stays false | No clinician has reviewed the articles |
| Booking | Doctor cards link out | Provider rows have a public page URL | A card does not book a visit |
| Extra spreadsheets | Not shown | Not seeded | `Doctors lists/` is not part of the care list |
