# HerRise end-to-end checklist

Date last run: 4 December 2026  
Machine: local Windows · API `:8000` · Vite `:5173` · Next `:3000`

API smoke for A1–A7 and B1/B2 pages/B5–B7 was run automatically on 4 December 2026 (all Pass). B2 full verify, B3/B4 signed-in UI, and section C still need a browser rehearsal. Do not store real passwords in this file.

## A. Graded Vite demo (compulsory)

| # | Step | Pass |
|---|---|---|
| A1 | `GET /health` returns ok | Pass |
| A2 | Register with bad email or short password → 422 / form error | Pass |
| A3 | Register valid account → signed in | Pass |
| A4 | Sign out, then sign in | Pass |
| A5 | Library search `menstrual` → open “Menstrual health: what to know” | Pass (API + browser) |
| A6 | Save cycle start, end, flow, symptom → row appears | Pass |
| A7 | Care list district Dhaka → facility rows (phones may be empty) | Pass (API + browser) |

## B. Next.js product path (optional add-on)

| # | Step | Pass |
|---|---|---|
| B1 | Home loads at http://localhost:3000 | Pass |
| B2 | Register, then **Verify and continue** on localhost | Browser |
| B3 | Dashboard Today loads without a hard error | Route redirects (307) when signed out — browser |
| B4 | Log a period → it appears in calendar / history | Browser |
| B5 | Open Health Library → published notes list | Pass (API) |
| B6 | Open Doctors → verified providers for Dhaka | Pass (API) |
| B7 | Contact form saves a general inquiry (API 201) | Pass |

## C. Safety checks while demoing

| # | Check | Pass |
|---|---|---|
| C1 | No hardcoded login in the demo | Browser |
| C2 | No invented phone numbers or ratings claimed | Browser |
| C3 | Assistant is described as educational, not a clinician | Browser |
| C4 | `.env` / `.env.local` are not shown on screen | Browser |
