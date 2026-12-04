# HerRise Health — team progress report

Department of Software Engineering, Daffodil International University  
Capstone project  
Date checked: 5 December 2026

| Name | ID | GitHub evidence |
|---|---|---|
| Shreestha Pallabi Hossain | 232-35-668 | Commits on `Shreestha_668` through `fb8e0b7` (product work + integrated Gaddafi test/a11y cherry-pick). |
| Md. Gaddafi | 232-35-678 | Own commit `850a03e` on `origin/Gaddafi_678`. PR #4 must **not** merge as-is (would drop Shreestha work). Test/a11y pieces cherry-picked onto `Shreestha_668` as `fb8e0b7`. He still needs own-account commits for marks. |
| Md. Rafsan | 232-35-676 | One commit, `888f86c`, on `origin/Rafsan_676`. It is not in the history of `Shreestha_668`. |

Mentor: Md. Mahedi Hassan  
Repository: https://github.com/ShreesthaHossain/Her_Rise_Health.git

This file is the **team** working status. It is not an individual contribution report. Each student still has to write that report in their own words, and each student still has to commit the module they will defend.

---

## 1. Project snapshot

HerRise is a Bangla-first women’s health education and private logging project for adults in Bangladesh. It does not diagnose, prescribe, or sell medical advice.

The repository has two frontends and one API:

| Layer | Path | Port | Role |
|---|---|---|---|
| Graded demo frontend | `apps/web` (Vite) | 5173 | Assessment demo: auth + library + cycle log + care list on SQLite |
| Live product frontend | `apps/next` (Next.js) | 3000 | Full product: Supabase auth, tracking dashboard, library, doctors, support |
| Backend | `apps/api` (FastAPI) | 8000 | Serves both frontends under `/api/v1` |
| Account database | Supabase Postgres | — | Profiles, tracking, education, support requests |
| Demo database | `apps/api/herrise.db` (SQLite) | — | Vite cookie-session demo only |

**Overall progress (working estimate)**

| Area | Progress | Notes |
|---|---|---|
| Vite graded demo | ~100% for required features | API + browser verified; CORS fixed |
| Next.js product | ~90% | Main flows + signed-in period path verified; polish left |
| FastAPI backend | ~95% | Dual routes + CI + RLS coverage tests; SMTP/ops optional |
| Database / migrations | Ready on this machine | Other machines must apply migrations (incl. support RLS) |
| GitHub (`Shreestha_668`) | Synced | Pushed through `fb8e0b7` |
| Professional production bar | Not yet | CI added; no public host; SMTP optional |
| Assessment / team process | Partial | Own teammate commits + individual reports still required |

---

## 2. What works today (verified on this machine)

### 2.1 API health

- `GET /health` returns `{"status":"ok"}`.
- FastAPI runs at `http://127.0.0.1:8000`.

### 2.2 Graded Vite path (compulsory demo)

These succeeded against SQLite cookie auth:

| Check | Result |
|---|---|
| Bad email / short password on register | HTTP 422 |
| New account registration | HTTP 201; password hashed with Argon2; no hardcoded login |
| Library search `menstrual` | Returns “Menstrual health: what to know” |
| Article detail | Readable from SQLite |
| Dhaka facilities | Rows returned; phones stay empty until verified |
| Cycle create (start, end, flow, symptom) | HTTP 201 and listable for that user |

Vite is bound to `127.0.0.1:5173` so Windows can open it reliably.

### 2.3 Next.js live product path

| Feature | Status |
|---|---|
| Public pages (home, features, about, library, doctors, support, contact, legal) | Working |
| Register / login / forgot / reset UI | Working |
| Local **Verify and continue** (localhost only) | Working |
| Supabase session → FastAPI bearer routes | Working when env + Postgres are set |
| Today dashboard, calendar, period log | Working (redesign pushed on `Shreestha_668`) |
| Symptoms, wellness check-ins, reminders, reports | Present and API-backed |
| Health library (Postgres educational notes) | Working |
| Verified provider directory | Working (verified rows only) |
| Support request forms | Working |
| Contact form → `general_inquiry` save | Working after migration on this machine |
| AI assistant | Educational / phrase-based only; not a live clinical LLM |

### 2.4 Safety boundaries already enforced in product wording

- No invented hospital phone numbers, ratings, or partnership claims.
- No contraception or medicine dosing instructions.
- No claim that a clinician has reviewed every page unless that review path actually ran.
- Tracking estimates stay labeled as estimates.

---

## 3. Done vs remaining

### 3.1 Frontend — Vite (`apps/web`)

| Item | Status |
|---|---|
| Register / login / validation | Done |
| Health library search + article | Done |
| Cycle + symptom log | Done |
| Dhaka care list | Done |
| Bangla / English | Done |
| Major redesign | Not required for assessment |

### 3.2 Frontend — Next.js (`apps/next`)

| Item | Status |
|---|---|
| Landing and public information pages | Done |
| Auth screens + local verify path | Done |
| Dashboard shell (Today, Calendar, Track, Library, Doctors, Mine) | Done |
| Period tracker + log sheet + cycle preview | Done locally; commit still pending |
| Symptoms / wellness / reminders / reports | Done |
| Library + doctors UI | Done |
| Support + contact forms | Done |
| Profile / settings / privacy screens | Done |
| Real inbox SMTP email | Remaining (optional for local demo) |
| Full LLM assistant | Remaining / out of scope unless a provider is chosen |
| Browser QA polish (empty/error states) | Remaining |
| Commit and push current UI work | Remaining |

### 3.3 Backend — FastAPI (`apps/api`)

| Item | Status |
|---|---|
| Cookie auth + Argon2 (Vite / SQLite) | Done |
| SQLite articles / cycles / facilities | Done |
| Supabase JWT check + Postgres tracking | Done |
| Education articles, providers, bookmarks, admin review routes | Done |
| Local verification-link endpoint | Done |
| Support / contact request persistence | Done |
| Inbox SMTP | Remaining (optional) |
| Rate limiting / production hardening | Remaining |
| CI (lint + pytest on every push) | Remaining |

### 3.4 Database and infra

| Item | Status |
|---|---|
| SQLite seed for Vite demo | Done |
| Supabase migrations for accounts, tracking, education, support | Done on this machine |
| `general_inquiry` kind for contact | Done on this machine (`20261204020000_support_general_inquiry.sql`) |
| Local `.env` / `.env.local` (not committed) | Done |
| Apply all migrations on every demo laptop | Remaining |
| Public staging host (Next + API) | Remaining |
| Monitoring / error tracking | Remaining |

### 3.5 Assessment and team process

| Item | Status |
|---|---|
| Feature code on `Shreestha_668` | Done for shared product |
| Team progress report (this file) | Updated 5 December 2026 |
| Each student: own GitHub commits for their module | Remaining |
| Each student: individual report (print + BLC) | Remaining |
| Push / update `main` so GitHub matches the working system | Remaining (do **not** merge Gaddafi PR #4 as-is) |
| Commit local Next dashboard + contact + tests | Done (`fb8e0b7`) |

---

## 4. Ordered plan to finish (one by one)

Do these in order. Do not skip P0 items for polish work.

### Phase A — Capstone demo safe (P0)

1. **Commit current local product work** on `Shreestha_668` (dashboard redesign, contact, support kind, Vite host bind, docs). Do not commit `.env`, zips, or junk files. → **Done** (and **pushed** through `6ca1533`).
2. **Run the Vite graded script end-to-end** on a clean browser session and keep screenshots. → **Done (API + browser 4 Dec 2026).** Optional: keep one screenshot set for the report.
3. **Run the Next path once**: register → Verify and continue → dashboard → save period → open library → open doctors. → **Done (browser 4 Dec 2026).** Saved period `2026-12-01`–`2026-12-04` on period tracker.
4. **Apply migrations** on any other laptop used for demo, including `general_inquiry`. → **Done on this machine.** Other laptops still need the SQL files.
5. **Freeze the demo script** (section 5 below). Do not change demo data on assessment day without a backup. → **Done** (script frozen in this report + `docs/e2e-checklist.md`).

### Phase B — Team marks safe (P0)

6. **Md. Gaddafi** commits and pushes the cycle/symptom module from his own GitHub account onto `Gaddafi_678` (or agreed branch), with a clear message.
7. **Md. Rafsan** commits and pushes the library/care module from his own GitHub account onto `Rafsan_676` (or agreed branch).
8. **Merge or document** how `main` shows each person’s contribution history.
9. **Each student writes their own individual report** (roles, FR owned, challenges, AI prompts they themselves used, screenshots).
10. **Print + BLC submit** individual reports before the deadline.

### Phase C — Product polish (P1)

11. Browser QA pass: empty states, failed API, offline API, Bangla/English switch, mobile width. → **Mostly done** (empty/retry on Today; offline/API-down messages; contact error alert; mobile bottom nav already in shell). Spot-check mobile widths on demo day.
12. Document SMTP setup or keep “local verify only” clearly labeled in README. → **Done** (README already states local Verify and continue; migration list updated).
13. Add a short CI workflow: API pytest + Next typecheck/lint. → **Done** (`.github/workflows/ci.yml`).
14. Smoke e2e checklist checked into `docs/` (pass/fail table). → **Done** (`docs/e2e-checklist.md`).

### Phase D — Professional bar (P1–P2, after marks)

15. Choose **Next.js as the primary product**; keep Vite labeled as graded demo only.
16. Deploy staging (Next + API + Supabase) with env vars on the host.
17. Security pass: RLS review, admin gate, cookie/CORS review, secret rotation notes.
18. Prove export/delete path with a test account.
19. Add basic logging / error tracking once hosted.
20. Keep the assistant educational; do not claim live clinical AI without a reviewed model + refusals.

---

## 5. Live demonstration script (graded)

Use three terminals if you also show Next.js. For compulsory marks, API + Vite are enough.

```powershell
cd apps\api
.\.venv\Scripts\python -m uvicorn app.main:app --reload --port 8000
```

```powershell
cd apps\web
npm run dev
```

Open http://127.0.0.1:5173

1. Register with a bad email or a password shorter than 8 characters → show rejection.
2. Register a valid name, email, and password (≥ 8 characters) → land signed in.
3. Sign out, then sign in with the same account.
4. Open the library. Search `menstrual`. Open “Menstrual health: what to know”. Show the text comes from the database.
5. Open the log. Save start date, end date, flow, and a symptom. Show the new row.
6. Open care. Leave district Dhaka. Show facility rows. Say phone numbers stay empty until verified.

Optional product add-on (not a substitute for the Vite graded path):

```powershell
cd apps\next
npm run dev
```

Open http://localhost:3000 → register → **Verify and continue** → dashboard → log a period → open library and doctors.

---

## 6. Where the three graded features live

| Feature | Screen | API | Database |
|---|---|---|---|
| Registration and login | `apps/web/src/pages/AuthPage.tsx` | `apps/api/app/routers/auth.py` | `users` in SQLite; Argon2 in `apps/api/app/core/security.py` |
| Health library | `apps/web/src/pages/LibraryPages.tsx` | `apps/api/app/routers/articles.py` | `articles` and sources |
| Cycle and symptom log | `apps/web/src/pages/RecordPages.tsx` | `apps/api/app/routers/tracker.py` | `menstrual_logs`, `symptom_entries` |
| Care list | `apps/web/src/pages/CarePages.tsx` | `apps/api/app/routers/facilities.py` | `facilities` |

Who defends which requirement:

| Requirement | Defender |
|---|---|
| Health library | Md. Rafsan |
| Cycle and symptom log | Md. Gaddafi |
| Care list | Md. Rafsan |
| Auth (compulsory for all demos) | Team shows on Vite; no hardcoded login |

---

## 7. Contributions recorded in Git (checked 4 December 2026)

A commit names one author. It does not record a conversation or who suggested an idea.

### Shreestha Pallabi Hossain (232-35-668)

Author of commits on `Shreestha_668`, including:

- API skeleton and repository layout
- Next.js + Supabase accounts, profiles, consent, RLS
- Phase 3 tracking on the Next dashboard and Postgres
- Integration of Vite demo routers/pages onto this branch
- Teaching library, verified Dhaka care, shared theme
- Today calendar, notes, support paths, local verification link
- Cleanup and run documentation (`5b6234e`)
- Today dashboard redesign, contact `general_inquiry`, Vite CORS/`127.0.0.1`, CI, onboarding redirect (`8ec4854`–`bd35023`)
- Cherry-picked Gaddafi vitest/Playwright/a11y + `support_requests` RLS (`fb8e0b7`)

### Md. Gaddafi (232-35-678)

Own commit `850a03e` on `origin/Gaddafi_678` (25 November 2026): Vite cycle screen and SQLite tracker router. Equivalent product files are on `Shreestha_668` under Shreestha’s authorship. PR #4 (`Gaddafi_678` → `main`) is **not** safe to merge as-is. Test/a11y commits were selectively cherry-picked onto `Shreestha_668`. He still needs commits from his own account for individual coding marks.

### Md. Rafsan (232-35-676)

One commit `888f86c` on `origin/Rafsan_676` (25 November 2026): SQLite articles/facilities/chat routers and Vite library/care pages. That commit is not an ancestor of `Shreestha_668`. Equivalent files were later integrated onto `Shreestha_668` under Shreestha’s authorship. He still needs commits from his own account for individual coding marks.

---

## 8. Assessment checklist

### Compulsory live demo

- [x] Registration
- [x] Login
- [x] Input validation
- [x] Secure password handling (Argon2, no hardcoded login)
- [x] Health library reads database
- [x] Cycle/symptom log writes database
- [x] Care list reads database

### Individual coding evaluation

- [x] Shared repository exists
- [ ] Each student has recent commits from their own GitHub account for the module they defend
- [ ] Team can explain technical decisions live

### Individual contribution report

- [ ] Each student: own wording, cover page, printed + BLC
- [ ] AI tools named honestly, with prompts that student actually sent
- [ ] No copied teammate report

### Conditions that score zero

- Copied individual report
- Fully AI-generated report submitted unchanged
- No recent development on the repository
- No GitHub commits showing that student’s own contribution

---

## 9. Newer product work (not a replacement for the Vite graded demo)

The Next.js site plus Supabase migrations add a second account system: Supabase Auth, profiles, consent history, row-level security, Postgres tracking, educational notes, and verified providers.

On this computer the local path works:

1. Register on Next.js
2. Use **Verify and continue** (localhost)
3. Open dashboard
4. Save a period through `/api/v1/cycles` with a bearer token
5. Browse library and verified doctors
6. Save support or contact requests

Inbox SMTP remains optional. Do not depend on Supabase’s built-in mailer for the assessment demo.

---

## 10. Honest limits

| Topic | Current truth |
|---|---|
| Deployment | Local only; GitHub hosts code, not a running site |
| Email confirmation | Local verify works; public inbox needs SMTP |
| AI assistant | Educational matcher / notes; not a clinician and not a guaranteed live LLM |
| Care phones | Empty until the team verifies a number |
| Partnerships / prices | Not claimed; support forms only store interest |
| Dual frontends | Vite = graded demo; Next = product direction |

---

## 11. How to run (quick)

Requirements: Node.js 20+, Python 3.11+, Supabase project for the Next path.

```powershell
# API
cd apps\api
.\.venv\Scripts\python -m uvicorn app.main:app --reload --port 8000

# Graded demo
cd apps\web
npm run dev

# Live product
cd apps\next
npm run dev
```

Fill `apps/api/.env` and `apps/next/.env.local` from the examples. Never commit secrets.

Full steps: `README.md`. Architecture map: `docs/architecture.md`.

---

*End of team working progress report — 4 December 2026.*
