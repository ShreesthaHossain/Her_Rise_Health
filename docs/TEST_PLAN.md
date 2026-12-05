# Her Rise Health — Test Plan

## Scope
| Area | Path | Stack |
|---|---|---|
| Backend API | `apps/api` | FastAPI, SQLAlchemy, pytest |
| Next.js app | `apps/next` | Next 16, React 19, Supabase SSR |
| Vite app | `apps/web` | React 19, react-router |
| Database | `supabase/migrations` | Postgres + RLS |

## Tools
- Backend: pytest, pytest-cov, FastAPI TestClient
- Frontend unit/component: Vitest, React Testing Library, jsdom
- E2E + accessibility: Playwright, @axe-core/playwright
- Claude plugins (project scope): playwright, supabase, pr-review-toolkit, typescript-lsp

## Levels and priorities
1. **P0 – Safety and privacy** (health data app)
   - Auth: register/login/reset, JWT validation, open-redirect protection (`safeNext`)
   - Authorization: users cannot read or write another user's tracking, chat or consent data; admin routes reject non-admins
   - Education safety filter (`education_safety`) and medical disclaimer shown
   - Encrypted chat storage (`chat_crypto`)
2. **P1 – Core features**
   - Cycle math and period/symptom/reminder tracking (API + date helpers)
   - Health library search and article endpoints
   - Doctor/facility directory
3. **P2 – UI behavior**
   - Form validation (zod schemas) for login/register/forgot/reset
   - Route protection (`proxy.ts`), public vs dashboard vs admin
4. **P3 – Quality**
   - Accessibility (axe) on public pages and auth pages
   - Responsive smoke at mobile and desktop widths
   - Lint, typecheck, build

## Entry / exit criteria
- Entry: dependencies installed, local test env configured (no real secrets).
- Exit: all P0/P1 pass, no open P0 defects, backend coverage not below the 86% baseline.

## Commands
- Backend: `cd apps/api && EMBEDDING_DIMENSIONS=0 .venv/Scripts/python -m pytest --cov=app`
- Next unit: `cd apps/next && npm test`
- Next E2E: `cd apps/next && npm run test:e2e`
- Web unit: `cd apps/web && npm test`

## Cycle and symptom tests
- API (resave a period, edit/clear/delete a symptom), from `apps/api`: `.venv/Scripts/python -m pytest tests/test_phase3.py`
- Date validation, from `apps/next`: `npm run test:node`

## Known risks
- `apps/api/.env` with an empty `EMBEDDING_DIMENSIONS=` breaks settings parsing.
- RLS policies are only checked as SQL text today; they need a run against a real Postgres/Supabase.
