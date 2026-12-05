# HerRise Health — architecture and project structure

Checked against the repository folders, Next.js routes, and FastAPI routers on 1 December 2026.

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

The live frontend keeps a Supabase session in the browser and sends that token to the backend. The backend checks the token, then reads and writes Postgres for that user. The Vite frontend sends a cookie instead, and those routes read SQLite.

## Repository

```text
HerRise/
├── apps/
│   ├── next/                 FRONTEND. Live site. Next.js and React. Port 3000.
│   ├── web/                  FRONTEND. Older demo. Vite and React. Port 5173.
│   └── api/                  BACKEND. FastAPI and Python. Port 8000.
├── supabase/
│   └── migrations/           DATABASE. Postgres tables for the live site.
├── docs/                     Reports and this architecture note.
├── infra/
│   └── docker-compose.yml    Local compose file for running services.
├── Doctors lists/            Spreadsheets. Not loaded by the frontend or the backend.
├── handoff/                  Module zips prepared for teammates.
└── README.md
```

`.env` and `.env.local` stay on this machine. They are not committed.

## Frontend — live site, `apps/next`

Stack: Next.js App Router, React, and Tailwind. English and Bangla. The browser talks to Supabase Auth for sign-in and to the FastAPI backend for records.

```text
apps/next/                                    FRONTEND
├── public/notes/                             Photos on library and Today cards
└── src/
    ├── app/
    │   ├── (public)/                         Pages before sign-in
    │   │   ├── page.tsx                      Home
    │   │   ├── about/  features/  support/
    │   │   ├── contact/                      Saves a general inquiry through the API
    │   │   ├── privacy/  terms/  disclaimer/
    │   │   ├── doctors/                      Care list
    │   │   └── health-library/               Public notes
    │   ├── (auth)/                           Sign-in screens
    │   │   ├── login/  register/
    │   │   ├── forgot-password/  reset-password/
    │   │   └── onboarding/
    │   ├── auth/callback/                    Finishes a Supabase email link
    │   ├── api/auth/verification-link/       Asks the backend for a local confirmation
    │   ├── (dashboard)/dashboard/            Screens after sign-in
    │   │   ├── page.tsx                      Today and the month calendar
    │   │   ├── period-tracker/  symptoms/
    │   │   ├── mental-wellness/  reminders/
    │   │   ├── health-reports/
    │   │   ├── health-library/  doctors/
    │   │   ├── ai-assistant/
    │   │   ├── profile/  privacy/  settings/
    │   └── admin/                            users, health-content, research
    ├── components/
    │   ├── auth/                             Register, login, forgot, reset
    │   ├── education/                        Library, doctors, assistant
    │   ├── tracking/                         Calendar, period, symptoms, wellness, reports
    │   ├── landing.tsx  public-frame.tsx
    │   └── dashboard-shell.tsx               Today, Calendar, Track, Library, Doctors, Mine
    └── lib/
        ├── supabase/                         Frontend client for Supabase Auth
        ├── auth/                             Form checks and safe redirects
        ├── api/account.ts                    Frontend calls for profile and consent
        ├── education.ts                      Frontend calls for notes, doctors, assistant
        ├── tracking.ts                       Frontend calls for cycles and symptoms
        ├── copy.ts                           English and Bangla labels
        └── note-thumbs.ts                    Which photo sits on each note
```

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
│   │   ├── verification.py                   Local confirmation link
│   │   ├── users.py                          Profile and export
│   │   ├── account.py                        Deletion request
│   │   ├── consents.py  preferences.py
│   │   ├── tracking.py                       Cycles, symptoms, wellness, reminders, reports
│   │   ├── education.py                      Notes, bookmarks, doctors, assistant, review
│   │   ├── admin.py                          User list and completed deletions
│   │   ├── auth.py                           OLDER. Cookie register and login
│   │   ├── tracker.py                        OLDER. SQLite cycles
│   │   ├── articles.py                       OLDER. SQLite library
│   │   ├── facilities.py                     OLDER. SQLite care list
│   │   └── chat.py                           OLDER. Phrase matcher
│   ├── services/                             Rules behind the routes
│   │   ├── tracking_service.py  cycle_math.py
│   │   ├── education_service.py
│   │   ├── education_knowledge.py            Teaching notes, English and Bangla
│   │   ├── education_safety.py  library_seed.py
│   │   ├── profile_service.py
│   │   ├── verification_link.py
│   │   └── chat_crypto.py                    Encrypts assistant conversations
│   ├── models_account.py                     Postgres account tables
│   ├── models_tracking.py                    Postgres tracking tables
│   ├── models_education.py                   Postgres library and care tables
│   ├── models.py                             OLDER. SQLite tables
│   ├── account_db.py                         Postgres connection
│   ├── db.py                                 SQLite connection
│   └── core/
│       ├── config.py                         Reads the backend environment
│       ├── supabase_jwt.py                   Checks the frontend login token
│       └── security.py                       OLDER. Password hash for the Vite demo
├── data/dhaka_womens_health_directory.json   Source rows for the care seed
├── scripts/seed_dhaka_care.py                Loads verified care rows into Postgres
├── tests/                                    Backend tests
├── requirements.txt
└── herrise.db                                OLDER. SQLite file. The Next.js site does not read it.
```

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

Postgres holds profiles, consent, cycle logs, symptoms, wellness check-ins, in-app reminders, published notes, bookmarks, provider records, and assistant conversations. Assistant conversations are stored encrypted. The backend limits each query to the signed-in user.

## Which frontend screen calls which backend route

| Frontend screen | Backend route | Saved in |
|---|---|---|
| Register, login, forgot password | Supabase Auth, from the browser | Supabase Auth |
| Verify and continue | `POST /api/v1/auth/verification-link` | Supabase Auth |
| Today, period, symptoms, wellness, reminders, reports | `/api/v1` tracking routes | Postgres |
| Library and bookmarks | `/api/v1/education` and `/api/v1/bookmarks` | Postgres |
| Doctors | `/api/v1/providers` | Postgres |
| Assistant | `/api/v1/ai/chat` | Postgres, encrypted |
| Profile, privacy, export | `/api/v1/me` and consent routes | Postgres |
| Settings | `/api/v1` preferences | Postgres |
| Deletion request | `/api/v1/deletion-request` | Postgres |
| Admin users and content | `/api/v1/admin` and education admin routes | Postgres |
| Vite register, library, log, care, ask | Cookie routes in `auth.py`, `articles.py`, `tracker.py`, `facilities.py`, `chat.py` | SQLite |

On this computer, **Verify and continue** is the confirmation step. The frontend shows the button. The backend prepares the one-time token. The built-in Supabase mailer does not deliver that link to a normal inbox.

## Built

Frontend: public pages, Today, the period calendar, symptoms, wellness, reminders, reports, library, doctors, assistant, profile, privacy, settings, and admin.

Backend: the matching FastAPI routes, Postgres models, care seed, teaching notes, and token check.

Login: Supabase Auth. Confirmation on this computer uses **Verify and continue**.

## Not done yet

| Gap | Frontend | Backend | Missing |
|---|---|---|---|
| Inbox email delivery | Register and forgot-password can still request Supabase mail | Local **Verify and continue** prepares a one-time token on this computer | Optional custom SMTP in Supabase for real inboxes; local demo does not require it |
| Contact | `(public)/contact` | No send route | The page does not send a message |
| Payments | Support page copy | No checkout route | No price and no payment |
| Partnerships | Support page copy | No partner records | No signed partner, no named client, no request form |
| Reminders | Reminders screen | Rows saved by `tracking.py` | Nothing is emailed or sent to a phone |
| Assistant | Assistant screen | Answers from published notes | No live model key |
| Clinical review | Notes show sources | `clinician_reviewed` stays false | No clinician has reviewed the articles |
| Booking | Doctor cards link out | Provider rows have a public page URL | A card does not book a visit |
| Extra spreadsheets | Not shown | Not seeded | `Doctors lists/` is not part of the care list |
